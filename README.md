# When the Mountain Calls: The ASCII Roguelike

Original desktop-browser ASCII roguelike. One `@` crosses a seeded mountain
pass of nine connected regions, one keyboard turn at a time. Each seed sets
one quest (recover a relic / break a curse / drive out a beast), a true clue
names where key gear waits, gear shapes every ordinary encounter, and the
pass changes on the way home (avalanche, frozen river, rubble, storm wolves).
Death ends the run; the outcome screen reports your choices.

## Play
Serve `game/` with any static server (`node serve.ts`) and open it in Chrome.
No network needed. Arrows/WASD move, bump a beast to choose (1 fight,
2 bribe, 3 detour, 4 bell/stone — costs shown before you commit), R eat,
H hint, N new seed. `?seed=N` fixes a pass.

## Source map
- `game/src/config.js` — tuning, palette, quest/gear/beast tables
- `game/src/random.js` — seeded RNG
- `game/src/world.js` — nine-region generation, clue, changed pass
- `game/src/rules.js` — turns, hazards, the four-way encounter choice
- `game/src/render.js` — ASCII map, panel, encounter bar, outcome
- `game/src/shots.js` — screenshot staging via real game state
- `game/src/main.js` — boot + keyboard

Art: original ASCII drawn in code by traviz; no external assets. MIT.
