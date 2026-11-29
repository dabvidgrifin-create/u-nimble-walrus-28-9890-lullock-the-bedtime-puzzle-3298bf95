# Lullock — the bedtime puzzle

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/dabvidgrifin-create/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/dabvidgrifin-create/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a slow bedtime puzzle for one tired adult. Three dream-rings turn
around a sleepy moon; each ring carries one star. Turn the rings — drag them,
or use the arrow keys — until all three stars meet the guiding star at the
top. Every star that comes home dims the sky a little and quiets the hum a
little. When the third star is home, the moon closes its eyes and the night
ends on three slow breaths: in… and out.

There is no score, no timer, no fail state and no fast action. Nothing here
is timed.

## How to play

- **Drag a ring** around the moon to turn it, or **click a ring** to choose it
  and turn it with **← →** (or **A / D**). Keys **1 2 3** choose a ring.
- A ring settles softly when its star reaches the top; a gentle magnet draws
  it home from close by.
- **M** mutes the hum, **R** starts a new night.

## How to open it

Serve `game/` with any static server and open `index.html` in desktop
Chrome — no install, no network:

```sh
node serve.ts
# then open http://localhost:8080
```

All sound is synthesised in the browser (WebAudio); there are no sound files,
no images and no libraries. Everything is plain files under `game/`.

## Structure

- `game/index.html` — the page: one canvas, one status line.
- `game/src/config.js` — every tuning number and colour.
- `game/src/random.js` — the seeded random generator and angle helpers.
- `game/src/world.js` — the rings, the dimming, the breathing cue.
- `game/src/input.js` — dragging, keys and ring selection.
- `game/src/audio.js` — the quiet synthesised pad, chimes and breath swells.
- `game/src/render.js` — the night sky, the moon, the rings, the breathing.
- `game/src/shots.js` — the four staged screenshot scenes.
- `game/src/main.js` — boot and the one game loop.
- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json`.

## Screenshots

1. `1-start.jpg` — the bright opening, three stars out of place.
2. `2-play.jpg` — one star home, the night dimming.
3. `3-dim.jpg` — two stars home, nearly dark.
4. `4-breath.jpg` — the closing breathing cue.

## License

MIT — see [LICENSE](LICENSE).
