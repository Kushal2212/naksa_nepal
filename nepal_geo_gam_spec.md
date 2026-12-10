# Naksa (नक्सा): Nepal Geography Game

Working title. *Naksa* means "map" in Nepali. Rename freely.

A GeoGuessr-style guessing game about Nepal's own geography. Players find or name provinces, districts, district and provincial headquarters, rivers, and national highways, on a map of Nepal.

This file is the build spec. It is written so a developer, or a coding agent such as Claude Code, can build from it top to bottom.

---

## 1. Goals and non-goals

**Goals**

- Teach Nepal's 7 provinces, 77 districts, their headquarters, major rivers, and highways through play.
- Feel like a well-made cartography tool, not a template. See section 9.
- Work on a phone. Most Nepali users will play on one.
- Work in both English and Nepali (Devanagari).
- Static-first: no backend needed for v1.

**Non-goals for v1**

- Street-level imagery (real GeoGuessr). Possible later via Mapillary, see section 16.
- Accounts and online multiplayer. Leaderboards come last and are optional.
- Local level (municipality) guessing. There are 753, so it deserves its own phase after v1.

---

## 2. Game design

### 2.1 Layers (what the player is guessing)

| Layer | Count | Geometry | Notes |
|---|---|---|---|
| Provinces | 7 | Polygon | Easiest. Good first-time mode. |
| Districts | 77 | Polygon | Kathmandu, Lalitpur, Bhaktapur are tiny, see 8.3. |
| Headquarters | 77 district HQs + 7 provincial capitals | Point | Includes the "Khalanga problem", see 2.5. |
| Rivers | 25 to 30 to start | Line | Stored source to mouth so they can be drawn in flow direction. |
| National highways | 15 to 20 to start | Line | Named by popular name and by code. |

### 2.2 Formats (how the player guesses)

| Format | What happens | Works for |
|---|---|---|
| **Find it** | A name is shown. Player clicks the place on the map. | All layers |
| **Name it** | A feature is highlighted. Player picks the name from 4 options (easy) or types it (hard). | All layers |
| **Pin drop** | Player drops a pin. Scored by distance, GeoGuessr style. | Headquarters |
| **Pair it** | Match districts to headquarters, and provinces to capitals, in a set of 6 to 8 cards. | Headquarters |
| **Daily ten** | Same 10 mixed questions for everyone each day. Seeded by date in Nepal time (UTC+5:45). | Mixed |
| **Weak spots** | Questions weighted toward what the player misses most. Reads local stats. | Any |
| **Explore** | No scoring. Click anything to see its name, HQ, province, neighbours. Command-palette search. | All layers |

Not every layer needs every format. Build the matrix in `lib/game/modes.ts` as data, and have the mode picker read from it.

### 2.3 Difficulty

| Level | Map | Answer input | Clock |
|---|---|---|---|
| Easy | Province colours visible. Neighbouring features labelled. | Multiple choice, 3 tries | Off |
| Medium | Outlines only. No labels. | Multiple choice or click, 2 tries | Optional |
| Hard | Outlines of the country only. No internal borders for Find it. | Typed answer, 1 try | 20 s per question |

### 2.4 Round structure

- A session is 10 questions by default. 5 and 20 are options.
- No repeats within a session.
- Phases: `idle` → `asking` → `guessing` → `revealing` → `summary`.
- After each answer, the reveal shows the correct feature, the player's guess, and a short factual line (for example, "Dolpa. Karnali Province. HQ: Dunai.").
- The summary lists every question with right/wrong, and a "Play the misses again" button.

### 2.5 Content edge cases to design for

- **Duplicate HQ names.** Jajarkot, Salyan, Darchula, and Jumla all have HQs named some form of "Khalanga". Never ask "which district has HQ Khalanga?". Always ask district → HQ, and accept any valid spelling. For HQ → district, skip duplicates or show the district in the prompt.
- **District and HQ share a name** (Bhojpur, Dhankuta, Ilam, Baglung, Gorkha, and others). Those are free questions; weight them low in Hard mode.
- **Split districts.** Nawalparasi became Nawalpur (Gandaki) and Parasi (Lumbini). Rukum became Rukum East (Lumbini) and Rukum West (Karnali). Make sure aliases cover "Nawalparasi" and "Rukum".
- **Spelling variants.** Kavrepalanchok / Kavre, Sindhupalchok / Sindhupalchowk, Terhathum / Terathum. See typed-answer matching in 5.4.

### 2.6 Scoring

**Polygon and line questions (Find it, Name it)**

```
base            100 on first try, 60 on second, 30 on third
time bonus      up to +20, linear over the question clock (only if the clock is on)
streak bonus    +5 per consecutive correct answer, capped at +25
hard multiplier x1.5 on Hard
```

**Pin drop**

```ts
// distance in km, haversine
score = d <= 3 ? 1000 : Math.round(1000 * Math.exp(-d / 120));
```

Roughly: 50 km gives about 660, 150 km about 290, 400 km about 35. Tune `120` after playtesting. The country is about 885 km east to west, so GeoGuessr's world-scale constants do not apply.

Keep the scoring in pure functions in `lib/game/scoring.ts` with unit tests (section 14).

### 2.7 Feedback copy

Plain and specific. No cheering filler.

| Situation | Copy |
|---|---|
| Correct | "Dolpa." |
| Wrong (polygon) | "That's Mustang. Dolpa is to the west." |
| Pin drop | "112 km off. Dolpa's HQ is Dunai, to the northwest." |
| Hard, time out | "Time's up. It was Dolpa." |

Direction hints (north-west, and so on) come from the bearing between the guess and the answer.

---

## 3. Tech stack

| Concern | Choice | Why |
|---|---|---|
| Framework | Next.js (App Router, latest stable), TypeScript strict | Static pages and a client-side game island |
| Styling | Tailwind CSS v4 with CSS variables as design tokens | Pairs with shadcn |
| UI primitives | shadcn/ui | Accessible, owned in-repo, restyled to the tokens |
| Special components | Aceternity UI (copy-paste), used sparingly, see section 10 | A few specific pieces only |
| Layout exploration | Variant (variant.design), see section 10 | Direction, not shipped output |
| Animation | GSAP with `@gsap/react` (`useGSAP`) | Timelines, DrawSVG, Flip |
| Map rendering | Plain SVG, paths precomputed at build time | Full control, easy to animate, 77 paths is light |
| Pan and zoom | `d3-zoom` on a single `<g>` | Mature touch and wheel handling |
| Geo maths | `d3-geo`, `topojson-client` (build and light runtime use) | Projection, neighbours, centroids |
| State | Zustand | Small, no provider tree |
| Validation | Zod | Validate the data files in the build script |
| i18n | `next-intl`, locales `en` and `ne` | Static-friendly |
| Typed-answer matching | `fastest-levenshtein` | Fuzzy match |
| Tests | Vitest, Playwright (smoke) | See section 14 |
| Hosting | Vercel | Static assets cached immutably |

**GSAP licensing.** As of GSAP 3.13, the plugins (DrawSVG, SplitText, MorphSVG, Flip, and others) are free to use, including in commercial projects. Check the current licence page before release to confirm.

Plugins are registered once, in a client-only module, `lib/gsap.ts`:

```ts
"use client";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { SplitText } from "gsap/SplitText";
gsap.registerPlugin(useGSAP, DrawSVGPlugin, Flip, SplitText);
export { gsap, useGSAP, Flip, SplitText };
```

---

## 4. Routes

| Route | Type | Purpose |
|---|---|---|
| `/` | Server component + small client island | Landing. The map is the hero. |
| `/play` | Server | Mode picker (layer × format × difficulty) |
| `/play/[layer]/[format]` | Client game | The game. Difficulty and length via query params. |
| `/daily` | Client game | Daily ten |
| `/explore` | Client | Free map with search |
| `/stats` | Client | Local stats, weak spots |
| `/about` | Server | Data sources, boundary choices, credits |
| `/api/og` | Edge | Share image for results (`next/og`) |

All routes are under `/[locale]/` (`en`, `ne`).

---

## 5. Data

This is the part that decides whether the game is any good. Do it first (Phase 0).

### 5.1 Sources

| Data | Candidate sources | Notes |
|---|---|---|
| Province and district boundaries | Survey Department of Nepal, OCHA/HDX "Nepal subnational administrative boundaries", geoBoundaries | **Choose one source on purpose and record it on `/about`.** Datasets differ in the far northwest of Darchula (Kalapani, Limpiyadhura, Lipulekh). Nepal's official map is the natural choice for a Nepali game; whichever you pick, state it. |
| Rivers | OpenStreetMap waterways, HydroRIVERS | Merge segments per named river. Orient each line source → mouth. |
| Highways | OpenStreetMap (`highway=trunk/primary`, `ref`), Department of Roads classification | Merge ways per highway. Check names against DoR, since popular names and codes both change. |
| HQ and capital coordinates | Wikidata, OSM `place` nodes | Spot-check every point against a map. Do not trust a single source. |
| Nepali names | Official government lists, Wikidata `ne` labels | Have a Nepali speaker proofread the final file. |

OpenStreetMap data is ODbL. Credit it on `/about` and in the map footer.

### 5.2 Build pipeline

`scripts/build-geo.mjs`, run with `pnpm geo:build`. Raw downloads live in `data/raw/` (git-ignored), outputs in `public/geo/` (committed).

1. Load raw GeoJSON per layer.
2. Simplify with `mapshaper` (`-simplify 6% keep-shapes`, tune per layer). Province and district shapes should still share borders without gaps. Run the simplify on a topology, not per feature.
3. Fit one projection to the country (`d3.geoMercator().fitSize([1000, 420], nepal)`; Nepal is about 4.4:1, wide and short).
4. Convert every feature to an SVG path string at build time. The client never runs a projection for drawing.
5. Compute and store centroids (projected), bounding boxes, and neighbours (`topojson.neighbors`).
6. Validate with Zod (5.3). **The script fails on any check that does not pass.**
7. Write `public/geo/provinces.json`, `districts.json`, `places.json`, `rivers.json`, `highways.json`, plus `meta.json` (source names, dates, licences).

Target sizes after gzip: districts under 120 KB, rivers under 60 KB, highways under 40 KB. Load each layer only when its mode opens.

### 5.3 Validation checks

- Exactly 7 provinces and 77 districts.
- Every district belongs to exactly one province. Per-province counts are 14, 8, 13, 11, 12, 10, 9.
- Every district has exactly one HQ place. Every province has exactly one capital place.
- Every HQ point falls inside its own district polygon (except documented exceptions).
- Every id referenced anywhere exists.
- Every name has both `en` and `ne`.
- No two features share an alias within a layer unless intentional (flag "Khalanga" style duplicates in `sharedWith`).
- Rivers and highways have at least 2 points and a non-zero length.

### 5.4 Schema

```ts
type Lang = "en" | "ne";

interface Named {
  id: string;                   // "dolpa", "koshi", "kali-gandaki"
  name: Record<Lang, string>;
  aliases: string[];            // accepted spellings, lowercase, no diacritics
}

interface Province extends Named {
  code: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  capitalId: string;
  districtIds: string[];
  path: string;                 // SVG path
  centroid: [number, number];   // projected x, y
}

interface District extends Named {
  provinceId: string;
  hqId: string;
  neighborIds: string[];
  areaKm2?: number;
  path: string;
  centroid: [number, number];
  bbox: [number, number, number, number];
}

interface Place extends Named {
  kind: "district_hq" | "province_capital";
  districtId: string;
  lat: number;
  lon: number;
  xy: [number, number];         // projected
  sharedWith?: string[];        // other places with the same name, e.g. Khalanga
}

interface River extends Named {
  basin: "koshi" | "gandaki" | "karnali" | "mahakali" | "other";
  tributaryOf?: string;
  path: string;                 // source → mouth
  lengthKm: number;             // length inside Nepal
  districtIds: string[];        // districts it passes through
}

interface Highway extends Named {
  code?: string;                // DoR code, if confirmed
  ends: [string, string];       // place ids or plain names for each end
  path: string;
  lengthKm: number;
  districtIds: string[];
}
```

**Typed-answer matching** (`lib/game/match.ts`): lowercase, strip diacritics, drop the words "district", "river", "highway", "nadi", collapse spaces. Accept an exact alias match, or Levenshtein distance ≤ 1 for names under 8 characters and ≤ 2 for longer ones. Accept Devanagari input against `name.ne`.

### 5.5 Seed data to verify

These tables are a starting point from general knowledge. **Verify every row against official sources before shipping.** HQ names in particular are spelled several ways and a few have changed.

**Provinces**

| Code | Province | Capital | Districts |
|---|---|---|---|
| 1 | Koshi | Biratnagar | 14 |
| 2 | Madhesh | Janakpur | 8 |
| 3 | Bagmati | Hetauda | 13 |
| 4 | Gandaki | Pokhara | 11 |
| 5 | Lumbini | Deukhuri (Dang) | 12 |
| 6 | Karnali | Birendranagar (Surkhet) | 10 |
| 7 | Sudurpashchim | Godawari (Kailali) | 9 |

Check Lumbini and Sudurpashchim capital status before release. Butwal and Dhangadhi served as temporary seats.

**Districts and headquarters**

| Province | District | HQ |
|---|---|---|
| Koshi | Bhojpur | Bhojpur |
| Koshi | Dhankuta | Dhankuta |
| Koshi | Ilam | Ilam |
| Koshi | Jhapa | Chandragadhi |
| Koshi | Khotang | Diktel |
| Koshi | Morang | Biratnagar |
| Koshi | Okhaldhunga | Okhaldhunga |
| Koshi | Panchthar | Phidim |
| Koshi | Sankhuwasabha | Khandbari |
| Koshi | Solukhumbu | Salleri |
| Koshi | Sunsari | Inaruwa |
| Koshi | Taplejung | Phungling |
| Koshi | Terhathum | Myanglung |
| Koshi | Udayapur | Gaighat |
| Madhesh | Bara | Kalaiya |
| Madhesh | Dhanusha | Janakpur |
| Madhesh | Mahottari | Jaleshwar |
| Madhesh | Parsa | Birgunj |
| Madhesh | Rautahat | Gaur |
| Madhesh | Saptari | Rajbiraj |
| Madhesh | Sarlahi | Malangwa |
| Madhesh | Siraha | Siraha |
| Bagmati | Bhaktapur | Bhaktapur |
| Bagmati | Chitwan | Bharatpur |
| Bagmati | Dhading | Dhading Besi |
| Bagmati | Dolakha | Charikot |
| Bagmati | Kathmandu | Kathmandu |
| Bagmati | Kavrepalanchok | Dhulikhel |
| Bagmati | Lalitpur | Lalitpur (Patan) |
| Bagmati | Makwanpur | Hetauda |
| Bagmati | Nuwakot | Bidur |
| Bagmati | Ramechhap | Manthali |
| Bagmati | Rasuwa | Dhunche |
| Bagmati | Sindhuli | Sindhulimadhi |
| Bagmati | Sindhupalchok | Chautara |
| Gandaki | Baglung | Baglung |
| Gandaki | Gorkha | Gorkha |
| Gandaki | Kaski | Pokhara |
| Gandaki | Lamjung | Besisahar |
| Gandaki | Manang | Chame |
| Gandaki | Mustang | Jomsom |
| Gandaki | Myagdi | Beni |
| Gandaki | Nawalpur | Kawasoti |
| Gandaki | Parbat | Kushma |
| Gandaki | Syangja | Putalibazar |
| Gandaki | Tanahun | Damauli |
| Lumbini | Arghakhanchi | Sandhikharka |
| Lumbini | Banke | Nepalgunj |
| Lumbini | Bardiya | Gulariya |
| Lumbini | Dang | Ghorahi |
| Lumbini | Gulmi | Tamghas |
| Lumbini | Kapilvastu | Taulihawa |
| Lumbini | Parasi | Ramgram |
| Lumbini | Palpa | Tansen |
| Lumbini | Pyuthan | Pyuthan Khalanga |
| Lumbini | Rolpa | Liwang |
| Lumbini | Rukum East | Rukumkot |
| Lumbini | Rupandehi | Siddharthanagar (Bhairahawa) |
| Karnali | Dailekh | Narayan |
| Karnali | Dolpa | Dunai |
| Karnali | Humla | Simikot |
| Karnali | Jajarkot | Khalanga |
| Karnali | Jumla | Jumla Khalanga |
| Karnali | Kalikot | Manma |
| Karnali | Mugu | Gamgadhi |
| Karnali | Rukum West | Musikot |
| Karnali | Salyan | Salyan Khalanga |
| Karnali | Surkhet | Birendranagar |
| Sudurpashchim | Achham | Mangalsen |
| Sudurpashchim | Baitadi | Baitadi |
| Sudurpashchim | Bajhang | Chainpur |
| Sudurpashchim | Bajura | Martadi |
| Sudurpashchim | Dadeldhura | Dadeldhura |
| Sudurpashchim | Darchula | Khalanga |
| Sudurpashchim | Doti | Dipayal Silgadhi |
| Sudurpashchim | Kailali | Dhangadhi |
| Sudurpashchim | Kanchanpur | Bhimdatta (Mahendranagar) |

**Rivers (starter list, 25 to 30 once verified)**

Koshi basin: Sapta Koshi, Sun Koshi, Arun, Tamor, Dudh Koshi, Tamakoshi, Indrawati.
Gandaki basin: Narayani (Gandak), Kali Gandaki, Trishuli, Marsyangdi, Budhi Gandaki, Seti (Pokhara), Madi.
Karnali basin: Karnali, Bheri, Seti (far west), Mugu Karnali, Humla Karnali.
Others: Mahakali, Bagmati, Kamala, Kankai, Mechi, Rapti (west), Babai, Rapti (Chitwan).

Rivers named "Seti" and "Rapti" exist more than once. The `id` and the displayed prompt must include a qualifier ("Seti, near Pokhara").

**National highways (starter list)**

Mahendra (East-West), Mechi, Koshi, Sagarmatha, Madan Bhandari, Prithvi, Tribhuvan Rajpath, Araniko, Siddhartha, Pushpalal (Mid-Hill), Kali Gandaki Corridor, BP, Karnali, Bheri Corridor, Mahakali, Seti, Rapti.

Check each against Department of Roads naming and codes. Record the official code in `Highway.code` only once confirmed.

---

## 6. Game engine

Pure TypeScript in `lib/game/`, with no React imports. This keeps it testable.

```
lib/game/
  modes.ts        layer × format × difficulty matrix
  rng.ts          seeded RNG (mulberry32); daily seed = YYYY-MM-DD in Asia/Kathmandu
  questions.ts    generators: (layer, format, difficulty, seed, history) → Question[]
  distractors.ts  picks plausible wrong options (neighbours first, same province next)
  scoring.ts      section 2.6
  match.ts        typed answers, section 5.4
  geo.ts          haversine, bearing → compass text
  stats.ts        per-feature accuracy, weak-spot weights
```

`Question` is a discriminated union on `format`. The UI renders from it and never inspects the data layer directly.

**Distractors.** Wrong options for Name it come from neighbours and the same province first. Four random districts make the question too easy. Four neighbours make it fair.

**Weak spots.** Per feature store `{seen, correct, lastSeen}`. Weight = `1 + (seen - correct) * 2`, with a decay for time since `lastSeen`. Sample without replacement.

**State (Zustand).** One store for the session: `phase`, `questions`, `index`, `answers`, `score`, `streak`, `settings`. Persist `settings` and `stats` to localStorage. Wrap the access in a try/catch (private browsing can throw).

---

## 7. Map component

`components/map/NepalMap.tsx`, a client component.

- One `<svg viewBox="0 0 1000 420">`, with layers as `<g>` groups: country outline, provinces, districts, rivers, highways, places, guess marker, reveal overlay.
- Each polygon is a `<path data-id>`. Use event delegation on the group instead of 77 handlers.
- Interaction state (hover, selected, correct, wrong) is set through `data-state` attributes. Styling is in CSS, so React does not re-render 77 paths on hover.
- `d3-zoom` controls one transform, stored in a ref. GSAP never writes to the same transform directly. For "fly to answer", tween a proxy object and call `zoom.transform` from its `onUpdate`.
- Rivers and highways get a second, invisible path with a wide stroke (16 px in screen space) as the click target, because thin lines are hard to hit.
- Pin drop uses the SVG's inverse screen matrix to convert a click to map coordinates, then to lat/lon. Store the inverse projection coefficients in `meta.json` so the client does not need `d3-geo`.
- Labels are a separate `<g>`, toggled per difficulty. Use `paint-order: stroke` so they stay legible over borders.

---

## 8. UX

### 8.1 Landing

The map is the hero, and it is also the first interaction. On load, Nepal draws itself, and one question is already waiting underneath: **"Find Pokhara."** The visitor can play it immediately, with no sign-up and no button to press first. After the answer, the page offers the full mode picker.

Below the fold: a sticky-scroll explanation of how scoring works (section 10), and a short note on where the data comes from.

### 8.2 Game screen

Desktop:

```
┌──────────────────────────────────────────────────────────┐
│ Districts · Find it · Medium          4 / 10     340 pts │
├──────────────────────────────────────────────────────────┤
│                                                          │
│                      MAP (fills space)                   │
│                                                          │
├──────────────────────────────────────────────────────────┤
│  Find  Dolpa                         [Skip]  [Hint]      │
└──────────────────────────────────────────────────────────┘
```

Mobile uses a bottom drawer (shadcn Drawer) for the question and options, so the map keeps the full screen.

### 8.3 Nepal is wide and short

The country is about 4.4 times wider than it is tall. On a phone in portrait it is a thin strip.

- Mobile portrait: the map pans horizontally by default. A minimap strip along the top shows the current window. Zoomed-in, tappable.
- Offer a "rotate for a bigger map" nudge once, dismissible.
- Tiny districts: Kathmandu, Lalitpur, and Bhaktapur get an **inset** drawn as a cartographic detail box ("Kathmandu Valley ×6"), the way a printed atlas does it. It appears in Find it for Easy and Medium. Add an invisible hit buffer (6 px) around every district for touch.
- Minimum touch target 44 px. Where a district is smaller than that at the current zoom, show a "zoom in" hint instead of silently failing.

### 8.4 Reveal

On a wrong guess, outline the correct feature, then draw a dashed line from the guess to it. For pin drop, label the line with the distance. The camera moves to frame both. Hold the reveal until the player presses Next (or Enter). Auto-advance is off.

### 8.5 Accessibility

- Every interactive map region is focusable. Arrow keys move between neighbours (use `neighborIds`), Enter selects, `/` opens search. This also makes Hard mode playable with a keyboard.
- Never signal correct/wrong with colour alone. Add an icon, a text line, and an outline style (solid for correct, dashed for wrong).
- Province palette must pass colour-blind checks (test in a deuteranopia simulator).
- `aria-live="polite"` region announces the result of each answer.
- Respect `prefers-reduced-motion`, see section 11.
- Visible focus rings, on the map and on controls.
- Contrast: AA at minimum for all text, including map labels.

### 8.6 Results and sharing

The summary shows score, per-question list, and weak spots. "Share" generates an image from `/api/og` with score, layer, and a small rendering of the map with correct answers filled. Text is simple: "7 / 10 on Nepal's districts (Medium)." No emoji grids.

---

## 9. Visual design

The brief is "no AI slop". That means making choices specific to Nepal and to maps, not leaving them to defaults.

### 9.1 Direction

A modern survey sheet. Think of a good atlas plate: calm ground, one strong accent, careful type, and real cartographic conventions (insets, scale bar, contour texture) used because they carry information.

The memorable thing is the **map itself and how it moves**. Everything else stays quiet.

### 9.2 Tokens

Define these as CSS variables in `app/globals.css` and map them into the Tailwind v4 `@theme`. shadcn's variables point at them.

| Token | Hex | Use |
|---|---|---|
| `--snow` | `#EEF2F4` | Page ground (light) |
| `--ridge` | `#CBD5DB` | Borders, hill-shade fills |
| `--ink` | `#14304A` | Text, outlines, deep river blue |
| `--rhododendron` | `#B5173B` | Single accent: primary actions, correct reveal outline |
| `--terai` | `#587A3E` | Lowland green: success, Madhesh and Terai accents |
| `--marigold` | `#E3A82B` | Highlight and hover on the map |
| `--night` | `#0D1B2A` | Page ground (dark) |

The crimson is Nepal's flag and rhododendron colour. It is the **only** strong accent. Marigold is for map highlights only.

**Province fills (7 muted hues, same lightness, so none looks "more important")**

Choose them in OKLCH at equal lightness (about 0.82 light mode, 0.40 dark mode) with hue steps around the wheel. Check in a colour-blind simulator and adjust. Provide a pattern-fill fallback (hatch, dots) as a user setting.

Dark mode uses `--night`, not black. Light and dark are both first-class, and the OS setting is the default.

### 9.3 Type

| Role | Font | Notes |
|---|---|---|
| Display | **Yatra One** | Devanagari-rooted display face with a Latin set, so Nepali and English headings share one voice. Headings and the big question text only. |
| Text and UI | **Mukta** | Latin and Devanagari designed together, so mixed-script lines keep an even rhythm. |
| Numerals (score, distance) | Mukta with `font-variant-numeric: tabular-nums` if supported | If not, use JetBrains Mono for digits only. |

Load with `next/font/google`, subset `latin` and `devanagari`. Body size 16 px minimum. Line height 1.5 for Latin and 1.7 for Devanagari (it needs more). Line length under 70 characters.

### 9.4 Banned list

These are the usual tells of a generated site. Do not ship any of them:

- Purple-to-blue gradients, gradient text, glow blobs.
- Glassmorphism panels on every surface.
- The same rounded card with the same soft shadow repeated for everything. Vary radius by role: 0 for map controls attached to an edge, 6 px for inputs and buttons, larger only for drawers.
- "Hero with centred headline, two buttons, three feature cards."
- Emoji as icons. Use Lucide, stroked, one weight.
- Tracked-out all-caps labels above every heading.
- Numbered "01 / 02 / 03" markers on content that is not a sequence.
- Fade-up-on-scroll for every section.
- Copy such as "Unlock your potential", "Embark on a journey", "Elevate your geography skills", "Seamless", "Dive in".
- Placeholder content: no lorem ipsum, no fake leaderboard names, no invented statistics.
- Aceternity effects that exist only to sparkle: Spotlight, Background Beams, Meteors, Aurora, Sparkles, Lamp, 3D Card.

### 9.5 Cartographic details that earn their place

- A scale bar that updates with zoom (km).
- A small north arrow that is also the "hint direction" indicator in feedback.
- Faint contour texture as an SVG pattern at 4% opacity behind the map. Subtle, and removed under `prefers-reduced-data`.
- River lines in `--ink`, 1.5 px, tapering toward the source if there is time.
- Highways as a solid line with a thin parallel casing, the way road maps draw them.

### 9.6 Copy rules

- Sentence case. Plain verbs. Buttons say what happens: "Start 10 questions", "Show answer", "Play the misses again".
- Errors name the problem and the fix: "Couldn't load the river data. Check your connection and try again."
- Empty states invite action: "No games yet. Pick a layer to start."
- Nepali strings are written by a Nepali speaker, not machine-translated. Review before launch.

---

## 10. Component library plan

### shadcn/ui (the base)

| Component | Where |
|---|---|
| Button, Toggle Group | Difficulty and format pickers |
| Tabs | Layer switch in Explore |
| Dialog | Settings, results detail |
| Drawer | Mobile question panel |
| Progress | Round progress |
| Command | Explore search ("jump to Dolpa") |
| Switch | Labels on/off, pattern fills, reduced motion override |
| Select | Language, round length |
| Tooltip | Map hover names in Explore and Easy |
| Sonner | Rare. Only for "Copied link". |
| Skeleton | While a geo layer loads |

Restyle every component to the tokens in 9.2. Do not leave the default shadcn look.

### Aceternity UI (three components, restyled)

| Component | Use | Restyle notes |
|---|---|---|
| Bento Grid | Mode picker on `/play`. Tile size reflects how much content: Districts is the largest tile. | Replace gradients with flat `--snow` and `--ridge` borders. Put a small outline of the relevant geometry (a river line, a highway line, the province shapes) in each tile. |
| Sticky Scroll Reveal | "How scoring works" on the landing page | Left side text, right side a live mini-map demonstrating the point. |
| Flip Words | Landing headline cycles between the Nepali and English name of a place | Only once on load. Stop after one cycle. |

Anything else needs a written reason in the PR.

### Variant (variant.design)

Use it before building, not in the build.

- Generate 3 or 4 directions for the landing page and the game HUD.
- Pick one. Take the structure and spacing ideas. Do not copy its palette or type.
- Write the final choices into the tokens in 9.2.
- Nothing generated goes into the repo unedited.

> I read "variant.design" as Variant (variant.com). If you meant a different tool, swap it here. The workflow (explore, pick, hand-adapt) stays the same.

---

## 11. Animation (GSAP)

Principle: **one orchestrated moment per page, and motion that responds to what the player did.** No scattered ambient effects.

### 11.1 Setup rules

- Use `useGSAP` with a `scope` ref, so cleanup is automatic.
- Animate event-driven tweens with `contextSafe`.
- Animate only `transform`, `opacity`, `stroke-dashoffset`, and `fill`. Never animate the `d` attribute on large paths.
- Wrap everything in `gsap.matchMedia()`:

```ts
const mm = gsap.matchMedia();
mm.add("(prefers-reduced-motion: no-preference)", () => { /* full motion */ });
mm.add("(prefers-reduced-motion: reduce)", () => { /* instant states, no travel */ });
```

### 11.2 Moments

| Moment | Plan |
|---|---|
| **Landing intro** (the one orchestrated sequence) | `DrawSVG` the country outline from 0 to 100% over 1.2 s. Then fill the 7 provinces east to west, 0.08 s stagger. The headline settles with `SplitText` by line. The "Find Pokhara" prompt appears last. About 2.5 s total, skippable by any click. |
| **Correct answer** | The feature's fill goes marigold → its province colour over 0.5 s, and its outline pulses once. Camera eases to frame it (`power3.inOut`, 0.8 s). |
| **Wrong answer** | Draw the dashed line from guess to answer with `DrawSVG` (0.7 s). Outline the correct feature solid. No shake and no red flash. |
| **Rivers** | On reveal, `DrawSVG` the river source → mouth, with speed proportional to length (about 150 km per second of animation, clamped between 1 and 3 s). `ease: "none"`, since a river does not accelerate. |
| **Highways** | On reveal, draw the line, then run a dash offset loop for 2 s and stop. Does not loop forever. |
| **Score** | Tween a number object and write to the DOM in `onUpdate`, with `snap`. 0.6 s. |
| **Question → summary** | Use `Flip` to move the question card into its row in the results list. |
| **Summary list** | Stagger rows in by 0.04 s. Once. |
| **Tab / mode changes** | CSS transitions only. No GSAP. |

### 11.3 Cleanup and performance

- Kill timelines on route change. `useGSAP` does this when the scope is set.
- `ScrollTrigger` is only used on the landing page (sticky-scroll section). Do not register it elsewhere.
- Test on a mid-range Android phone. The target is 60 fps in the reveal.

---

## 12. Project structure

```
app/
  [locale]/
    layout.tsx
    page.tsx                      landing
    play/page.tsx                 mode picker
    play/[layer]/[format]/page.tsx
    daily/page.tsx
    explore/page.tsx
    stats/page.tsx
    about/page.tsx
  api/og/route.tsx
components/
  ui/                             shadcn (restyled)
  aceternity/                     the three components, restyled
  map/                            NepalMap, layers, ScaleBar, Inset, Minimap
  game/                           QuestionPanel, Options, TypedAnswer, Reveal, Summary
  landing/                        HeroMap, ScoringScroll
lib/
  game/                           section 6
  gsap.ts
  geo-loader.ts                   fetch + cache a layer from /public/geo
  i18n/
messages/
  en.json
  ne.json
public/geo/                       built data (section 5.2)
scripts/
  build-geo.mjs
  validate-geo.mjs
data/raw/                         git-ignored
tests/
```

Packages: `gsap @gsap/react zustand zod d3-zoom d3-geo d3-selection topojson-client fastest-levenshtein next-intl lucide-react`. Dev: `mapshaper vitest @playwright/test`.

---

## 13. Performance

- Geometry is static JSON in `public/geo/` with `Cache-Control: public, max-age=31536000, immutable` and hashed filenames.
- Load only the layer a mode needs. Prefetch the next likely layer on hover of its tile.
- The landing page ships the country outline and provinces only (under 20 KB).
- GSAP plugins imported through `lib/gsap.ts`, so game routes that do not animate paths do not pay for them.
- Server components for everything that is not interactive. The map, game, and stats are client components.
- Budget: LCP under 2 s on a mid-range phone over 4G. Total JS on the landing page under 150 KB gzip.
- Test on slow connections. Nepal's mobile networks vary a lot, and the game should be playable after the first layer loads, even offline after that (optional service worker in Phase 5).

---

## 14. Testing

**Unit (Vitest)**

- `scoring.ts`: boundary cases (0 km, 3 km, 120 km, 900 km), streak cap, Hard multiplier.
- `match.ts`: aliases, diacritics, Devanagari, "Kavre", "Sindhupalchowk", off-by-one typos, rejects near-misses of different districts (for example "Bara" must not match "Bardiya" at distance 2).
- `questions.ts`: no repeats within a session, same seed gives the same questions, "Khalanga" never produces an ambiguous question.
- `distractors.ts`: always 3 distinct wrong options, never the right answer.
- `geo.ts`: haversine against known pairs, bearing to compass text.

**Data (runs in CI as part of `geo:build`)**: every check in 5.3.

**E2E (Playwright, smoke)**: landing question is playable, a full 10-question Districts game completes, language switch to Nepali keeps state, keyboard-only game works.

**Manual**: colour-blind simulation, screen reader pass on the reveal, reduced-motion pass, a real Android phone.

---

## 15. Roadmap

**Phase 0: Data (do first)**
- [ ] Pick and document boundary sources
- [ ] Build `build-geo.mjs` with simplify, projection, path export
- [ ] Provinces, districts, places with verified Nepali names
- [ ] Zod validation passing
- [ ] Rivers and highways: first 10 each

**Phase 1: Provinces, playable**
- [ ] Next.js + Tailwind + shadcn setup, tokens in place
- [ ] `NepalMap` with zoom and pan
- [ ] Engine: Find it, Name it for provinces
- [ ] Easy / Medium / Hard
- [ ] Summary screen

**Phase 2: Districts**
- [ ] Kathmandu Valley inset and touch buffers
- [ ] Mobile layout with minimap and drawer
- [ ] Typed answers with fuzzy match
- [ ] Keyboard navigation

**Phase 3: Headquarters**
- [ ] Pin drop and distance scoring
- [ ] Pair it
- [ ] "Khalanga" handling

**Phase 4: Rivers and highways**
- [ ] Line hit targets, DrawSVG reveals
- [ ] Remaining rivers and highways verified

**Phase 5: Polish**
- [ ] Landing intro sequence
- [ ] Nepali translation proofread
- [ ] Daily ten, weak spots, stats page
- [ ] Share image
- [ ] Accessibility and performance passes
- [ ] About page with all credits

**Phase 6: Optional**
- [ ] Leaderboard (Supabase or Neon) with rate-limited score submission
- [ ] Municipality layer (753)
- [ ] Mapillary photo mode: show a street-level photo, player drops a pin
- [ ] Offline support

---

## 16. Rules for whoever builds this

1. Real data only. No lorem ipsum, no invented place names, no fake scores.
2. If a dataset row cannot be verified, mark it `verified: false` in the data and exclude it from the game until it is.
3. Every Aceternity or shadcn component is restyled to the tokens before it is merged.
4. Nothing from section 9.4 appears in a PR.
5. Every animation has a reduced-motion version.
6. Every colour signal has a non-colour signal next to it.
7. Game logic never imports React. UI never reads raw data files directly.
8. Copy follows 9.6. Nepali strings are reviewed by a Nepali speaker.
9. Each PR that touches data re-runs `pnpm geo:build` and the validation passes.

---

## 17. Open decisions

- **Boundary source** and how the far northwest of Darchula is drawn. Decide, then document on `/about`.
- **Highway naming.** Popular names versus Department of Roads codes. Probably show both, ask by name.
- **Province capitals** for Lumbini and Sudurpashchim: confirm current status.
- **Name.** "Naksa" is a placeholder. Check the domain and whether another product uses it.
- **Leaderboard.** Worth the anti-cheat work, or keep the game local and share-based?