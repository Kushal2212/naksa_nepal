import type { Lang } from "./geo/types";

export type MsgKey =
  | "nav.play" | "nav.explore" | "nav.daily" | "nav.stats" | "nav.about"
  | "brand.tagline"
  | "hero.eyebrow" | "hero.title" | "hero.lede" | "hero.start" | "hero.explore"
  | "hero.factProvinces" | "hero.factDistricts" | "hero.factLocalLevels" | "hero.factPlaces"
  | "hero.find" | "hero.hint" | "hero.answeredCorrect" | "hero.answeredWrong" | "hero.next"
  | "home.tilesTitle" | "home.tilesLede"
  | "scoring.title" | "scoring.lede" | "scoring.findTitle" | "scoring.find"
  | "scoring.pinTitle" | "scoring.pin" | "scoring.streakTitle" | "scoring.streak"
  | "home.dataTitle" | "home.data" | "home.dataCta"
  | "layer.provinces" | "layer.districts" | "layer.local" | "layer.hqs" | "layer.capitals"
  | "layer.rivers" | "layer.highways"
  | "layer.provinces.desc" | "layer.districts.desc" | "layer.local.desc" | "layer.hqs.desc" | "layer.capitals.desc"
  | "layer.rivers.desc" | "layer.highways.desc"
  | "localType.metropolis" | "localType.sub-metropolis" | "localType.municipality" | "localType.rural-municipality"
  | "format.find" | "format.name" | "format.pin"
  | "format.find.desc" | "format.name.desc" | "format.pin.desc"
  | "format.find.desc.line" | "format.name.desc.line"
  | "diff.easy" | "diff.medium" | "diff.hard"
  | "diff.easy.desc" | "diff.medium.desc" | "diff.hard.desc"
  | "length.label" | "length.n"
  | "play.title" | "play.lede" | "play.layer" | "play.format" | "play.difficulty" | "play.length"
  | "play.start" | "play.weak" | "play.weakDesc" | "play.selected"
  | "game.questionOf" | "game.score" | "game.streak" | "game.time"
  | "game.namePromptDistrict" | "game.namePromptProvince" | "game.namePromptLocalLevel" | "game.namePromptHQ" | "game.namePromptCapital"
  | "game.namePromptRiver" | "game.namePromptHighway"
  | "game.typePrompt" | "game.placePrompt" | "game.lock" | "game.tapMap" | "game.skip"
  | "game.showAnswer" | "game.next" | "game.tryAgain" | "game.correct" | "game.notQuite"
  | "game.timeUp" | "game.zoomHint" | "game.zoomHintLocal" | "game.triesLeft" | "game.oneTryLeft"
  | "game.tapMapFind" | "game.pinPlaced"
  | "feedback.direction" | "feedback.itWas" | "feedback.correct" | "feedback.wrong"
  | "feedback.tryAgainHint" | "feedback.pinDistance" | "feedback.pinPerfect"
  | "feedback.wrongGuess" | "feedback.pinDistanceDir"
  | "summary.title" | "summary.score" | "summary.accuracy" | "summary.correctOf"
  | "summary.playMisses" | "summary.newRound" | "summary.changeMode" | "summary.share"
  | "summary.copied" | "summary.perfect" | "summary.keepGoing" | "summary.list"
  | "summary.distance" | "summary.timeUp" | "summary.attempt" | "summary.daily"
  | "summary.image"
  | "explore.title" | "explore.search" | "explore.searchPlaceholder" | "explore.all"
  | "explore.details" | "explore.province" | "explore.district" | "explore.localType" | "explore.hq" | "explore.capital"
  | "explore.neighbours" | "explore.select" | "explore.clickHint" | "explore.noResults"
  | "stats.title" | "stats.lede" | "stats.accuracy" | "stats.answered" | "stats.weak"
  | "stats.practise" | "stats.reset" | "stats.resetConfirm" | "stats.empty" | "stats.emptyCta"
  | "stats.byLayer" | "stats.feature" | "stats.correct" | "stats.rounds" | "stats.noWeak"
  | "stats.history" | "stats.correctOf"
  | "daily.title" | "daily.lede" | "daily.play" | "daily.mix"
  | "about.title" | "about.lede" | "about.boundariesTitle" | "about.boundaries"
  | "about.placesTitle" | "about.places" | "about.linesTitle" | "about.lines"
  | "about.licenceTitle" | "about.licence"
  | "about.fontsTitle" | "about.fonts" | "about.independent"
  | "about.buildTitle" | "about.build" | "about.scopeTitle" | "about.scope"
  | "footer.note" | "footer.data" | "footer.credit"
  | "footer.legal" | "footer.copyright" | "footer.independent"
  | "legal.settings" | "legal.privacy" | "legal.terms" | "legal.cookies" | "legal.refunds"
  | "consent.title" | "consent.body" | "consent.accept" | "consent.manage" | "consent.policy"
  | "consent.dialogTitle" | "consent.dialogIntro" | "consent.necessary" | "consent.necessaryDesc"
  | "consent.alwaysOn" | "consent.analytics" | "consent.analyticsDesc" | "consent.marketing"
  | "consent.marketingDesc" | "consent.notUsed" | "consent.save" | "consent.close"
  | "common.loading" | "common.error" | "common.retry" | "common.language"
  | "common.mainNav" | "common.home" | "common.skip"
  | "common.km" | "common.points"
  | "common.districts" | "common.capital" | "common.hq" | "common.length"
  | "map.controls" | "map.zoomIn" | "map.zoomOut" | "map.reset"
  | "map.satellite" | "map.atlas" | "map.credit"

type Dict = Record<MsgKey, string>;

export const messages: Record<Lang, Dict> = {
  en: {
    "nav.play": "Play",
    "nav.explore": "Explore",
    "nav.daily": "Daily ten",
    "nav.stats": "Stats",
    "nav.about": "About",
    "brand.tagline": "Nepal, from memory",

    "hero.eyebrow": "Nepal geography, from memory",
    "hero.title": "Know the ground beneath the map.",
    "hero.lede":
      "The map is the lesson. Find provinces, districts, local levels, headquarters, provincial capitals, rivers and highways on a survey sheet of Nepal — then try again without the labels.",
    "hero.start": "Start 10 questions",
    "hero.explore": "Explore the map",
    "hero.factProvinces": "provinces",
    "hero.factDistricts": "districts",
    "hero.factLocalLevels": "local levels",
    "hero.factPlaces": "headquarters & capitals",
    "hero.find": "Find Pokhara",
    "hero.hint": "It is a headquarters in Gandaki Province.",
    "hero.answeredCorrect": "Correct. Pokhara — the gateway to the Annapurnas.",
    "hero.answeredWrong": "Not quite. Pokhara is in central Nepal, the capital of Gandaki Province.",
    "hero.next": "Choose a round",

    "home.tilesTitle": "Choose a map to learn",
    "home.tilesLede": "Start with the seven provinces. Add districts, then all 753 local levels, when the shape of the country starts to make sense.",

    "scoring.title": "Scoring is simple, and it rewards knowing the shape.",
    "scoring.lede":
      "A first-try answer is worth 100. A second try is 60, a third 30. Speed and streaks add a little. Pin drops are scored by distance, because on a map 885 km wide, near is not the same as right.",
    "scoring.findTitle": "Find it, name it",
    "scoring.find": "100 on the first try, 60 on the second, 30 on the third. Hard mode multiplies by 1.5.",
    "scoring.pinTitle": "Pin drop",
    "scoring.pin": "Scored by distance from the headquarters. Within 3 km is perfect; 50 km away is about 660 of 1,000.",
    "scoring.streakTitle": "Time and streaks",
    "scoring.streak": "Up to +20 for speed on the clock, and +5 for each answer in a row, capped at +25.",

    "home.dataTitle": "Where the map comes from",
    "home.data":
      "Boundaries from OCHA / HDX, derived from the Survey Department of Nepal. Local level boundaries from Open Knowledge Nepal Local Boundaries; local level names from City Population. Place coordinates from GeoNames. Rivers and highways from OpenStreetMap, © OpenStreetMap contributors. The optional satellite view uses EOxCloudless 2025 by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2025), served from this site. Outer edges follow the datasets as published.",
    "home.dataCta": "Read the data notes",

    "layer.provinces": "Provinces",
    "layer.districts": "Districts",
    "layer.local": "Local levels",
    "layer.hqs": "Headquarters",
    "layer.capitals": "Province capitals",
    "layer.rivers": "Rivers",
    "layer.highways": "Highways",
    "layer.provinces.desc": "The seven largest shapes. A good first map.",
    "layer.districts.desc": "All 77 districts, including the three in the Kathmandu Valley.",
    "layer.local.desc": "All 753 local levels: 6 metropolitan cities, 11 sub-metropolitan cities, 276 municipalities and 460 rural municipalities.",
    "layer.hqs.desc": "Find each district's headquarters town — the seat of local government.",
    "layer.capitals.desc": "The seven provincial capitals, from Biratnagar to Godawari.",
    "layer.rivers.desc": "The major rivers: Karnali, Gandaki, Koshi and their headwaters.",
    "layer.highways.desc": "The national highways that stitch the country together.",

    "localType.metropolis": "Metropolitan City",
    "localType.sub-metropolis": "Sub-Metropolitan City",
    "localType.municipality": "Municipality",
    "localType.rural-municipality": "Rural Municipality",

    "format.find": "Find it",
    "format.name": "Name it",
    "format.pin": "Pin drop",
    "format.find.desc": "A name is shown. Click the place on the map.",
    "format.name.desc": "A place is highlighted. Pick its name, or type it on hard.",
    "format.find.desc.line": "A name is shown. Click that river or highway on the map.",
    "format.name.desc.line": "A line is highlighted. Pick its name, or type it on hard.",
    "format.pin.desc": "Drop a pin on a headquarters. Scored by distance.",

    "diff.easy": "Easy",
    "diff.medium": "Medium",
    "diff.hard": "Hard",
    "diff.easy.desc": "Labels on, three tries, no clock.",
    "diff.medium.desc": "Outlines only, two tries.",
    "diff.hard.desc": "No labels, one try, 20 seconds a question.",

    "length.label": "Questions",
    "length.n": "{n} questions",

    "play.title": "Build a round",
    "play.lede": "Pick a layer, an answer style, and a difficulty. You can change any of it after the round.",
    "play.layer": "Layer",
    "play.format": "Format",
    "play.difficulty": "Difficulty",
    "play.length": "Length",
    "play.start": "Start {n} questions",
    "play.weak": "Practise weak spots",
    "play.weakDesc": "Weighted toward places you have missed.",
    "play.selected": "Your round",

    "game.questionOf": "Question {n} of {total}",
    "game.score": "Score",
    "game.streak": "Streak",
    "game.time": "Time",
    "game.namePromptDistrict": "Which district is highlighted?",
    "game.namePromptProvince": "Which province is highlighted?",
    "game.namePromptLocalLevel": "Which local level is highlighted?",
    "game.namePromptHQ": "Which headquarters is highlighted?",
    "game.namePromptCapital": "Which capital is highlighted?",
    "game.namePromptRiver": "Which river is highlighted?",
    "game.namePromptHighway": "Which highway is highlighted?",
    "game.typePrompt": "Type the name",
    "game.placePrompt": "Where is {name}?",
    "game.lock": "Lock in guess",
    "game.tapMap": "Tap the map to place a pin.",
    "game.skip": "Skip",
    "game.showAnswer": "Show answer",
    "game.next": "Next",
    "game.tryAgain": "Try again",
    "game.correct": "Correct",
    "game.notQuite": "Not quite",
    "game.timeUp": "Time's up",
    "game.zoomHint": "Zoom in to separate small districts.",
    "game.zoomHintLocal": "Local levels are small. Zoom in to separate them.",
    "game.triesLeft": "{n} tries left",
    "game.oneTryLeft": "One try left",
    "game.tapMapFind": "Tap the map to answer.",
    "game.pinPlaced": "Pin placed. Adjust it or lock it in.",

    "feedback.direction": "{name} is to the {dir}.",
    "feedback.itWas": "It was {name}.",
    "feedback.correct": "Correct. {name}.",
    "feedback.wrong": "Not quite. {name} is to the {dir}.",
    "feedback.tryAgainHint": "Not quite. Look to the {dir}.",
    "feedback.pinDistance": "{km} km off. It was {name}.",
    "feedback.pinPerfect": "Within 3 km. {name}.",
    "feedback.wrongGuess": "{guess} is not it. {name} is to the {dir}.",
    "feedback.pinDistanceDir": "{km} km off. It was {name}, to the {dir}.",

    "summary.title": "Round complete",
    "summary.score": "Your score",
    "summary.accuracy": "Accuracy",
    "summary.correctOf": "{correct} of {total} correct",
    "summary.playMisses": "Play the misses again",
    "summary.newRound": "New round",
    "summary.changeMode": "Change mode",
    "summary.share": "Share result",
    "summary.copied": "Copied to the clipboard",
    "summary.perfect": "A clean sheet. Try the next difficulty.",
    "summary.keepGoing": "Keep the misses close; they are the useful ones.",
    "summary.list": "This round",
    "summary.distance": "{km} km off",
    "summary.timeUp": "Time ran out",
    "summary.attempt": "Attempt {n}",
    "summary.daily": "Daily ten",
    "summary.image": "Share card",

    "explore.title": "Explore Nepal",
    "explore.search": "Search",
    "explore.searchPlaceholder": "District, local level, province, headquarters, river or highway",
    "explore.all": "All",
    "explore.details": "Details",
    "explore.province": "Province",
    "explore.district": "District",
    "explore.localType": "Type",
    "explore.hq": "Headquarters",
    "explore.capital": "Capital",
    "explore.neighbours": "Neighbours",
    "explore.select": "Select a feature",
    "explore.clickHint": "Click a shape, or open the Rivers or Highways tab to follow a line.",
    "explore.noResults": "No matches. Try a shorter spelling.",

    "stats.title": "Your record",
    "stats.lede": "Kept on this device only. No account, no server.",
    "stats.accuracy": "Accuracy",
    "stats.answered": "Questions answered",
    "stats.weak": "Weak spots",
    "stats.practise": "Practise these",
    "stats.reset": "Reset stats",
    "stats.resetConfirm": "Reset all local stats?",
    "stats.empty": "No games yet. Pick a layer to start.",
    "stats.emptyCta": "Play a round",
    "stats.byLayer": "By layer",
    "stats.feature": "Features seen",
    "stats.correct": "Correct answers",
    "stats.rounds": "Rounds played",
    "stats.noWeak": "No misses recorded yet.",
    "stats.history": "Recent rounds",
    "stats.correctOf": "{correct} of {total} correct",

    "daily.title": "Daily ten",
    "daily.lede": "The same ten questions for everyone, seeded by today's date in Nepal time.",
    "daily.play": "Play today's ten",
    "daily.mix": "Two provinces, four districts, two local levels and two headquarters today.",

    "about.title": "About Naksa",
    "about.lede": "A small geography game about one country, built to be read like an atlas plate.",
    "about.boundariesTitle": "Boundaries",
    "about.boundaries":
      "Province and district boundaries come from the OCHA / HDX Nepal subnational administrative boundaries dataset, derived from the Survey Department of Nepal. The far north-west of Darchula is drawn as in that dataset. Boundaries are for study, not for legal or administrative use.",
    "about.placesTitle": "Places",
    "about.places":
      "District headquarters and provincial capitals are matched to populated places and checked against the district polygons. Names follow the Survey Department's English spellings, with common variants accepted as typed answers.",
    "about.linesTitle": "Rivers and highways",
    "about.lines":
      "Rivers are drawn from OpenStreetMap waterways tagged as rivers, merged by name into a curated set of major courses. Highways come from OpenStreetMap roads carrying a national highway name, including the Mahendra, Prithvi, Araniko, Tribhuvan and mid-hill routes. The geometry is simplified for the game; alignments change on the ground and this is not a navigational map.",
    "about.licenceTitle": "Licences",
    "about.licence":
      "Boundary data: CC BY 3.0 IGO, OCHA / Survey Department of Nepal. Local level boundaries: CC BY 4.0, Open Knowledge Nepal Local Boundaries. Local level names: CC BY 4.0, Thomas Brinkhoff / City Population. Place coordinates: GeoNames, CC BY 4.0. Rivers and highways: © OpenStreetMap contributors, ODbL 1.0. Optional satellite imagery: EOxCloudless 2025 by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2025), CC BY-NC-SA 4.0, cropped and resampled for the map. Map rendering and game code are original.",
    "about.fontsTitle": "Fonts and copyright",
    "about.fonts":
      "Mukta, Copyright (c) 2014 Girish Dalvi / Ek Type, and Yatra One, Copyright 2014 The Yatra Project Authors. Both are used under the SIL Open Font License 1.1; the licence text is in /fonts/OFL.txt. Site code and original artwork are © Kushal Dahal 2026.",
    "about.independent":
      "Naksa is an independent project. It is not affiliated with, endorsed by, or operated by the Government of Nepal, the Survey Department, OCHA, GeoNames, Open Knowledge Nepal, City Population, EOX IT Services GmbH or OpenStreetMap.",
    "about.buildTitle": "How it is built",
    "about.build":
      "Next.js, TypeScript, Tailwind CSS, Zustand, d3-zoom and GSAP. Geometry is simplified and projected at build time; the browser only draws precomputed paths.",
    "about.scopeTitle": "Scope",
    "about.scope":
      "This release covers provinces, districts, all 753 local levels, headquarters, provincial capitals, major rivers and national highways, with Find it and Name it. Pin drop is available for the point layers, and the map can be switched to satellite imagery. The Pair it card round is still to come; it is deliberately absent rather than half-made.",

    "footer.note": "A map is a way of remembering.",
    "footer.data": "Boundaries: OCHA / Survey Department of Nepal. Local levels: Open Knowledge Nepal / City Population. Places: GeoNames. Rivers and highways: © OpenStreetMap contributors. Satellite imagery: EOxCloudless © EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2025), CC BY-NC-SA 4.0.",
    "footer.credit": "kushal-dahal.com.np",
    "footer.legal": "Legal",
    "footer.copyright": "© 2026 Naksa · Kushal Dahal. Original code and artwork.",
    "footer.independent": "An independent study project. Not affiliated with the Government of Nepal.",

    "legal.settings": "Privacy settings",
    "legal.privacy": "Privacy Policy",
    "legal.terms": "Terms of Use",
    "legal.cookies": "Cookie & storage",
    "legal.refunds": "Refund Policy",

    "consent.title": "Your privacy, in one line",
    "consent.body": "Naksa stores your language and game progress in this browser. No cookies, analytics, ads or tracking. You can clear it any time.",
    "consent.accept": "Got it",
    "consent.manage": "Privacy settings",
    "consent.policy": "Cookie & storage policy",
    "consent.dialogTitle": "Privacy settings",
    "consent.dialogIntro": "Naksa only uses storage that is necessary for the game. There are no optional analytics or marketing categories to enable.",
    "consent.necessary": "Necessary storage",
    "consent.necessaryDesc": "Language, map labels, game progress and your privacy choice. Kept in this browser only.",
    "consent.alwaysOn": "Always on",
    "consent.analytics": "Analytics",
    "consent.analyticsDesc": "Not used. Naksa does not measure visits or build profiles.",
    "consent.marketing": "Marketing",
    "consent.marketingDesc": "Not used. No advertising, profiling or sale of data.",
    "consent.notUsed": "Not used",
    "consent.save": "Save choices",
    "consent.close": "Close",

    "common.loading": "Drawing the map…",
    "common.error": "Couldn't load the map data. Check your connection and try again.",
    "common.retry": "Try again",
    "common.language": "Language",
    "common.mainNav": "Main navigation",
    "common.home": "Naksa home",
    "common.skip": "Skip to content",
    "common.km": "km",
    "common.points": "pts",
    "common.districts": "districts",
    "common.capital": "Capital",
    "common.hq": "HQ",
    "common.length": "Length",

    "map.controls": "Map controls",
    "map.zoomIn": "Zoom in",
    "map.zoomOut": "Zoom out",
    "map.reset": "Reset map view",
    "map.satellite": "Show satellite imagery",
    "map.atlas": "Back to the drawn map",
    "map.credit":
      "EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2025)",
  },
  ne: {
    "nav.play": "खेल्नुहोस्",
    "nav.explore": "नक्सा हेर्नुहोस्",
    "nav.daily": "दैनिक दश",
    "nav.stats": "तथ्याङ्क",
    "nav.about": "बारेमा",
    "brand.tagline": "नेपाल, सम्झनाबाट",

    "hero.eyebrow": "नेपालको भूगोल, सम्झनाबाट",
    "hero.title": "नक्साको जमिन चिन्नुहोस्।",
    "hero.lede":
      "नक्सा नै पाठ हो। नेपालको नक्सामा प्रदेश, जिल्ला, स्थानीय तह, सदरमुकाम, प्रदेश राजधानी, नदी र राजमार्ग खोज्नुहोस् — अनि लेबलबिना फेरि प्रयास गर्नुहोस्।",
    "hero.start": "१० प्रश्न सुरु गर्नुहोस्",
    "hero.explore": "नक्सा घुम्नुहोस्",
    "hero.factProvinces": "प्रदेश",
    "hero.factDistricts": "जिल्ला",
    "hero.factLocalLevels": "स्थानीय तह",
    "hero.factPlaces": "सदरमुकाम र राजधानी",
    "hero.find": "पोखरा खोज्नुहोस्",
    "hero.hint": "यो गण्डकी प्रदेशको सदरमुकाम हो।",
    "hero.answeredCorrect": "सही। पोखरा — अन्नपूर्णाको प्रवेशद्वार।",
    "hero.answeredWrong": "मिलेन। पोखरा मध्य नेपालमा, गण्डकी प्रदेशको राजधानी हो।",
    "hero.next": "राउन्ड छान्नुहोस्",

    "home.tilesTitle": "सिक्न नक्सा छान्नुहोस्",
    "home.tilesLede": "सात प्रदेशबाट सुरु गर्नुहोस्। देशको आकार बुझिन थालेपछि जिल्ला, अनि सबै ७५३ स्थानीय तह थप्नुहोस्।",

    "scoring.title": "अङ्क सरल छ, र आकार चिन्नुलाई पुरस्कृत गर्छ।",
    "scoring.lede":
      "पहिलो प्रयासमा सही उत्तर १०० अङ्क। दोस्रोमा ६०, तेस्रोमा ३०। गति र लगातार सहीले थोरै थप्छ। पिन दूरीअनुसार अङ्किन्छ — ८८५ किमी फराकिलो नक्सामा नजिक र सही एउटै हुँदैन।",
    "scoring.findTitle": "खोज्नुहोस्, नाम लेख्नुहोस्",
    "scoring.find": "पहिलो प्रयासमा १००, दोस्रोमा ६०, तेस्रोमा ३०। कठिन मोडमा १.५ गुणा।",
    "scoring.pinTitle": "पिन राख्नुहोस्",
    "scoring.pin": "सदरमुकामबाट दूरीअनुसार अङ्क। ३ किमीभित्र पूर्ण; ५० किमी टाढा हुँदा १,००० मा करिब ६६०।",
    "scoring.streakTitle": "समय र लगातार",
    "scoring.streak": "घडीमा गतिका लागि +२० सम्म, र लगातार प्रत्येक सही उत्तरमा +५, बढीमा +२५।",

    "home.dataTitle": "नक्सा कहाँबाट आयो",
    "home.data":
      "सीमारेखा OCHA / HDX बाट, नेपाल नापी विभागमा आधारित। स्थानीय तहका सीमारेखा Open Knowledge Nepal Local Boundaries बाट र नामहरू City Population बाट। ठाउँका निर्देशाङ्क GeoNames बाट। नदी र राजमार्ग OpenStreetMap बाट, © OpenStreetMap contributors। वैकल्पिक स्याटलाइट दृश्यमा EOX IT Services GmbH को EOxCloudless 2025 (परिमार्जित Copernicus Sentinel डेटा 2025) प्रयोग हुन्छ, जो यही साइटबाट दिइन्छ। बाहिरी किनारा प्रकाशित संग्रहअनुसार।",
    "home.dataCta": "डेटा टिप्पणी पढ्नुहोस्",

    "layer.provinces": "प्रदेश",
    "layer.districts": "जिल्ला",
    "layer.local": "स्थानीय तह",
    "layer.hqs": "सदरमुकाम",
    "layer.capitals": "प्रदेश राजधानी",
    "layer.rivers": "नदी",
    "layer.highways": "राजमार्ग",
    "layer.provinces.desc": "सात ठूला आकार। सुरु गर्न राम्रो नक्सा।",
    "layer.districts.desc": "काठमाडौं उपत्यकाका तीनसहित सबै ७७ जिल्ला।",
    "layer.local.desc": "सबै ७५३ स्थानीय तह: ६ महानगरपालिका, ११ उपमहानगरपालिका, २७६ नगरपालिका र ४६० गाउँपालिका।",
    "layer.hqs.desc": "हरेक जिल्लाको सदरमुकाम सहर खोज्नुहोस् — स्थानीय प्रशासनको केन्द्र।",
    "layer.capitals.desc": "विराटनगरदेखि गोदावरीसम्म सात प्रदेश राजधानी।",
    "layer.rivers.desc": "मुख्य नदी: कर्णाली, गण्डकी, कोशी र तिनका मुहान।",
    "layer.highways.desc": "देश जोड्ने राष्ट्रिय राजमार्ग।",

    "localType.metropolis": "महानगरपालिका",
    "localType.sub-metropolis": "उपमहानगरपालिका",
    "localType.municipality": "नगरपालिका",
    "localType.rural-municipality": "गाउँपालिका",

    "format.find": "खोज्नुहोस्",
    "format.name": "नाम लेख्नुहोस्",
    "format.pin": "पिन राख्नुहोस्",
    "format.find.desc": "नाम देखाइन्छ। नक्सामा त्यो ठाउँमा क्लिक गर्नुहोस्।",
    "format.name.desc": "ठाउँ देखाइन्छ। नाम छान्नुहोस्, कठिनमा टाइप गर्नुहोस्।",
    "format.find.desc.line": "नाम देखाइन्छ। नक्सामा त्यो नदी वा राजमार्गमा क्लिक गर्नुहोस्।",
    "format.name.desc.line": "एउटा रेखा देखाइन्छ। नाम छान्नुहोस्, कठिनमा टाइप गर्नुहोस्।",
    "format.pin.desc": "सदरमुकाममा पिन राख्नुहोस्। दूरीअनुसार अङ्क।",

    "diff.easy": "सजिलो",
    "diff.medium": "मध्यम",
    "diff.hard": "कठिन",
    "diff.easy.desc": "लेबल खुला, तीन प्रयास, समय सीमा छैन।",
    "diff.medium.desc": "केवल सीमारेखा, दुई प्रयास।",
    "diff.hard.desc": "लेबल छैन, एक प्रयास, प्रश्नप्रति २० सेकेन्ड।",

    "length.label": "प्रश्न",
    "length.n": "{n} प्रश्न",

    "play.title": "राउन्ड बनाउनुहोस्",
    "play.lede": "तह, उत्तर दिने तरिका र कठिनाइ छान्नुहोस्। राउन्डपछि जुनसुकै बदल्न सकिन्छ।",
    "play.layer": "तह",
    "play.format": "ढाँचा",
    "play.difficulty": "कठिनाइ",
    "play.length": "लम्बाइ",
    "play.start": "{n} प्रश्न सुरु गर्नुहोस्",
    "play.weak": "कमजोर विषय अभ्यास",
    "play.weakDesc": "बारम्बार चुक्ने ठाउँलाई बढी प्रश्न।",
    "play.selected": "तपाईंको राउन्ड",

    "game.questionOf": "प्रश्न {n} / {total}",
    "game.score": "अङ्क",
    "game.streak": "लगातार",
    "game.time": "समय",
    "game.namePromptDistrict": "कुन जिल्ला देखाइएको छ?",
    "game.namePromptProvince": "कुन प्रदेश देखाइएको छ?",
    "game.namePromptLocalLevel": "कुन स्थानीय तह देखाइएको छ?",
    "game.namePromptHQ": "कुन सदरमुकाम देखाइएको छ?",
    "game.namePromptCapital": "कुन राजधानी देखाइएको छ?",
    "game.namePromptRiver": "कुन नदी देखाइएको छ?",
    "game.namePromptHighway": "कुन राजमार्ग देखाइएको छ?",
    "game.typePrompt": "नाम टाइप गर्नुहोस्",
    "game.placePrompt": "{name} कहाँ छ?",
    "game.lock": "अनुमान पक्का गर्नुहोस्",
    "game.tapMap": "पिन राख्न नक्सामा ट्याप गर्नुहोस्।",
    "game.skip": "छोड्नुहोस्",
    "game.showAnswer": "उत्तर देखाउनुहोस्",
    "game.next": "अर्को",
    "game.tryAgain": "फेरि प्रयास गर्नुहोस्",
    "game.correct": "सही",
    "game.notQuite": "मिलेन",
    "game.timeUp": "समय सकियो",
    "game.zoomHint": "साना जिल्ला छुट्याउन जुम गर्नुहोस्।",
    "game.zoomHintLocal": "स्थानीय तहहरू साना हुन्छन्। छुट्ट्याउन जुम गर्नुहोस्।",
    "game.triesLeft": "{n} प्रयास बाँकी",
    "game.oneTryLeft": "एक प्रयास बाँकी",
    "game.tapMapFind": "उत्तर दिन नक्सामा ट्याप गर्नुहोस्।",
    "game.pinPlaced": "पिन राखियो। मिलाउनुहोस् वा पक्का गर्नुहोस्।",

    "feedback.direction": "{name} {dir}मा छ।",
    "feedback.itWas": "त्यो {name} थियो।",
    "feedback.correct": "सही। {name}।",
    "feedback.wrong": "मिलेन। {name} {dir}मा छ।",
    "feedback.tryAgainHint": "मिलेन। {dir}तिर हेर्नुहोस्।",
    "feedback.pinDistance": "{km} किमी टाढा। त्यो {name} थियो।",
    "feedback.pinPerfect": "३ किमीभित्र। {name}।",
    "feedback.wrongGuess": "{guess} होइन। {name} {dir}मा छ।",
    "feedback.pinDistanceDir": "{km} किमी टाढा। त्यो {name}, {dir}मा थियो।",

    "summary.title": "राउन्ड सम्पन्न",
    "summary.score": "तपाईंको अङ्क",
    "summary.accuracy": "शुद्धता",
    "summary.correctOf": "{total} मध्ये {correct} सही",
    "summary.playMisses": "चुकेका प्रश्न फेरि खेल्नुहोस्",
    "summary.newRound": "नयाँ राउन्ड",
    "summary.changeMode": "मोड बदल्नुहोस्",
    "summary.share": "नतिजा साझा गर्नुहोस्",
    "summary.copied": "क्लिपबोर्डमा प्रतिलिपि भयो",
    "summary.perfect": "सबै सही। अर्को कठिनाइ प्रयास गर्नुहोस्।",
    "summary.keepGoing": "चुकेका प्रश्न सम्झनुहोस्; तिनै उपयोगी हुन्छन्।",
    "summary.list": "यो राउन्ड",
    "summary.distance": "{km} किमी टाढा",
    "summary.timeUp": "समय सकियो",
    "summary.attempt": "प्रयास {n}",
    "summary.daily": "दैनिक दश",
    "summary.image": "सेयर कार्ड",

    "explore.title": "नेपाल घुम्नुहोस्",
    "explore.search": "खोज्नुहोस्",
    "explore.searchPlaceholder": "जिल्ला, स्थानीय तह, प्रदेश, सदरमुकाम, नदी वा राजमार्ग",
    "explore.all": "सबै",
    "explore.details": "विवरण",
    "explore.province": "प्रदेश",
    "explore.district": "जिल्ला",
    "explore.localType": "प्रकार",
    "explore.hq": "सदरमुकाम",
    "explore.capital": "राजधानी",
    "explore.neighbours": "छिमेकी",
    "explore.select": "कुनै ठाउँ छान्नुहोस्",
    "explore.clickHint": "आकारमा क्लिक गर्नुहोस्, वा नदी वा राजमार्ग ट्याब खोलेर रेखा हेर्नुहोस्।",
    "explore.noResults": "केही भेटिएन। छोटो हिज्जे प्रयास गर्नुहोस्।",

    "stats.title": "तपाईंको रेकर्ड",
    "stats.lede": "यही यन्त्रमा मात्र राखिन्छ। खाता छैन, सर्भर छैन।",
    "stats.accuracy": "शुद्धता",
    "stats.answered": "उत्तर दिइएका प्रश्न",
    "stats.weak": "कमजोर विषय",
    "stats.practise": "यिनै अभ्यास गर्नुहोस्",
    "stats.reset": "तथ्याङ्क मेटाउनुहोस्",
    "stats.resetConfirm": "सबै स्थानीय तथ्याङ्क मेटाउने?",
    "stats.empty": "अझै खेल छैन। नक्सा छानेर सुरु गर्नुहोस्।",
    "stats.emptyCta": "राउन्ड खेल्नुहोस्",
    "stats.byLayer": "तहअनुसार",
    "stats.feature": "देखिएका ठाउँ",
    "stats.correct": "सही उत्तर",
    "stats.rounds": "खेलेका राउन्ड",
    "stats.noWeak": "अझै चुकेको रेकर्ड छैन।",
    "stats.history": "हालका राउन्ड",
    "stats.correctOf": "{total} मध्ये {correct} सही",

    "daily.title": "दैनिक दश",
    "daily.lede": "नेपालको समयअनुसार आजको मितिबाट बनेका सबैका लागि एउटै दश प्रश्न।",
    "daily.play": "आजका दश खेल्नुहोस्",
    "daily.mix": "आज दुई प्रदेश, चार जिल्ला, दुई स्थानीय तह र दुई सदरमुकाम।",

    "about.title": "नक्साबारे",
    "about.lede": "एउटै देशको सानो भूगोल खेल — एटलसको पाना जसरी पढिने।",
    "about.boundariesTitle": "सीमारेखा",
    "about.boundaries":
      "प्रदेश र जिल्लाका सीमारेखा OCHA / HDX को नेपाल उपराष्ट्रिय प्रशासनिक सीमा संग्रहबाट लिइएका हुन्, जो नेपालको नापी विभागमा आधारित छ। दार्चुलाको उत्तर-पश्चिमी भाग त्यही संग्रहअनुसार देखाइएको छ। यी सीमारेखा अध्ययनका लागि हुन्, कानुनी वा प्रशासनिक प्रयोगका लागि होइनन्।",
    "about.placesTitle": "ठाउँहरू",
    "about.places":
      "जिल्ला सदरमुकाम र प्रदेश राजधानी बस्तीका नामसँग मिलाएर जिल्ला सीमाभित्र जाँचिएका छन्। नाम नापी विभागको अङ्ग्रेजी हिज्जेअनुसार छन्; सामान्य विकल्प टाइप गर्दा पनि स्वीकार गरिन्छ।",
    "about.linesTitle": "नदी र राजमार्ग",
    "about.lines":
      "नदीहरू OpenStreetMap का नदी वर्गका जलमार्गबाट लिएर नामअनुसार मुख्य धारामा मिलाइएका छन्। राजमार्गहरू राष्ट्रिय राजमार्गको नाम भएका OpenStreetMap सडकबाट आएका छन् — महेन्द्र, पृथ्वी, अरनिको, त्रिभुवन र मध्यपहाडी मार्गलगायत। खेलका लागि ज्यामिति सरल बनाइएको छ; जमिनमा मार्ग परिवर्तन हुन सक्छन् र यो नक्सा यात्राका लागि होइन।",
    "about.licenceTitle": "अनुमतिपत्र",
    "about.licence":
      "सीमा डेटा: CC BY 3.0 IGO, OCHA / नेपाल नापी विभाग। स्थानीय तहका सीमारेखा: CC BY 4.0, Open Knowledge Nepal Local Boundaries। स्थानीय तहका नाम: CC BY 4.0, Thomas Brinkhoff / City Population। ठाउँका निर्देशाङ्क: GeoNames, CC BY 4.0। नदी र राजमार्ग: © OpenStreetMap contributors, ODbL 1.0। वैकल्पिक उपग्रह तस्बिर: EOxCloudless 2025, EOX IT Services GmbH (परिमार्जित Copernicus Sentinel डेटा 2025), CC BY-NC-SA 4.0, नक्साका लागि काटिएको र आकार बदलेको। नक्सा र खेलको कोड मौलिक हो।",
    "about.fontsTitle": "फन्ट र प्रतिलिपि अधिकार",
    "about.fonts":
      "मुक्ता, प्रतिलिपि अधिकार (c) २०१४ गिरीश दलवी / एक टाइप, र यात्रा वान, प्रतिलिपि अधिकार २०१४ यात्रा परियोजना लेखकहरू। दुवै SIL Open Font License 1.1 अन्तर्गत प्रयोग गरिएका छन्; अनुमतिपत्रको पाठ /fonts/OFL.txt मा छ। साइटको कोड र मौलिक कलाकृति © कुशल दाहाल २०२६।",
    "about.independent":
      "नक्सा स्वतन्त्र परियोजना हो। यो नेपाल सरकार, नापी विभाग, OCHA, GeoNames, Open Knowledge Nepal, City Population, EOX IT Services GmbH वा OpenStreetMapसँग सम्बद्ध, अनुमोदित वा तिनीहरूद्वारा सञ्चालित होइन।",
    "about.buildTitle": "कसरी बनेको",
    "about.build":
      "Next.js, TypeScript, Tailwind CSS, Zustand, d3-zoom र GSAP। ज्यामिति बिल्डको समयमै सरल र प्रक्षेपण गरिन्छ; ब्राउजरले तयार पथ मात्र कोर्छ।",
    "about.scopeTitle": "दायरा",
    "about.scope":
      "यो संस्करणमा प्रदेश, जिल्ला, सबै ७५३ स्थानीय तह, सदरमुकाम, प्रदेश राजधानी, मुख्य नदी र राष्ट्रिय राजमार्ग छन्, र खोज्नुहोस् तथा नाम लेख्नुहोस् खेल्न सकिन्छ। बिन्दु तहका लागि पिन राख्नुहोस् पनि उपलब्ध छ, र नक्सालाई उपग्रह तस्बिरमा बदल्न सकिन्छ। जोडी मिलाउने कार्ड खेल अझै बाँकी छ; अधुरा रूपमा राखिएको छैन।",

    "footer.note": "नक्सा सम्झने एक तरिका हो।",
    "footer.data": "सीमा: OCHA / नेपाल नापी विभाग। स्थानीय तह: Open Knowledge Nepal / City Population। ठाउँ: GeoNames। नदी र राजमार्ग: © OpenStreetMap contributors। उपग्रह तस्बिर: EOxCloudless © EOX IT Services GmbH (परिमार्जित Copernicus Sentinel डेटा 2025), CC BY-NC-SA 4.0।",
    "footer.credit": "kushal-dahal.com.np",
    "footer.legal": "कानुनी",
    "footer.copyright": "© २०२६ नक्सा · कुशल दाहाल। मौलिक कोड र कलाकृति।",
    "footer.independent": "स्वतन्त्र अध्ययन परियोजना। नेपाल सरकारसँग सम्बद्ध होइन।",

    "legal.settings": "गोपनीयता सेटिङ",
    "legal.privacy": "गोपनीयता नीति",
    "legal.terms": "प्रयोगका सर्त",
    "legal.cookies": "कुकी र भण्डारण",
    "legal.refunds": "फिर्ता नीति",

    "consent.title": "तपाईंको गोपनीयता, एक वाक्यमा",
    "consent.body": "नक्साले तपाईंको भाषा र खेल प्रगति यही ब्राउजरमा राख्छ। कुकी, एनालिटिक्स, विज्ञापन वा ट्र्याकिङ छैन। तपाईं जुनसुकै बेला मेटाउन सक्नुहुन्छ।",
    "consent.accept": "बुझें",
    "consent.manage": "गोपनीयता सेटिङ",
    "consent.policy": "कुकी र भण्डारण नीति",
    "consent.dialogTitle": "गोपनीयता सेटिङ",
    "consent.dialogIntro": "नक्साले खेलका लागि आवश्यक भण्डारण मात्र प्रयोग गर्छ। सक्षम गर्न मिल्ने वैकल्पिक एनालिटिक्स वा मार्केटिङ वर्ग छैन।",
    "consent.necessary": "आवश्यक भण्डारण",
    "consent.necessaryDesc": "भाषा, नक्साका लेबल, खेल प्रगति र तपाईंको गोपनीयता छनोट। यही ब्राउजरमा मात्र राखिन्छ।",
    "consent.alwaysOn": "सधैं सक्रिय",
    "consent.analytics": "एनालिटिक्स",
    "consent.analyticsDesc": "प्रयोग हुँदैन। नक्साले भ्रमण मापन वा प्रोफाइल बनाउँदैन।",
    "consent.marketing": "मार्केटिङ",
    "consent.marketingDesc": "प्रयोग हुँदैन। विज्ञापन, प्रोफाइलिङ वा डेटा बिक्री छैन।",
    "consent.notUsed": "प्रयोग हुँदैन",
    "consent.save": "छनोट सुरक्षित गर्नुहोस्",
    "consent.close": "बन्द गर्नुहोस्",

    "common.loading": "नक्सा कोर्दै…",
    "common.error": "नक्सा डेटा लोड भएन। इन्टरनेट जाँचेर फेरि प्रयास गर्नुहोस्।",
    "common.retry": "फेरि प्रयास",
    "common.language": "भाषा",
    "common.mainNav": "मुख्य नेभिगेसन",
    "common.home": "नक्सा गृहपृष्ठ",
    "common.skip": "सामग्रीमा जानुहोस्",
    "common.km": "किमी",
    "common.points": "अङ्क",
    "common.districts": "जिल्ला",
    "common.capital": "राजधानी",
    "common.hq": "सदरमुकाम",
    "common.length": "लम्बाइ",

    "map.controls": "नक्सा नियन्त्रण",
    "map.zoomIn": "ठूलो पार्नुहोस्",
    "map.zoomOut": "सानो पार्नुहोस्",
    "map.reset": "नक्सा दृश्य रिसेट गर्नुहोस्",
    "map.satellite": "स्याटलाइट तस्बिर देखाउनुहोस्",
    "map.atlas": "नक्सी दृश्यमा फर्कनुहोस्",
    "map.credit":
      "EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2025)",
  },
};

export const compassNe: Record<string, string> = {
  n: "उत्तर",
  ne: "उत्तर-पूर्व",
  e: "पूर्व",
  se: "दक्षिण-पूर्व",
  s: "दक्षिण",
  sw: "दक्षिण-पश्चिम",
  w: "पश्चिम",
  nw: "उत्तर-पश्चिम",
};

export const compassEn: Record<string, string> = {
  n: "north",
  ne: "north-east",
  e: "east",
  se: "south-east",
  s: "south",
  sw: "south-west",
  w: "west",
  nw: "north-west",
};

export function translate(lang: Lang, key: MsgKey, vars?: Record<string, string | number>): string {
  let text = messages[lang][key] ?? messages.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
  }
  return text;
}

export function fmtNum(n: number, lang: Lang): string {
  return n.toLocaleString(lang === "ne" ? "ne-NP" : "en-US");
}
