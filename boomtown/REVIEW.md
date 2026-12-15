# Boomtown code review & refactor (2026-12-15)

A copy of the code from before this pass is kept in `C:\Users\oscil\boomtown-dev\checkpoints\pre-refactor`.

## How the code is laid out

| File | What it does |
|---|---|
| `js/main.js` | Startup, the game loop (months per second), and the glue between world, map, tools and panels |
| `js/sim.js` | The simulation: `World` (real towns, the national migration pool) and `City` (jobs, water, power, housing → the population a city can support) |
| `js/city.js` | The land: a 320×320 grid of 250 m cells with zoning, density, land value, building and decline |
| `js/catalog.js` | Everything you can build, with costs, yields, build times and requirements |
| `js/network.js` | Real roads, rail and flights between real places, giving travel times |
| `js/geo.js` | Real climate, coast, rivers, minerals and attractions, plus the scores built on them |
| `js/site.js` | The site survey and its plain-English verdict |
| `js/streets.js` | Draws the organic streets and the 3D buildings |
| `js/render.js` | Everything drawn on the map (overlays, labels, zones, roads, night view) |
| `js/ui.js` | The panels, top bar, toasts and dialogs |
| `js/tools.js` | Map input: painting zones, drawing roads, placing projects |
| `js/realurban.js`, `js/terrain.js` | Read real map tiles (towns, water) and elevation |
| `js/save.js` | Saves to this browser's storage |
| `js/names.js` | Suggested names for a new city |
| `tools/golden.html` | **New:** the replay check (below) |

Overall the code was in good shape: small files, clear names, comments that explain *why*, and no
framework. The problems were mostly duplication, one oversized function, and a handful of bugs.

## The replay check

`tools/golden.html` plays 60 years offline on fake flat land, with fixed dice rolls: one new town and one adopted town
(Alice Springs), building bores, dams, mines, solar and gas, a refinery, roads, an airport, a university and a hospital.
It also does a save and reload, draws the streets and buildings, and sizes up a test site. All of that goes into one short code, the "digest".

Same code means the same digest. If a change moves the digest, the game now plays differently. Run it with the
`boomtown-test` server (port 8125) at `http://localhost:8125/tools/golden.html`.

- Before the refactor: `4df07e59`
- After the refactor and the bug fixes: `4df07e59` (identical)
- `?nogas` variant (refinery on diesel only): `548b7247`
- **Current baseline (after the resource brush, which only added an empty `"paint":{}` to the save): `20bfdd94`.**
- **After the ethos pass:** normal `ddba934a`, `?nogas` `95d1641b`, `?plan` `6aa674f1`.
  The normal run plays with the budget on and the auto-planner off, as before. Final populations barely moved
  (Testville 55,822 vs 55,831, Alice 50,235 both times), so Australian play is unchanged. `?plan` skips the scripted
  builds and lets the auto-planner do water and power.

## What the refactor changed (no change to how the game plays)

- **The core formula is split into named pieces.** `computeStats` was a 115-line function. It is now `supply()` (what the open
  projects provide), `underConstruction()` (what's still being built) and `liveability()` (quality of life and its reasons),
  with the jobs-and-limits maths left in the middle.
- **Job numbers live in the catalogue.** Universities, stadiums and ports had their job counts hard-coded inside the
  simulation, overriding the catalogue. They are now in `catalog.js` like every other building, read through one helper
  (`baseJobs`). One visible side effect: a university or stadium under construction now shows its coming jobs in the
  "being built" figures, which it used to leave out.
- **Repeated code is now shared:**
  - map-tile maths (it was in two files)
  - GeoJSON shape builders (in four files)
  - the "is this cell built on" test (twice in the street generator)
  - the street-network cache (twice in the renderer)
  - the four-neighbour list (four places)
  - airport and university tiers (two hand-written chains)
- **Panel buttons use a lookup table.** The 18-branch `if (a === …)` chain in `ui.js` is now an `ACTIONS` table: one named handler per button.
- **Things moved to where they belong:**
  - "Bulldoze a city" bookkeeping is now `World.removeCity`, and the map redraw is `Renderer.redrawAll`.
  - The national "city potential" score moved from the renderer to `geo.js`.
  - The town-name generator has its own file.
- **Small speed-ups:**
  - Each city's tourism pull is worked out once instead of every month.
  - Zone colours are no longer rebuilt for each of the 102,400 cells on every redraw.
  - One text decoder is reused for map tiles.
- **Dead code removed:** unused imports, a getter nobody called, an unused `survey` tool mode, a flag that was never read, and a
  check that could never be false.

## Bugs fixed

1. **Restored cities could get a mix of two street layouts.** The street seed was only set the first time a city grew. After
   a reload, some neighbourhoods were drawn with seed 0 and others with the real seed. The seed is now fixed when
   the city is created.
2. **Migration kept drawing people from adopted towns.** Each city caches where its migrants come from. If you adopted a
   town after starting another city, that first city kept pulling people out of the adopted town's old population figure.
   Bulldozing a city didn't refresh the cache either. Both now reset it.
3. **Upgrades could be bought before the original was finished.** The domestic jet terminal, the major university and the sandstone university
   checked that their base was *started*, not *open*. They now need it open, and say so.
4. **A restored city whose land failed to load vanished silently.** It now shows a message.
5. **A power- or water-hungry project could empty the whole city** (fixed at your request). A refinery, desalination
   plant, data centre, factory or hydrogen hub took its power and water before residents did. If you couldn't cover it,
   the city's room for people dropped to zero. Now residents come first and those projects share what's spare. When there
   isn't enough, a desal plant makes less water and industry runs part-time (its jobs and royalties drop), and the city
   panel says so. With enough power and water nothing changes: the normal replay is still `4df07e59`.
   The replay check has a `?nogas` variant for this case. Before the fix, the test town built a refinery on 18 MW of diesel
   and fell to about 300 people. Now it grows steadily to about 18,900, the most its diesel can power, and is "limited by power".

## Found but not changed (your call)

1. **Debt has no hard stop.** Running costs can push the treasury far past the borrowing limit (the test's
   Alice Springs reached −$18.6B). The limit only blocks new projects, plus a small liveability penalty.
2. **The Services panel header shows export jobs and the treasury**, the same line as Economy. It's harmless but a bit off-topic.
3. **Random events use unseeded dice** (`Math.random`), so the same save can play out differently each time.
   That's fine for play, but the replay check has to override it.

## Ethos pass (2026-12-15)

Checked against the five goals. Where the game fell short, it was changed.

1. **Why is a city here and not there?** It was partly there already. Now:
   - Real towns' "Why is it here?" survey works anywhere.
   - The 🧭 Potential map shows only natural geography (water, climate, coast, altitude), not where people already live,
     so you can set it against the real city dots.
   - The survey adds a "climate is a lot like…" match with a real big city, plus cold, altitude and storm lines.
2. **What if a city was here?** The welcome picks now span the world (Skeleton Coast, Sahara, Amazon, Greenland,
   Nevada, Baikal, plus Alice Springs and the Nullarbor). City names follow the local naming style
   and local features (`js/names.js`).
3. **Looks like a real city from orbit.** Satellite imagery is the default (Sentinel-2 cloudless by EOX; 🛰 button or M
   toggles the street map):
   - Your city is drawn as roofs, trees and concrete with per-pixel grain, at 4 px per cell.
   - Zoned but empty land shows as cleared earth. Streets are asphalt grey and buildings have roof colours.
   - Night view darkens the imagery too.
   - **Time-lapse:** each cell remembers the year it was first built (saved). "⏪ Watch it grow" in the city
     panel plays it back with a year counter. There's also a ⏩ speed (key 4, a decade every few seconds).
4. **A god, not a test.**
   - Money is off by default (`settings.challenge`). There's no treasury, nothing costs anything,
     population thresholds are waived (a stadium in a village is fine), and disasters cost nothing.
   - The budget, debt, grants and thresholds come back with *Challenge mode* in the menu.
   - **Auto-planner** (`js/plan.js`, on by default, a checkbox in the city panel): every quarter it builds
     the best-value water or power option at real sites around the city, before the city runs short.
   - Towns boxed in by steep hills now run a road out to the nearest flat land instead of getting stuck.
5. **Anywhere in the world.** The data was all rebuilt for the whole globe by `tools/build_world.py`, from the
   downloads in `C:\Users\oscil\boomtown-dev\src`:
   - The WorldClim grid (`grid.png`, 2160×1080, new encodings) and Natural Earth coast, rivers and countries.
   - 5,400 world towns (20k+ people, plus capitals) with airports, ports and a stand-in road graph.
   - Hand-built world mines and attractions, and country growth rates (`data/resources_world.js`, `data/countries.js`).
   - The sim, rankings, tables and messages are now per country, with a 🌍 world table.

   How the world model works:
   - Outside Australia, each country's growth fades toward the UN-style world path over a few decades, so a fast-growing
     country can't compound forever. Earth peaks near 10 billion in the 2070s.
   - Migrants come mostly from the same country.
   - Storms follow the real basins (hurricane, typhoon, cyclone). Cold winters are an event and lower comfort.
   - Wind follows the westerly belts, and grid links reach at most 600 km.

**Also fixed on the way:**
- A single unreachable zoned plot counted as free housing land, which stopped the auto-zoner for good.
- The auto-planner could double-build in the month a project opened.

**Worth knowing:**
- The page now loads about 6.3 MB of data (about 3 MB compressed). The biggest files are `grid.png` and `coast.js`.
- Outside Australia the "highways" are a stand-in, linking each town to up to four neighbours over land. A spot can
  show "no highway within 250 km" in a sparse country even where real roads exist. Lakes aren't used as water sources.
- Mines and attractions outside Australia were written from general knowledge, so positions are approximate.
- The imagery is CC BY-NC-SA, so the site must stay non-commercial and keep the credit (it's in the map credits and the menu).

## Pure satellite view (2026-12-15)

A **📷 Pure satellite** button (key P) next to 🛰 Satellite. It paints your cities into the photo itself
(`js/photo.js`) instead of drawing map lines over a soft blob:
- About 10 m per pixel, the same detail as the Sentinel-2 imagery.
- Houses line the generated streets, with backyards, trees, the odd pool and sheds behind them. Shopping strips get big
  roofs and car parks, industry gets big pale roofs, and CBD towers cast shadows.
- Edges and parks are wobbled, so nothing comes out as 250 m squares.
- Dry towns get brown yards and fewer trees, and the real ground shows through, so an outback town picks up its red dirt.
- Streets, roads, rail, 3D buildings, project lines and markers are hidden. Labels stay.
- It also works in the time-lapse, at half detail.
- Night view and the zone-colour view switch back to the normal drawing automatically.

It's off by default and remembered per browser (`boomtown_pure`). Painting takes about 0.3–0.6 s for a 200k city, so it
repaints at most every 2 s while the city grows. The replay digest is unchanged (`ddba934a`).

## Resource paintbrush (2026-12-15)

A **🎨 Resources** tool on the left rail, like the resource brush in Cities: Skylines. It works anywhere on Earth,
even before you have a city (`js/paintres.js`).
- **What you can paint:** oil, natural gas, iron ore, gold, coal, lithium or fertile farmland. There's also an eraser,
  and brushes of 2, 6, 15 and 40 km.
- **Deposits:** each connected patch of a mineral becomes a deposit, named after the nearest town (e.g. "Oil field near
  Marzuq"). It's small, large or giant depending on its size. Deposits join the real mineral list, so the ⛏ Mine,
  the processing plant, the survey ("Mining country: …") and the Resources overlay all treat them like real ones.
- **Farmland:** painted farmland within 60 km adds to a city's farming index, up to +1.5, which is about +3,900 farm
  jobs. It also lifts the agri-processing hub.
- **Saving:** paint is stored in the save as a compact per-type key list.
- **On the map:** painted areas show with the Resources overlay or while the brush is out. The panel lists your deposits
  (click to fly there), shows whether each is mined, and has a "remove all" button.

Replay digest: the game plays the same. The digest moved only because the save now has an (empty) `"paint":{}` entry;
take out those 11 characters and it's `ddba934a` exactly. **New baseline: `20bfdd94`.** The other variants move for the same reason.

## Pure satellite, realism pass (2026-12-15)

The Pure satellite view now borrows real imagery:
- **Real suburb patches** (`js/donor.js`). For each city the game picks the nearest big real city (150k+, nudged towards
  bigger ones, within 2,500 km). It fetches 12 Sentinel-2 tiles from that city's suburbs, cuts them into 200 m patches and
  keeps only the ones that look like housing. The test is fine detail of 16 or more and colour of 0.48 or less, calibrated
  on Adelaide's suburbs against Seville's farm belt. Patches are stitched into your suburbs with random turns and flips and
  feathered overlaps, a simplified version of Efros & Freeman's "image quilting" (SIGGRAPH 2001), done directly in memory
  (about 60 ms). Business districts get a little of the same texture. The tiles allow cross-origin reads, so this works on
  the live site.
- **Local colours:** roof colours come from the borrowed city, so a Spanish town gets terracotta and Adelaide gets grey
  and red tin.
- **Streets** are dark, tree-shaded lines, as they look from orbit.
- **Buildings:** real footprints from `streets.js`. With real patches, houses come from the photo and only taller
  buildings, shops and sheds are drawn. Anything 9 m or taller casts a shadow away from the sun (mid-morning, from the
  equator's side).
- **Parks** are a mix of bright watered ovals and bush with dry grass.
- **Industry** gets big pale sheds on dark asphalt yards.
- **New estates** (zoned, not built yet) show graded earth, fresh tracks and house slabs.
- **A rural fringe** of scattered houses fades the edge out.
- **Hill shading** comes from the terrain.
- **Softness** is matched to the imagery.
- **Zoomed out**, a pre-smoothed copy is shown, so there's no sparkle.
- **Fallback:** with no big city in reach, or before the tiles arrive, the procedural look draws houses along the streets.
- **Speed:** a repaint takes about 0.7 s for a 214k city, at most every 2 s while it grows.

Replay digest unchanged (`20bfdd94`).
