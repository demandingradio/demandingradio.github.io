# First Home

Agent-based housing market simulator. Stage 1: Prospect SA (6,907 dwellings).

## Layout
- `js/policy.js`: adjustable variables, stamp duty, land tax, income tax
- `js/engine.js`: the market (no DOM; runs in Node and in a worker). `PARAMS` holds the behavioural assumptions
- `js/worker.js`, `js/app.js`, `js/chart.js`: interface
- `data/prospect.json`: built suburb file; `data/validation.json`: shock test results
- `tools/validate.mjs`: `node tools/validate.mjs` (baseline) or `node tools/validate.mjs shocks` (rewrites validation.json)

Bump the `?v=` numbers in `index.html` and `app.js` after changes, and `VERSION` in `engine.js` if saved branches stop being compatible.

## Data
The build scripts and raw downloads are kept outside this repo (folder `firsthome-data`).
- G-NAF addresses © Geoscape Australia, Open G-NAF licence (not to be used for mail)
- SA Land Use Generalised 2025, metro median house sales, private rent report © Government of South Australia, CC BY
- ABS Census 2021 General Community Profile, CC BY
- OpenStreetMap contributors, ODbL

## Next stages (not built)
1. **Backtest**: start from 2021 data, feed in actual rates and migration, compare with observed medians. Do this before expanding.
2. **Neighbouring suburbs**: one engine per suburb with a shared pool of buyers and renters who choose between them, replacing the outside "arrivals".
3. **South Australia**: full agents only for suburbs on screen; the rest run as a few price, rent and stock equations fitted to the agent model. One suburb takes about 1 s per 3 simulated years, so every home in the state cannot run as agents in a browser.
4. **National**: map and property data as vector tiles, loaded per view; each state needs its own sales and boundary sources (some, such as NSW, publish individual sales and lot boundaries).
