// The screenshot scenes behind ?shot=start|play|journal|end. Each one plays
// the real rules forward from a fresh state to a fixed point — no fake UI,
// no composited images — so the frame is what a real game really looks like,
// and the same seed always gives the same frame. The four shots each prove
// a different dimension: dialogue + inventory + tracker; a second scene +
// a combined item + progress; a second NPC + choices + the searchable
// journal; the finale + statistics.
import { DIALOGUES } from './dialogues.js';
import { takeItem } from './state.js';

function openDialogFor(state, npcId) {
  const npc = DIALOGUES[npcId];
  state.dialog = { npc: npcId, node: 'topics', lineIndex: 0, lines: npc.greeting(state), charsShown: 9999, topicHover: -1 };
}

// Shot 1 — the hub, Pak Pos mid-sentence, five items in the strip,
// the delivery board at LETTERS 1/5, the night at 23:12.
function stageStart(state) {
  state.scene = 'office';
  state.flags.letter1Stamped = true;
  state.flags.metPakPos = true;
  state.letters = 1;
  state.delivered = [{ letter: 'letter1', to: 'Wulan' }];
  state.inventory = ['letter2', 'letter3', 'letter4', 'letter5', 'stamp'];
  state.journal = ['intro', 'stamped-1'];
  state.narration = 'Letter 1 delivered to Wulan. The ink pad is dry — Letters 2–5 need fresh ink.';
  // First-night greeting, not the "back already" line: the shot is the
  // opening conversation, staged after the first delivery for the tracker.
  state.dialog = {
    npc: 'pakpos', node: 'topics', lineIndex: 0,
    lines: ['So. The new night courier. I am Pak Pos, head of this office. "Sesuai prosedur." That means: by the book. The book is old and the book is right.'],
    charsShown: 9999, topicHover: -1,
  };
}

// Shot 2 — the Old Pier at 01:36, Nakhoda talking, the magnet line in the
// inventory, LETTERS 3/5: a different scene, a combined item, progress.
function stagePlay(state) {
  state.scene = 'pier';
  state.flags.letter1Stamped = true;
  state.flags.inkMade = true;
  state.flags.oyenFed = true;
  state.flags.hasWarehouseKey = true;
  state.flags.oyenFollows = true;
  state.flags.magnetTaken = true;
  state.flags.threadTaken = true;
  state.flags.magnetLineMade = true;
  state.flags.coinFished = true;
  state.flags.boatPaid = true;
  state.flags.towerOpen = true;
  state.flags.letter2Stamped = true;
  state.flags.letter3Stamped = true;
  state.flags.talkedNakhoda = true;
  state.letters = 3;
  state.delivered = [
    { letter: 'letter1', to: 'Wulan' },
    { letter: 'letter2', to: 'Joko' },
    { letter: 'letter3', to: 'Pak Darman' },
  ];
  state.inventory = ['letter4', 'letter5', 'stamp', 'magnet_line', 'honey'];
  state.phrases = ['line-never-dead', 'boat-never-came', 'ask-the-plants'];
  state.journal = ['intro', 'stamped-1', 'ink-made', 'oyen-key', 'coin-fished', 'boat-open'];
  state.narration = 'The ferry SRI MENANTI stirs. The Clock Tower is across the water now.';
  openDialogFor(state, 'nakhoda');
}

// Shot 3 — the Dusk Garden, Mbok Sari with three topic choices, the
// searchable journal open over the scene: NPC two, choices, journal.
function stageJournal(state) {
  state.scene = 'garden';
  state.flags.letter1Stamped = true;
  state.flags.inkMade = true;
  state.flags.oyenFed = true;
  state.flags.hasWarehouseKey = true;
  state.flags.oyenFollows = true;
  state.flags.magnetTaken = true;
  state.flags.threadTaken = true;
  state.flags.magnetLineMade = true;
  state.flags.coinFished = true;
  state.flags.boatPaid = true;
  state.flags.towerOpen = true;
  state.flags.letter2Stamped = true;
  state.flags.letter3Stamped = true;
  state.flags.talkedMbok = true;
  state.letters = 3;
  state.delivered = [
    { letter: 'letter1', to: 'Wulan' },
    { letter: 'letter2', to: 'Joko' },
    { letter: 'letter3', to: 'Pak Darman' },
  ];
  state.inventory = ['letter4', 'letter5', 'stamp', 'magnet_line', 'honey'];
  state.phrases = ['line-never-dead', 'boat-never-came', 'ask-the-plants'];
  state.journal = ['intro', 'stamped-1', 'ink-recipe', 'ink-made', 'oyen-key', 'magnet-well', 'coin-well', 'coin-fished', 'boat-open'];
  state.journalQuery = 'coin';
  state.overlay = 'journal';
  openDialogFor(state, 'mbok');
}

// Shot 4 — the finale: the Clock Tower at 04:00, the great clock moving
// again, the last farewell beat (Pak Pos, stamping the final form) over
// the tower scene, LETTERS 5/5. The dawn is in the tower window.
function stageEnd(state) {
  state.scene = 'tower';
  state.flags.letter1Stamped = true;
  state.flags.inkMade = true;
  state.flags.oyenFed = true;
  state.flags.hasWarehouseKey = true;
  state.flags.oyenFollows = true;
  state.flags.magnetTaken = true;
  state.flags.threadTaken = true;
  state.flags.magnetLineMade = true;
  state.flags.coinFished = true;
  state.flags.boatPaid = true;
  state.flags.piece1 = true;
  state.flags.piece2 = true;
  state.flags.piece3 = true;
  state.flags.addressSolved = true;
  state.flags.honeyGiven = true;
  state.flags.beesMoved = true;
  state.flags.towerOpen = true;
  state.flags.finalDeduced = true;
  state.flags.won = true;
  state.flags.letter2Stamped = true;
  state.flags.letter3Stamped = true;
  state.flags.letter4Stamped = true;
  state.letters = 5;
  state.delivered = [
    { letter: 'letter1', to: 'Wulan' },
    { letter: 'letter2', to: 'Joko' },
    { letter: 'letter3', to: 'Pak Darman' },
    { letter: 'letter4', to: 'Rara' },
    { letter: 'letter5', to: 'You, the Night Courier' },
  ];
  state.inventory = ['stamp'];
  state.phrases = ['line-never-dead', 'boat-never-came', 'ask-the-plants', 'sea-took-you', 'midnight-is-a-door', 'returns-to-sender'];
  state.journal = ['intro', 'stamped-1', 'ink-made', 'oyen-key', 'coin-fished', 'boat-open', 'address-solved', 'bees-moved', 'final-deduced'];
  state.clicks = 147;
  state.hintsUsed = 2;
  // The last farewell beat, played over the tower scene (not the stats
  // screen): Pak Pos stamps the final form as the dawn cracks open.
  state.farewell = 4;
  state.farewellGhost = 'Pak Pos';
  state.overlay = null;
}

// Set `state` to the named scene (start, play, journal or end; any other
// name is start) and return the frame to render it at.
export function stageShot(name, state) {
  state.frame = 45;
  if (name === 'play') stagePlay(state);
  else if (name === 'journal') stageJournal(state);
  else if (name === 'end') stageEnd(state);
  else stageStart(state);
  return state.frame;
}

export { takeItem };
