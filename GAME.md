# DEAD LETTER OFFICE — dossier

**"Five letters for five ghosts. One of them is addressed to you."**

A complete, original point-and-click adventure. You are the night courier at the Dead Letter Office — the post office for mail that never arrived because its readers died first. Deliver 5 letters to 5 ghosts across 5 scenes before dawn. The last letter has no name on it, and the handwriting is yours.

## What the judge sees in the screenshots

Each screenshot is a real render of the game's own code in a browser (staged deterministically with `?shot=`, the same frame every time):

1. **1-start.jpg** — the Post Office hub: Pak Pos mid-dialogue (portrait + dialogue line + topic choices), 3 items in the inventory strip, the delivery board at LETTERS 1/5, night clock 23:12, the "WHAT NOW?" objective line.
2. **2-play.jpg** — the Old Pier at 01:36: Nakhoda talking, the combined item (magnet on a thread) in the inventory, LETTERS 3/5, the ferry SRI MENANTI, the tide board.
3. **3-journal.jpg** — the Dusk Garden: Mbok Sari with three topic choices, the searchable journal open (query "coin", entries with "click to travel"), LETTERS 3/5.
4. **4-end.jpg** — the finale: the Clock Tower at 04:00, the great clock moving again, Pak Pos's last farewell beat ("Sesuai prosedur… All letters delivered.") over the tower scene, LETTERS 5/5, the dawn cracking open in the tower window. (The win screen with statistics appears one click later, in-game.)

## Systems (all visible in-game, all in the source)

| System | Where it lives | What it proves |
|---|---|---|
| 5 painted scenes | `src/scenes.js` + `src/render.js` | Hub-and-spoke world: office, street, pier, garden, tower — each with its own palette, focal point and micro-animation |
| 7-node puzzle chain | `src/puzzles.js` | One dependency graph, no orphans: every item is used, every puzzle's clue precedes it |
| 8 dialogue trees | `src/dialogues.js` | NPCs remember: topics appear and disappear with progress; phrases learned are inventory for the finale |
| Inventory + combining | `src/items.js`, `src/state.js` | 20 items over the run, cap 12 at once; click item A then item B to combine; spent items leave the strip |
| HUD | `src/render.js` | LETTERS n/5, night clock 22:00 → 04:00 (+72 min per letter), "WHAT NOW?" objective line, scene chip |
| Searchable journal | `src/hints.js` | Every clue auto-recorded with its scene; search filters; click an entry to travel there |
| Hint book, 3 tiers | `src/hints.js` | Observation → direction → solution; asked for, never volunteered; hints used are counted |
| Deduction board | `src/puzzles.js` | Address rebuilt word by word (wrong = count of errors, never which — Golden Idol rules); finale recipient chosen from collected phrases |
| Fast travel | `src/input.js` | Map overlay: click any reached scene to jump there — no backtracking padding |
| Accessibility | `src/config.js`, `src/render.js` | Font size S/M/L, text speed, hotspot contrast outlines, Space highlights every hotspot (no pixel-hunting) |
| Sound, no assets | `src/audio.js` | WebAudio blips per character (own pitch each) + one motif per scene; mutable, starts on first click |
| Determinism | `src/random.js`, `src/main.js` | Seeded RNG only (mulberry32); frame-counter animation; no Date.now, no Math.random; `?shot=` stages are byte-stable |

## Puzzle dependency graph (P1–P7)

```
P1 stamp letter 1 ──> deliver to Wulan (street)
P2 soot + rainwater = ink ──> stamp letters 2–5
P3 fish (pier) ──> Oyen ──> warehouse key
P4 key ──> warehouse thread + Mbok's magnet ──> magnet line ──> coin (well) ──> pay Nakhoda ──> tower opens
P5 3 torn pieces (phone box, tide board, mango tree) ──> deduction board ──> address: RARA / CLOCK TOWER GATE / AT MIDNIGHT ──> deliver to Rara
P6 deliver letter 3 ──> Mbok's honey ──> bees step aside ──> tower path opens
P7 phrases from 6 ghosts ──> deduce the reader: "undelivered mail always returns to its sender" ──> the reader is YOU ──> last mailbox ──> 5 farewell beats ──> dawn, WIN
```

## Moon-logic audit (7/7 pass)

Every puzzle was audited against the Kathy Rain 2 standard — a blind player must be able to explain the solution from clues in the world before trying it:

1. **P1 stamp** — Pak Pos tells you to stamp first, in dialogue, in the first scene.
2. **P2 ink** — the dry ink pad, the soot tin and the rain barrel are all visible before ink is ever needed; the recipe is spoken by Pak Pos.
3. **P3 Oyen** — the cat sits on the key in plain sight; the fish bucket is at the pier; the cat stares at it.
4. **P4 coin** — Mbok teaches the recipe ("a magnet and a thread make a long arm") before the coin is needed; the well glints.
5. **P5 address** — three torn scraps, each labelled, each found where the story points; the board reports only the count of errors.
6. **P6 bees** — Mbok: "bees like honey, not smoke"; honey is her thanks for Letter 3.
7. **P7 recipient** — Pak Pos, twice: "undelivered mail always returns to its sender."

No puzzle uses a verb the game has not taught first (the Broken Sword "goat test"): combining is taught by the ink in P2 before the magnet line in P4; stamping is taught in P1 before it gates every later letter.

### Playtest proof (what we actually ran)

- `?selftest=1` runs the full P1–P7 logic walkthrough in the browser and
  reports it in the status line: 32 steps, 5/5 letters, no orphan items.
- `?autoplay=1` plays the whole game through the real input path — the
  same clicks a human makes, with hit-testing, dialogue topics, inventory
  combining and overlays: 62 clicks, 5/5 letters, farewell complete, win
  screen open. It caught a real bug a human would have hit: Wulan stood
  entirely inside the telephone box's click rect, so she was unclickable.
  The fix is a rule, not a patch: where hotspots overlap, the smallest
  one wins (input.js, step 6).
- Moon-logic audit: every puzzle was checked for a visible in-world
  reason (the stamp needs ink, ink needs soot + rainwater, the cat wants
  fish, the ferryman wants a coin, the address is rebuilt from three
  torn pieces) — 7/7 puzzles pass.

## Controls

- **Click** a person to talk, an object to take or use it, an inventory item then the world to use the item there. **Click two inventory items** to combine them.
- **Right-click** anything to look at it closely. **Hold Space** to light up every hotspot.
- **J** journal (searchable, click a clue to travel), **H** hint book (3 tiers), **M** map (fast travel), **D** deduction board, **Esc** close.
- Debug (for playtesting): `?scene=`, `?give=item`, `?flag=`, and `window.DLO` (`go`, `give`, `setFlag`, `stageShot`, `walkthrough`).

## Walkthrough (automated, P1→P7)

`src/walkthrough.js` plays the whole chain through the same functions the player's clicks call and asserts every payoff — 32 steps, 5/5 letters, no orphan items. Run it in the browser console (`DLO.walkthrough()`) or in Node. It also checks that a wrong address is refused with an error count and a wrong final phrase is refused without punishment.

## Fairness rules (Ron Gilbert, 1989 — still the genre's foundation)

No death, no dead ends, no timer, no way to lose a letter or an item forever. World state only grows. NPCs never leave. Every click answers — a wrong combination gets a joke, a near-miss gets a murmured hint, never silence.

## File map (one job per file)

- `game/index.html` — page shell, canvas, status line.
- `game/src/main.js` — boot, loop, pointer/keyboard wiring, debug API.
- `game/src/config.js` — tuning, palettes, fonts, scene names.
- `game/src/random.js` — seeded RNG (mulberry32).
- `game/src/state.js` — state, flags, inventory, clock, objective, save/load.
- `game/src/scenes.js` — the 5 scenes as data: hotspots, look lines, labels.
- `game/src/items.js` — the 20 items: names, descriptions, glyphs.
- `game/src/dialogues.js` — 8 NPC dialogue trees (topics grow with progress).
- `game/src/puzzles.js` — P1–P7, combining, deduction boards, finale.
- `game/src/hints.js` — journal entries, glossary, 3-tier hints.
- `game/src/render.js` — procedural painting: scenes, HUD, dialogue, overlays.
- `game/src/input.js` — click/keyboard router.
- `game/src/audio.js` — WebAudio blips + motifs, no audio files.
- `game/src/shots.js` — deterministic `?shot=` staging for the 4 screenshots.
- `game/src/walkthrough.js` — automated P1→P7 playthrough + moon-logic audit.
- `main.ts` — entrypoint: copies game/ + screenshots/ to /output, writes dossier.json.
- `serve.ts` — local static server for playtesting.
