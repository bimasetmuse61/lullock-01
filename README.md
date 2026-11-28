# Lullock — a slow puzzle for switching off

One session, one slow rotating puzzle. Turn the moon dial with the arrow
keys (or A / D) or drag it with the mouse, and guide each glowing mote home
to the hollow of its own colour. As the motes rest, the room dims, the stars
come out and the hum quiets. When all eight rest, the session closes on
three slow breaths — and then, good night. No score, no timer, no fail
state, nothing fast.

## How to open it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome — no install, no network, no build step:

```sh
node serve.ts
# then open http://localhost:8080
```

`M` toggles the sound. `R` begins a new session after the night has fallen.

## Layout

- `game/` — the app: `index.html` plus one ES module per job under `src/`
  (`world.js` the puzzle, `render.js` the drawing, `audio.js` the hum and
  chime, `input.js` keyboard and mouse, `shots.js` the screenshot scenes,
  `config.js` the tuning, `random.js` the seeded random).
- `screenshots/` — four renders of the game's own code: the start, halfway
  settled, nearly done and dim, and the closing breath.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json`.
- `vendor/makefun-game.ts` — the dossier house's library, unchanged.
