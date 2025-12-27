# Globe Game (Stage 1 MVP)

A 3D globe web app for learning world geography. Stage 1 delivers Browse mode and a Label Country multiple-choice quiz with local data and no backend.

## Getting started

```sh
npm install
npm run dev
```

Build and preview:

```sh
npm run build
npm run preview
```

Lint:

```sh
npm run lint
```

## Configurable constants

These live in the source and are safe to tweak for feel/balance:

- `src/lib/storage.ts`: `DEFAULT_LABEL_SIZE_SCALE` — default label size scale (UI slider starts here).
- `src/components/GlobeView.tsx`: `POLYGON_ALTITUDE_BASE`, `POLYGON_ALTITUDE_SELECTED`, `POLYGON_ALTITUDE_HIGHLIGHT` — country boundary extrusion heights.

## Data sources

Local datasets live in `src/data`:

- `countries.json` — country geometry with ISO codes (Natural Earth 110m from https://github.com/nvkelso/natural-earth-vector)
- `capitals_raw.json` — country/capital names (from https://github.com/icyrockcom/country-capitals)
- `iso_regions.json` — ISO regions/continents (from https://github.com/lukes/ISO-3166-Countries-with-Regional-Codes)
- `capitals.json` and `continents.json` — generated outputs used by the app
- `neighbors.json` and `similar_names.json` — starter lists for quiz distractors

Note: Capital coordinates are approximated using country centroids in Stage 1.

Textures in `public/textures` come from the `three-globe` example assets.

## Updating datasets

1. Replace the source files in `src/data` (`countries.json`, `capitals_raw.json`, `iso_regions.json`).
2. Regenerate derived data:

```sh
node scripts/build-data.mjs
```

3. Restart the dev server.
