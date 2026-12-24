# Naksa

A free bilingual (English / नेपाली) geography game about Nepal: seven provinces,
77 districts, 753 local levels, headquarters, provincial capitals, rivers and highways.

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Zustand,
d3-zoom and GSAP. The map geometry is generated at build time; the browser only
draws precomputed SVG paths.

## Local development

```bash
npm install
npm run geo:build   # writes public/geo/*.json from data/raw (gitignored)
npm run dev
```

`npm run build` runs `geo:build` itself before `next build` (it is part of the
`build` script, not a `prebuild` hook — hosts such as Vercel run npm with
lifecycle scripts disabled, which would skip `prebuild`).

## Production

Set the public origin before building. Canonical URLs, Open Graph URLs,
`robots.txt` and `sitemap.xml` are generated from it.

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.example
```

Copy `.env.example` to `.env.local` for local work. The fallback
`https://naksa.example` is intentionally a placeholder, so search engines will
not index a real deployment with the wrong domain.

The app needs a Node runtime because `/api/og` generates share images. It is not
a fully static export.

### Vercel

1. Push the repository, then **Add New → Project** in Vercel and import it. The
   framework preset (Next.js) and the `npm run build` command are detected.
2. Add an environment variable for **Production** (and **Preview**):
   `NEXT_PUBLIC_SITE_URL` = your final origin, e.g. `https://naksa.com.np`.
   Use `https://<project>.vercel.app` if you are not attaching a domain yet.
3. Deploy. The `build` script regenerates `public/geo/*` from `data/raw`, so the
   generated geometry does not need committing. Do not move the geometry step
   back into `prebuild`: Vercel builds with lifecycle scripts disabled.
4. Attach the custom domain under **Settings → Domains**, then update
   `NEXT_PUBLIC_SITE_URL` to it and redeploy — canonical URLs are baked in at
   build time, so a domain change requires a rebuild.

If `NEXT_PUBLIC_SITE_URL` is missing, the build falls back to Vercel's
`VERCEL_PROJECT_PRODUCTION_URL`, then to `https://naksa.example`. Never ship the
placeholder: check `/robots.txt` after deploying and confirm the `Host` line.

No `vercel.json` is required. Security headers and CSP live in
`next.config.ts`; CSP is only sent in production builds.

## Checks

```bash
npx tsc --noEmit
npm test
npm run build
```

## Privacy and consent

- No accounts, payments, advertising, analytics or tracking.
- No cookies. Preferences, game stats and the consent choice live in
  `localStorage` under `naksa-prefs`, `naksa-stats` and `naksa-consent`.
- The consent banner records a necessary-storage choice. Optional analytics and
  marketing categories are shown as “not used” and are disabled.
- If analytics is ever added, gate it with `hasConsent("analytics")` from
  `lib/store/consent.ts`, enable the category in the settings dialog, update the
  policies and bump `consentVersion` in `lib/site-meta.ts`.
- Policy text lives in `lib/legal.ts`; operator details live in
  `lib/site-meta.ts`.

Current operator: Kushal Dahal, individual, Nepal.
Contact and grievance address: `dahalkushal2212@gmail.com`.

## Data and assets

- Province/district boundaries: OCHA / HDX, derived from the Survey Department
  of Nepal — CC BY 3.0 IGO.
- Local level boundaries: Open Knowledge Nepal, Local Boundaries — CC BY 4.0.
- Local level names and status: Thomas Brinkhoff, City Population — CC BY 4.0.
- Place coordinates: GeoNames — CC BY 4.0.
- Rivers and highways: © OpenStreetMap contributors — ODbL 1.0.
- Fonts: Mukta and Yatra One — SIL Open Font License 1.1. The licence text is at
  `public/fonts/OFL.txt`.
- Code, site design and original SVG artwork: © 2026 Kushal Dahal.

Local level geometry and names are prepared in `data/raw/local-levels.geojson`
(753 features; the two duplicate source polygons are stored as MultiPolygons
and protected areas are excluded). See `THIRD_PARTY_NOTICES.md` for links and
full attribution. Boundaries are for study, not navigation, legal or
administrative use.
