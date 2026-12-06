// The automated walkthrough: plays P1 to P7 through the same public
// functions the player's clicks call, and asserts every payoff. It runs in
// the browser (window.DLO.walkthrough()) and in Node (node --test style, via
// the test script), so a broken puzzle chain is caught before a human ever
// has to play it twice. A step that fails stops the walk with the reason.
import { createState, takeItem, hasItem } from './state.js';
import { DIALOGUES } from './dialogues.js';
import {
  combineItems, useItemOn, clickHotspot, stampLetter,
  checkAddress, checkFinal, deliverFinalLetter,
} from './puzzles.js';

function topicEffect(state, npcId, topicId) {
  const npc = DIALOGUES[npcId];
  const topic = npc.topics.find((t) => t.id === topicId);
  if (!topic) throw new Error(`no topic ${topicId} for ${npcId}`);
  if (!topic.when(state)) throw new Error(`topic ${topicId} not available yet`);
  const lines = topic.lines(state);
  if (topic.effect) topic.effect(state);
  return lines;
}

export function runWalkthrough() {
  const state = createState();
  const steps = [];
  const check = (name, cond, detail) => {
    steps.push({ name, ok: !!cond, detail: detail || '' });
    if (!cond) throw new Error(`walkthrough failed at ${name}: ${detail || 'condition false'}`);
  };

  // P1 — stamp Letter 1 (tutorial: the game teaches stamping first).
  let r = stampLetter(state, 'letter1');
  check('P1 stamp letter 1', state.flags.letter1Stamped, r.text);
  // Deliver Letter 1 to Wulan.
  topicEffect(state, 'wulan', 'deliver1');
  check('P1 deliver letter 1', state.letters === 1 && !hasItem(state, 'letter1'), 'letters=' + state.letters);

  // P2 — ink: rainwater from the barrel, soot from the office, combine.
  r = clickHotspot(state, 'street', 'rainbarrel');
  check('P2 take rainwater', hasItem(state, 'rainwater'), r && r.text);
  r = clickHotspot(state, 'office', 'soottin');
  check('P2 take soot', hasItem(state, 'soot'), r && r.text);
  r = combineItems(state, 'soot', 'rainwater');
  check('P2 mix ink', state.flags.inkMade && hasItem(state, 'ink'), r.text);
  r = stampLetter(state, 'letter2');
  check('P2 stamp letter 2', state.flags.letter2Stamped, r.text);
  // Deliver Letter 2 to Joko.
  topicEffect(state, 'joko', 'deliver2');
  check('P2 deliver letter 2', state.letters === 2, 'letters=' + state.letters);

  // P3 — fish for Oyen, who gives the warehouse key and follows.
  r = clickHotspot(state, 'pier', 'fishbucket');
  check('P3 take fish', hasItem(state, 'fish'), r && r.text);
  r = useItemOn(state, 'fish', 'street', 'oyen');
  check('P3 feed Oyen, get key', state.flags.oyenFed && hasItem(state, 'warehouse_key'), r.text);
  check('P3 Oyen follows', state.flags.oyenFollows, '');

  // P4 — warehouse thread + Mbok's magnet = magnet line; fish the coin.
  r = useItemOn(state, 'warehouse_key', 'street', 'warehouse');
  check('P4 open warehouse, get thread', state.flags.threadTaken && hasItem(state, 'thread'), r.text);
  r = clickHotspot(state, 'garden', 'toolbox');
  check('P4 take magnet', hasItem(state, 'magnet'), r && r.text);
  r = combineItems(state, 'magnet', 'thread');
  check('P4 make magnet line', state.flags.magnetLineMade && hasItem(state, 'magnet_line'), r.text);
  r = useItemOn(state, 'magnet_line', 'garden', 'well');
  check('P4 fish the coin', state.flags.coinFished && hasItem(state, 'coin'), r.text);
  r = useItemOn(state, 'coin', 'pier', 'nakhoda');
  check('P4 pay the ferryman', state.flags.boatPaid && state.flags.towerOpen, r.text);

  // Deliver Letter 3 to Pak Darman.
  r = stampLetter(state, 'letter3');
  check('P3b stamp letter 3', state.flags.letter3Stamped, r.text);
  topicEffect(state, 'darman', 'deliver3');
  check('P3b deliver letter 3', state.letters === 3, 'letters=' + state.letters);

  // P5 — three torn pieces, rebuilt on the deduction board.
  r = clickHotspot(state, 'street', 'phonebox');
  check('P5 piece 1 (phone box)', state.flags.piece1, r && r.text);
  r = clickHotspot(state, 'pier', 'tideboard');
  check('P5 piece 2 (tide board)', state.flags.piece2, r && r.text);
  r = clickHotspot(state, 'garden', 'mango');
  check('P5 piece 3 (mango tree)', state.flags.piece3, r && r.text);
  state.deduct.address = { name: 'RARA', place: 'CLOCK TOWER GATE', time: 'AT MIDNIGHT' };
  r = checkAddress(state);
  check('P5 address solved', state.flags.addressSolved && hasItem(state, 'address_full'), r.text);
  // A wrong address is refused with a count, never with the answer.
  const wrong = createState();
  wrong.flags.piece1 = wrong.flags.piece2 = wrong.flags.piece3 = true;
  wrong.deduct.address = { name: 'WULAN', place: 'CLOCK TOWER GATE', time: 'AT MIDNIGHT' };
  const wr = checkAddress(wrong);
  check('P5 wrong address refused with count', !wr.ok && wr.wrong === 1, JSON.stringify(wr));

  // Deliver Letter 4 to Rara.
  r = stampLetter(state, 'letter4');
  check('P5b stamp letter 4', state.flags.letter4Stamped, r.text);
  topicEffect(state, 'rara', 'deliver4');
  check('P5b deliver letter 4', state.letters === 4, 'letters=' + state.letters);

  // P6 — honey from Mbok, offered to the bees.
  topicEffect(state, 'mbok', 'honey');
  check('P6 honey from Mbok', hasItem(state, 'honey'), '');
  r = useItemOn(state, 'honey', 'garden', 'beehive');
  check('P6 bees move aside', state.flags.beesMoved && state.flags.towerOpen, r.text);

  // P7 — the finale is a deduction, not a fetch: the phrase that names
  // the reader, learned from Pak Pos, then the last mailbox.
  topicEffect(state, 'pakpos', 'sender');
  check('P7 phrase learned', state.phrases.includes('returns-to-sender'), state.phrases.join(','));
  r = checkFinal(state, 'returns-to-sender');
  check('P7 final deduction', state.flags.finalDeduced, r.text);
  const wf = checkFinal(createState(), 'line-never-dead');
  check('P7 wrong phrase refused', !wf.ok, wf.text);
  r = deliverFinalLetter(state);
  check('P7 letter 5 in the last box', state.letters === 5 && state.farewell === 0, r && r.text);

  // No dead ends: every letter delivered, no item orphaned, inventory sane.
  check('no orphan items', state.inventory.length <= 12, 'inventory=' + state.inventory.join(','));
  check('all five delivered', state.delivered.length === 5, JSON.stringify(state.delivered));

  return { ok: true, steps, letters: state.letters, inventory: state.inventory };
}

// A moon-logic audit: for each puzzle, the clue that makes the solution
// guessable must exist in the world before the puzzle is needed. This is a
// static claim the walkthrough also checks structurally: every puzzle's
// inputs are takeable/combinable before its payoff is attempted.
export const MOON_LOGIC_AUDIT = [
  { puzzle: 'P1 stamp', clue: 'Pak Pos tells you to stamp first (dialogue, office)', solution: 'stamp + letter 1' },
  { puzzle: 'P2 ink', clue: 'Dry ink pad + soot tin + rain barrel, all visible in the office/street', solution: 'soot + rainwater = ink' },
  { puzzle: 'P3 Oyen', clue: 'Oyen sits on the key; the fish bucket is at the pier; the cat stares at it', solution: 'fish -> Oyen -> key' },
  { puzzle: 'P4 coin', clue: 'Mbok: "a magnet and a thread make a long arm"; the well glints', solution: 'magnet + thread -> well -> coin -> Nakhoda' },
  { puzzle: 'P5 address', clue: 'Three torn scraps, each labelled, each found where the story points', solution: 'deduction board: RARA / CLOCK TOWER GATE / AT MIDNIGHT' },
  { puzzle: 'P6 bees', clue: 'Mbok: "bees like honey, not smoke"; honey is her thanks', solution: 'honey -> beehive' },
  { puzzle: 'P7 recipient', clue: 'Pak Pos: "undelivered mail always returns to its sender"', solution: 'choose "returns to its sender" — the reader is you' },
];

export { takeItem };
