# Mira and the Midnight Lighthouse

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/jepijepi44-star/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/jepijepi44-star/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Built for the [make.fun bounty: best-point-and-click-game-20261206-2000](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

A complete, original point-and-click adventure. One night, one keeper,
one small matchbox — relight the lighthouse before dawn.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network is needed; all art is drawn on canvas and all
sounds are synthesized in code.

- **Click** anywhere to make Mira walk there.
- **Click a glowing hotspot** to use it: Mira walks over first, then acts.
- **Click an item** in the inventory strip, then click where to use it.
- **M** mutes sound, **Esc** closes dialogue, **R** restarts after winning.

## The puzzle chain

1. **Tide Pool** — pick up the Shiny Shell.
2. **Old Gull** — trade the shell for his hoarded Oil Can. He remembers
   the trade and his lines change.
3. **Rusted Chest** — oil the hinges to open it and take the Brass Key.
4. **Lighthouse Door** — unlock it with the star-shaped key.
5. **Lantern Room** — light the great lamp with your matchbox and win.

Score: 500 points for a perfect run. Stars depend on your time
(3 stars under 4 minutes, 2 under 7).

## Files

- `game/index.html` — the page
- `game/src/main.js` — boot, loop, and puzzle logic
- `game/src/render.js` — all painted art (canvas)
- `game/src/world.js` — hotspots, items, and the gull's memory
- `game/src/state.js` — session state and scoring
- `game/src/input.js` — mouse, touch, and keyboard input
- `game/src/dialogue.js` — the typewriter dialogue bar
- `game/src/inventory.js` — the inventory strip and item icons
- `game/src/audio.js` — synthesized WebAudio chimes
- `game/src/config.js` — constants
- `main.ts` — hands the game in (copies `game/` and `screenshots/`,
  writes `dossier.json` with the vendored library)

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots: `?scene=start` shows the title, `?scene=mid` a mid-game
state (inventory with two objects, gull dialogue), `?scene=end` the win.
