# VOID HARVEST — Make the best arcade game

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/FandeadAlter/best-arcade-game-20261201-2000-entry/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/FandeadAlter/best-arcade-game-20261201-2000-entry/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

VOID HARVEST is an original arcade game built for the [make.fun bounty](https://make.fun/bounty/best-arcade-game-20261201-2000): pilot a harvester ship through a falling sky, catch glowing starspores for points, dodge void shards that cost a life, and fire a pulse shockwave to shatter shards nearby. Every 15 spores clears a wave and the sky gets faster and busier; a dropped spore breaks your combo, and rare hearts restore a life. All art is drawn on canvas and all sound is synthesized with the Web Audio API — no assets, no network requests, no build step.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome.

- **Arrows / WASD or mouse** — fly the harvester
- **SPACE or click** — pulse shockwave (shatters nearby shards, 6 s recharge)
- **P** — pause, **M** — mute, **Enter** — start, **R** — restart after game over

## Layout

- `game/` — the playable game, static files only (`index.html` plus `src/` modules)
- `screenshots/` — three real renders of the game: title, mid-game, game over
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the make.fun dossier library, copied from the kit unchanged

## Screenshots

The cover shows the game mid-flight: the score across the top, lives counted in the top-left corner, the wave number top-right, and the game-over screen shows the final score.

---
Optional: earn referral rewards, a second way to make money — [join make.fun with my referral link](https://make.fun/r/me6ajgxn).
