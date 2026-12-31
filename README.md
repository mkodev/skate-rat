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
- `src/blades.js`: the rollerblading rat
- `src/duo.js`: two players
- `src/film.js`: recordings and the clip editor
- `src/index.html`: the page, menus and styles
- `mk.py` joins everything into one file, and `pack.py` makes the zip.
- `docs/index.html`: the playable page that GitHub Pages serves. `npm run pages` rebuilds it.
- `tests/`: automated checks used during development. They expect this folder at `~/skate` and Playwright with Chromium.

## Versions

Every release is one commit that starts with its version number, such as `v49`. Versions before v37 were not kept as source.
