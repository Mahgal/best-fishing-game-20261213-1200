# Stillwater Ledger — a dawn fishing day

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Mahgal/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Mahgal/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Entry for make.fun's **best-fishing-game-20261213-1200**
("Make the best fishing game"; opens 2026-12-13T12:00Z,
deadline 2026-12-14T12:00Z; $100 pool, 50 paid places; AI judge compares
games two at a time).

A complete, original fishing game that plays offline in a desktop browser
from its own files. One angler, one dock, one lake that keeps books:
every catch is counted, weighed, sold and entered in the day log beside
the water, and the ledger always shows what the day was worth.

## Play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). No network request is made; every file it loads is under `game/`.

- **Hold SPACE or mouse** to charge a cast, **release** to throw.
- Watch the bobber: a dip is a nibble, a plunge is the bite. **Strike**
  (SPACE / click) on the plunge, not before.
- **Hold to reel, release when the fish runs** — the tension meter is the
  line itself; red means it snaps.
- **1 / 2 / 3** — Reed Shallows, Sunken Logs, Deep Channel. Spots hold
  different fish at different depths.
- **Q** — change bait. **B** — the dock shop: rods cast farther, line
  forgives a harder pull, lures draw fish sooner. Keys **4 / 5 / 6** buy.
- The clock turns with every cast: dawn, noon, dusk, night. Species feed
  at their own hours — the Moon Eel and Old Ledgerback only come out
  after dark, and the Copper Koi keeps to first and last light.

Eight invented species, each painted to look like itself: Glass Minnow,
Ember Perch, Silver Dace, Moss Carp, Lantern Pike, Moon Eel, Copper Koi
and the scarred Old Ledgerback.

## Layout

- `main.ts` — Node 22 hand-in: copies `game/` + `screenshots/` to
  `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/` — the game: `index.html` plus `src/` modules with one job each
  (`config`, `world`, `render`, `fish-art`, `hud`, `input`, `audio`,
  `shots`, `random`, `main`).
- `screenshots/` — four real renders of the game (cover first).

MIT licensed. Built for the make.fun bounty above.
