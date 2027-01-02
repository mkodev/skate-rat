# Skate Rat

**Play it: https://mkodev.github.io/skate-rat/**

A game about skateboarding rats that collect gems and bend time. This is the browser prototype. It uses three.js and plays on a keyboard or a controller.

## Build and play

You need Node.js and Python 3. On Windows, run these in Git Bash or WSL.

```
npm install
npm run build
```

Then open `out/index.html` through a local web server, for example `npx serve out`. `npm run pack` makes `pack/Skate-Rat.zip`, a version that runs by double-clicking.

## What is where

- `src/game.js`: the game itself. It pulls in the other files in `src/` with `//@include` lines.
- `src/rat.js`: the rat and its animations
- `src/rat-model.js`: the shapes of the rat and the board
- `src/rat-moves.js`: the moves on the skateboard and the face
- `src/blades.js`: the rollerblading rat
- `src/effects.js`: sparks, dust, trails and the looks of the time powers
- `src/paint.js`: letters and shapes painted with flat polygons
- `src/drain-look.js`: how the storm drain looks
- `src/city-look.js`: how New Rat City looks
- `src/duo.js`: two players
- `src/film.js`: recordings and the clip editor
- `src/cleveland.js`: the three Cleveland locations (streets, buildings, rails, ramps, goals)
- `src/cleveland-look.js`, `src/look-square.js`, `src/look-ohio.js`, `src/look-wade.js`: how they look
- `src/places.js`: goals, hidden finds, the little map and the Locations card. `src/placepics.js` holds its pictures.
- `src/index.html`: the page, menus and styles
- `mk.py` joins everything into one file, and `pack.py` makes the zip.
- `docs/index.html`: the playable page that GitHub Pages serves. `npm run pages` rebuilds it.
- [`docs/Skate-Rat-history-and-documentation.md`](docs/Skate-Rat-history-and-documentation.md): the history of every version and how the whole game works
- `tests/`: automated checks used during development. They expect this folder at `~/skate` and Playwright with Chromium.

## Map data

The three locations (Public Square, Ohio City and Wade Oval in Cleveland, Ohio) are based on map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and the [Overture Maps Foundation](https://docs.overturemaps.org/attribution/), available under the Open Database License. Streets, buildings and water were simplified, made smaller and changed for skating.

## Versions

Every release is one commit that starts with its version number, such as `v49`. Versions before v37 were not kept as source.
