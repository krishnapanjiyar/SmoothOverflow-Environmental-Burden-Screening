# SmoothOverflow Screening App

Hackathon web app for neighborhood-level environmental burden screening.

## What it does

- Loads an ArcGIS map view with your published hazard layers.
- Geocodes an entered address and shows ArcGIS-powered autocomplete suggestions.
- Queries nearby hazard sources within a configurable radius.
- Reads Tier-1 vulnerability score for the selected tract.
- Calculates final burden score as a multiplicative overlap of Tier-1 and Tier-2.
- Generates an AI explanation panel from the computed score and nearby sources.
- Supports English and Spanish with an in-app language switcher.

## Stack

- React + TypeScript + Vite
- ArcGIS Maps SDK for JavaScript (`@arcgis/core`)
- Calcite Components (`@esri/calcite-components-react`)

## Setup

1. Install Node.js LTS (v20+ recommended).
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create `.env` from `.env.example` and fill values:

   - `VITE_ARCGIS_API_KEY`: ArcGIS key for geocoding and map access.
   - `VITE_WEBMAP_ITEM_ID`: optional WebMap item ID to load your saved map setup.
   - `VITE_TIER1_LAYER_ITEM_ID`: hosted Feature Layer item ID for Tier-1 vulnerability.
   - `VITE_TIER1_SCORE_FIELD`: numeric field name in Tier-1 layer (default `tier1_score`).
   - `VITE_HAZARD_LAYER_IDS`: comma-separated hazard layer item IDs.
   - `VITE_HAZARD_LAYER_LABELS`: comma-separated labels matching each hazard ID.
   - `VITE_HAZARD_LAYER_WEIGHTS`: comma-separated hazard weights aligned to IDs (example `1.2,1.0,0.8`).
   - `VITE_HAZARD_LAYER_COLORS`: comma-separated hex colors aligned to hazard IDs (example `#ef4444,#f59e0b,#3b82f6`).
   - `VITE_DISTANCE_DECAY_EXPONENT`: controls distance falloff in Tier-2 (higher = steeper dropoff).
   - `VITE_TIER1_WEIGHT` and `VITE_TIER2_WEIGHT`: top-level multiplicative weighting balance (defaults `0.5` and `0.5`).
   - `VITE_AI_PROVIDER`: `openai` or `azure` (default `openai`).
   - `VITE_OPENAI_API_KEY`: used when provider is `openai`.
   - `VITE_OPENAI_MODEL`: optional model name for OpenAI (default `gpt-4o-mini`).
   - `VITE_AZURE_OPENAI_API_KEY`: used when provider is `azure`.
   - `VITE_AZURE_OPENAI_ENDPOINT`: Azure endpoint base, e.g. `https://your-resource.openai.azure.com` or `https://ist-apim-aoai.azure-api.net/load-balancing/gpt-5-mini`.
   - `VITE_AZURE_OPENAI_DEPLOYMENT`: Azure deployment name (for APIM load-balancing endpoints, this is usually the same model segment, e.g. `gpt-5-mini`).
   - `VITE_AZURE_OPENAI_API_VERSION`: Azure API version (default `2024-10-21`).

4. Run locally:

   ```bash
   npm run dev
   ```

   In local dev, Azure calls are routed through a Vite same-origin proxy (`/api/azure-openai/chat/completions`) to avoid browser CORS/preflight failures on APIM endpoints.

## Scripts

- `npm run dev` - start local dev server
- `npm run build` - type-check + production build
- `npm run lint` - run linter
- `npm run preview` - preview production build

## Caveat language

This project provides screening output only. It does not establish medical or legal causation.

## Visualization updates

- Nearby-source screening graphics include popup cards with source name, source type, and distance to selected address.
- Hazard layers render with distinct colors and an on-map color legend; source names now prioritize facility/data center/animal-type fields when available.
