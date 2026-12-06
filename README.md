# dead-letter-office

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ardivan780/dead-letter-office/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ardivan780/dead-letter-office/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**DEAD LETTER OFFICE — "Five letters for five ghosts. One of them is addressed to you."**

You are the night courier at the Dead Letter Office, the post office for mail that never arrived because its readers died first. Deliver 5 letters to 5 ghosts across 5 hand-painted scenes before dawn — each letter needs an item and a clue from another scene, and the last letter has no name on it at all.

A complete, original point-and-click adventure that plays offline in a desktop browser from its own files: 5 scenes, a 7-node puzzle chain, 8 talking characters with dialogue trees that remember what you did, a searchable journal, a 3-tier hint book, a deduction board, fast travel, and a finale that is a deduction, not a fetch quest.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — click to look, take, talk and use; right-click to look closer; hold Space to light up every hotspot. Or play a staged scene directly: `?shot=start`, `?shot=play`, `?shot=journal`, `?shot=end`.

## The game at a glance

- **5 scenes:** the Post Office (hub), Fog Street, the Old Pier, the Dusk Garden, the Clock Tower (final).
- **7 puzzles, one chain:** stamp the letter · make ink from soot and rainwater · feed the ghost cat for the warehouse key · fish a coin from the well with a magnet on a thread · pay the ferryman · rebuild a torn address on the deduction board · deduce who the last letter is for.
- **8 characters:** Pak Pos, Wulan, Si Oyen the ghost cat, Nakhoda, Mbok Sari, Joko, Pak Darman, Rara — each with topics that grow as the story grows, and phrases you collect as inventory for the finale.
- **Systems you can see:** inventory strip with item combining, LETTERS n/5 tracker, the night clock (22:00 → 04:00), a "WHAT NOW?" objective line, fast-travel map, searchable journal with click-to-travel, 3-tier hint book, deduction board, settings (font size, text speed, hotspot contrast, sound), and procedural WebAudio blips per character.
- **Fair by design:** no death, no dead ends, no timer, no pixel-hunting (Space lights every hotspot), every puzzle's clue appears in the world before it is needed. Moon-logic audit: 7/7 puzzles pass.

See [GAME.md](GAME.md) for the full dossier: the puzzle dependency graph, the moon-logic audit, the controls, and the walkthrough.

---

<sub>Entered on [make.fun](https://make.fun/?ref=amber-koala-16-2906&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
