# Third-party notices

Naksa's code, site design and original SVG artwork are © 2026 Kushal Dahal.
They are not covered by the data or font licences below.

## Fonts

Naksa bundles subset WOFF2 files for:

- **Mukta** — Copyright (c) 2014, Girish Dalvi, Ek Type. All rights reserved.
- **Yatra One** — Copyright 2014 The Yatra Project Authors.

Both fonts are licensed under the **SIL Open Font License, Version 1.1**.
The full licence text is shipped at [`public/fonts/OFL.txt`](public/fonts/OFL.txt)
and served at `/fonts/OFL.txt`.

## Map data

- **Province and district boundaries** — OCHA / HDX Nepal subnational
  administrative boundaries, derived from the Survey Department of Nepal.
  Licensed under **CC BY 3.0 IGO**.
  <https://data.humdata.org/dataset/nepal-administrative-levels-0-3>
- **Local level boundaries** — Open Knowledge Nepal, *Local Boundaries*
  (`localboundries.oknp.org`), including metropolitan cities, sub-metropolitan
  cities, municipalities and rural municipalities. Licensed under
  **CC BY 4.0**. <https://localboundries.oknp.org>
  <https://github.com/OpenKnowledgeNepal/localboundaries>
- **Local level names and status** — Thomas Brinkhoff, *City Population*
  (Nepal administrative divisions table). Licensed under **CC BY 4.0**.
  <https://www.citypopulation.de/en/nepal/mun/admin/>
- **District headquarters and provincial capitals** — GeoNames.
  Licensed under **CC BY 4.0**.
  <https://www.geonames.org/>
- **Rivers and highways** — © OpenStreetMap contributors.
  Licensed under the **Open Database License (ODbL) 1.0**.
  <https://www.openstreetmap.org/copyright>
- **Optional satellite imagery view** — *EOxCloudless 2025* by EOX IT Services
  GmbH (Contains modified Copernicus Sentinel data 2025). Licensed under
  **CC BY-NC-SA 4.0**. <https://cloudless.eox.at/>
  <https://creativecommons.org/licenses/by-nc-sa/4.0/>
  The file `public/geo/satellite-nepal-2025.jpg` is a cropped and resampled
  derivative of that imagery, aligned to Naksa's map projection, and is offered
  under the same CC BY-NC-SA 4.0 licence. The required attribution, “EOxCloudless
  https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus
  Sentinel data 2025)”, is shown on the map while the satellite view is on. The
  imagery is non-commercial: a commercial licence from EOX would be needed if
  Naksa ever introduced paid features.

The geometry in `public/geo` is simplified and projected at build time for the
game. It remains subject to the source licences above. Boundaries are for study
and are not suitable for navigation, legal or administrative use.

## Software

Naksa is built with Next.js, React, Tailwind CSS, Zustand, d3-geo,
d3-selection, d3-zoom, GSAP, lucide-react, zod, topojson-client and
fastest-levenshtein. Each package is used under its own licence in
`node_modules`; see the respective package for the full text.
