// The puzzle engine: every click in the game comes here. Hotspots, items
// and combinations are resolved against the story state, never against
// hidden script. Each rule names its motive in a comment, and each wrong
// use answers in one of three tiers: a joke for the clearly wrong, a murmur
// for the near-miss, and silence never — every click answers something.
// Moon-logic audit (Kathy Rain 2 standard): every solution is guessable
// from a clue that appears in the world before it is needed.
import { takeItem, removeItem, hasItem, addJournal, addPhrase } from './state.js';

// --- combining two inventory items ---------------------------------------

const COMBINATIONS = [
  {
    a: 'soot', b: 'rainwater',
    result: 'ink',
    // P2: the ink pad is dry; soot + rainwater = fresh ink. The clue (the
    // empty ink bottle and the grey smear on the desk) is in the office
    // before the player ever needs ink.
    text: 'You stir the soot into the rainwater. It turns black as a storm cloud — ink, fresh and honest. The ink pad drinks it gladly.',
    flag: 'inkMade',
  },
  {
    a: 'magnet', b: 'thread',
    result: 'magnet_line',
    // P4: a long arm for the well. Mbok teaches the recipe before the coin
    // is ever needed ("a magnet and a thread make a long arm").
    text: 'You tie the magnet to the thread and test the knot. A fishing line for things that sank. It hums a little, the way useful things do.',
    flag: 'magnetLineMade',
  },
];

export function combineItems(state, a, b) {
  for (const rule of COMBINATIONS) {
    if ((a === rule.a && b === rule.b) || (a === rule.b && b === rule.a)) {
      if (state.flags[rule.flag]) return { text: 'You already made that. It is still in your inventory, doing its job.' };
      removeItem(state, rule.a);
      removeItem(state, rule.b);
      takeItem(state, rule.result);
      state.flags[rule.flag] = true;
      if (rule.flag === 'inkMade') addJournal(state, 'ink-made');
      return { text: rule.text };
    }
  }
  // Stamping a letter by hand: stamp + letter works anywhere, not only at
  // the desk — the desk only teaches it first (partnership rule: the game
  // never adds a verb it has not taught).
  if ((a === 'stamp' && b.startsWith('letter')) || (b === 'stamp' && a.startsWith('letter'))) {
    return stampLetter(state, a.startsWith('letter') ? a : b);
  }
  return { text: nearMissLine(state, a, b) };
}

function nearMissLine(state, a, b) {
  const lines = [
    'Those two do not belong together. The stamp, watching from your pocket, says nothing. It has seen worse ideas.',
    'You try to combine them. They refuse, politely, like two ghosts at the wrong party.',
    'Nothing happens — except Oyen, somewhere, meowing with quiet judgement.',
    'That combination is a dead end, and the office keeps a file of dead ends. This one just got filed.',
  ];
  return lines[state.clicks % lines.length];
}

// --- stamping -------------------------------------------------------------

export function stampLetter(state, letterId) {
  const n = letterId.replace('letter', '');
  if (state.flags['letter' + n + 'Stamped']) return { text: 'That letter is already stamped. The post office does not stamp twice. "Sesuai prosedur."', stamp: true };
  if (n !== '1' && !state.flags.inkMade) {
    return { text: 'The stamp comes down dry — the ink pad is empty. You need fresh ink first: soot and rainwater, mixed. Pak Pos would say the same, with more sighing.' };
  }
  state.flags['letter' + n + 'Stamped'] = true;
  if (n === '1') {
    state.flags.letter1Stamped = true;
    addJournal(state, 'stamped-1');
    return { text: 'THUNK. The stamp lands, loud and final: POST OFFICE OF THE DEAD. Letter 1 is ready. Wulan waits on Fog Street, in the telephone box.', stamp: true };
  }
  return { text: `THUNK. Letter ${n} is stamped and ready to travel.`, stamp: true };
}

// --- using an item on a hotspot -------------------------------------------

export function useItemOn(state, itemId, sceneId, hotspotId) {
  // Stamping at the desk.
  if (hotspotId === 'stampdesk' && itemId.startsWith('letter')) return stampLetter(state, itemId);
  if (hotspotId === 'inkpad' && itemId === 'soot') {
    return { text: 'You tip soot onto the pad. Dry soot on a dry pad is still dry. It needs rainwater to become ink — the barrel outside is full.' };
  }
  if (hotspotId === 'inkpad' && itemId === 'rainwater') {
    return { text: 'You pour rainwater on the pad. It goes grey and sad. Water alone is not ink — it needs the soot to turn black. Soot, then water. That is the recipe.' };
  }
  // P3: the fish for Oyen.
  if (hotspotId === 'oyen' && itemId === 'fish') {
    state.flags.oyenFed = true;
    state.flags.hasWarehouseKey = true;
    state.flags.oyenFollows = true;
    removeItem(state, 'fish');
    takeItem(state, 'warehouse_key');
    addJournal(state, 'oyen-key');
    return { text: 'Oyen takes the fish in one neat bite, purrs like a small engine, and drops the warehouse key at your feet. "Meong," he says. It means: we are partners now.' };
  }
  // P4: the key opens the warehouse; the thread is inside.
  if (hotspotId === 'warehouse' && itemId === 'warehouse_key') {
    if (state.flags.threadTaken) return { text: 'The warehouse stands open. Inside: everything the office ever lost, neatly labelled, none of it yours.' };
    state.flags.threadTaken = true;
    takeItem(state, 'thread');
    return { text: 'The key turns. Inside the warehouse: thread, twine, spare stamps, and a spool of strong sail thread. You take the thread. The warehouse approves — it was waiting to be useful.' };
  }
  // P4: the magnet line fishes the coin from the well.
  if (hotspotId === 'well' && itemId === 'magnet_line') {
    if (state.flags.coinFished) return { text: 'The well is empty of coins now. It keeps only its echo, and its echo is satisfied.' };
    state.flags.coinFished = true;
    takeItem(state, 'coin');
    addJournal(state, 'coin-fished');
    return { text: 'Down goes the magnet, click, and up comes a tarnished coin — one fare, fished from a hundred years of dark. The well approves. Wells like being useful too.' };
  }
  // P6: honey for the bees.
  if (hotspotId === 'beehive' && itemId === 'honey') {
    if (state.flags.beesMoved) return { text: 'The bees are already feasting, fat and happy, and the path stands open.' };
    state.flags.beesMoved = true;
    state.flags.towerOpen = true;
    removeItem(state, 'honey');
    addJournal(state, 'bees-moved');
    return { text: 'You set the honey by the hive. The hum changes key — from warning to welcome — and the bees drift aside like a curtain. The path to the Clock Tower stands open.' };
  }
  // The coin pays the ferryman.
  if (hotspotId === 'nakhoda' && itemId === 'coin') {
    if (state.flags.boatPaid) return { text: 'Nakhoda waves the coin away. "Paid," he says. "The river keeps its accounts. Yours is settled."' };
    state.flags.boatPaid = true;
    state.flags.towerOpen = true;
    removeItem(state, 'coin');
    addJournal(state, 'boat-open');
    return { text: 'One coin, tarnished and honest. Nakhoda bites it, nods, and the ferry boat SRI MENANTI stirs for the first time in a hundred years. The Clock Tower is across the water now.' };
  }
  // A letter handed to the wrong ghost.
  if (itemId.startsWith('letter')) {
    const recipient = { wulan: 'letter1', joko: 'letter2', darman: 'letter3', rara: 'letter4' }[hotspotId];
    if (recipient && recipient !== itemId) {
      return { text: 'They look at the letter, then at you, gently. "That one is not for me," they say. "A letter knows its reader. This one is still looking."' };
    }
    if (hotspotId === 'lastbox' && itemId === 'letter5') {
      if (state.flags.finalDeduced) return { text: 'You know who it is for now. Put Letter 5 in the box.', final: true };
      return { text: 'The last mailbox waits. But the letter has no name on it. Who is it for? The ghosts told you, each in their own way — open the deduction board and choose.', openDeduct: 'final' };
    }
    if (hotspotId === 'lastbox') return { text: 'That letter already has its reader, out in the world. The last mailbox is only for the letter with no name.' };
    return { text: 'You hold the letter out. Nothing takes it. Letters are particular: they only go to the reader whose name they carry.' };
  }
  // Generic wrong use: tiered by how close the idea was.
  if (itemId === 'magnet' && hotspotId === 'well') {
    return { text: 'You dangle the magnet over the well. It tugs — but the coin is too deep, and your arm is too short. A magnet needs a thread to become a long arm. (Oyen, somewhere, meows: "Meong." It means: almost.)' };
  }
  if (itemId === 'thread' && hotspotId === 'well') {
    return { text: 'You lower the thread into the well. It comes back wet and empty. Thread alone catches nothing. It needs a magnet at the end.' };
  }
  if (itemId === 'stamp') {
    return { text: 'You stamp it. THUNK. It is now officially stamped, which solves nothing, but the sound is very satisfying.' };
  }
  if (itemId === 'coin') {
    return { text: 'You offer the coin. It is refused — not out of pride, but because a coin only spends in one place here: the ferryman\'s hand.' };
  }
  return { text: 'That does not work here. The night is patient with wrong ideas, but it does not reward them.' };
}

// --- clicking a hotspot with empty hands -----------------------------------

export function clickHotspot(state, sceneId, hotspotId) {
  // Taking a free item.
  if (hotspotId === 'soottin' && !hasItem(state, 'soot')) {
    takeItem(state, 'soot');
    return { text: 'You take the tin of soot. Black as a chimney sweep\'s handshake. Mix it with rainwater and the ink pad will drink again.' };
  }
  if (hotspotId === 'rainbarrel' && !hasItem(state, 'rainwater')) {
    takeItem(state, 'rainwater');
    return { text: 'You scoop a bucket of rainwater from the barrel. Cold, clear, and exactly what ink is made of.' };
  }
  if (hotspotId === 'fishbucket' && !state.flags.oyenFed) {
    takeItem(state, 'fish');
    return { text: 'You take a silver fish from the bucket. It flops once, in a ghostly sort of way, and settles. A cat on Fog Street will want this.' };
  }
  if (hotspotId === 'toolbox' && !state.flags.magnetTaken) {
    state.flags.magnetTaken = true;
    takeItem(state, 'magnet');
    addJournal(state, 'magnet-well');
    return { text: 'You lift the horseshoe magnet from Mbok\'s toolbox. "Take what you need, Nak," she said. It tugs at your stamp as you pocket it.' };
  }
  // The three torn pieces of Letter 4's address (P5).
  if (hotspotId === 'phonebox' && !state.flags.piece1) {
    state.flags.piece1 = true;
    takeItem(state, 'piece1');
    return { text: 'Tucked behind the receiver: a torn scrap of paper. "...RARA..." in careful handwriting. One piece of an address, in three pieces.' };
  }
  if (hotspotId === 'tideboard' && !state.flags.piece2) {
    state.flags.piece2 = true;
    takeItem(state, 'piece2');
    return { text: 'Behind the tide board, fluttering: a second scrap. "...CLOCK TOWER GATE..." The address is coming together, one tear at a time.' };
  }
  if (hotspotId === 'mango' && !state.flags.piece3) {
    state.flags.piece3 = true;
    takeItem(state, 'piece3');
    return { text: 'Under the mango roots, half-buried in leaves: the third scrap. "...AT MIDNIGHT..." Three pieces. One address. Open the deduction board to rebuild it.' };
  }
  if (hotspotId === 'warehouse' && !state.flags.threadTaken) {
    return { text: 'Locked. The padlock is old but honest. The key is under a cat — and the cat is waiting for a fish, down at the Old Pier.' };
  }
  if (hotspotId === 'beehive' && !state.flags.beesMoved) {
    return { text: 'The bees hum a warning. The path behind them leads to the Clock Tower, and they guard it completely. Mbok Sari said: bees like honey, not smoke.' };
  }
  if (hotspotId === 'boat' && !state.flags.boatPaid) {
    return { text: 'The ferry SRI MENANTI rocks away from you, politely but firmly. No coin, no crossing. Nakhoda will take one coin — fished, he says, from the garden well.' };
  }
  if (hotspotId === 'well' && !state.flags.coinFished) {
    return { text: 'Down in the dark, something round and gold glints. A coin, a hundred years down. Your arm cannot reach it. A magnet on a thread could.' };
  }
  if (hotspotId === 'lastbox' && !state.flags.finalDeduced) {
    return { text: 'The last mailbox. Brass, patient, empty for a hundred years. Above it: "FOR THE ONE WHO CARRIES." The letter in your pocket has no name. Who carries it to whom?', openDeduct: 'final' };
  }
  if (hotspotId === 'lastbox' && state.flags.finalDeduced && hasItem(state, 'letter5')) {
    return { text: 'You know who it is for now. Put Letter 5 in the box.', final: true };
  }
  if (hotspotId === 'bigclock' && state.flags.finalDeduced) {
    return { text: 'The great clock shivers. One hand moves — a millimetre, a century late. It is waiting for the letter.' };
  }
  return null; // fall through to the hotspot's look text
}

// --- the deduction boards (P5 address, P7 final recipient) ------------------

export const DEDUCT_ADDRESS = {
  slots: [
    { id: 'name', label: 'NAME', options: ['RARA', 'WULAN', 'JOKO'] },
    { id: 'place', label: 'PLACE', options: ['CLOCK TOWER GATE', 'FOG STREET', 'OLD PIER'] },
    { id: 'time', label: 'TIME', options: ['AT MIDNIGHT', 'AT DAWN', 'AT NOON'] },
  ],
  answer: { name: 'RARA', place: 'CLOCK TOWER GATE', time: 'AT MIDNIGHT' },
};

// The finale: choose the phrase that names the last letter's reader.
// Phrases are collected from the ghosts' dialogue (dialogue as inventory).
export const DEDUCT_FINAL = [
  { id: 'line-never-dead', text: '"The line is never dead." — Wulan' },
  { id: 'boat-never-came', text: '"The boat that never came still charges a fare." — Nakhoda' },
  { id: 'ask-the-plants', text: '"If you want something, ask the plants first." — Mbok Sari' },
  { id: 'sea-took-you', text: '"The sea took you, but the mail never did." — Joko' },
  { id: 'midnight-is-a-door', text: '"Midnight is a door." — Rara' },
  { id: 'returns-to-sender', text: '"Undelivered mail always returns to its sender." — Pak Pos' },
];

export function checkAddress(state) {
  const d = state.deduct.address;
  const a = DEDUCT_ADDRESS.answer;
  let wrong = 0;
  if (d.name !== a.name) wrong += 1;
  if (d.place !== a.place) wrong += 1;
  if (d.time !== a.time) wrong += 1;
  if (wrong === 0) {
    state.flags.addressSolved = true;
    removeItem(state, 'piece1');
    removeItem(state, 'piece2');
    removeItem(state, 'piece3');
    takeItem(state, 'address_full');
    addJournal(state, 'address-solved');
    return { ok: true, text: 'RARA — CLOCK TOWER GATE — AT MIDNIGHT. The three torn pieces click together like a door unlocking. Letter 4 finally knows where it is going.' };
  }
  return { ok: false, wrong, text: `The board rattles. ${wrong} of the three words ${wrong === 1 ? 'is' : 'are'} wrong — the board will not say which. The torn pieces in your pocket know the truth. Read them again.` };
}

export function checkFinal(state, phraseId) {
  if (phraseId === 'returns-to-sender') {
    state.flags.finalDeduced = true;
    addJournal(state, 'final-deduced');
    return { ok: true, text: '"Undelivered mail always returns to its sender." The last letter has no name — because it was never addressed to a ghost. It is addressed to the one who carries it. To you.' };
  }
  const wrong = {
    'line-never-dead': 'Wulan\'s line is never dead — but the last letter is not a phone call. The board shakes its head.',
    'boat-never-came': 'The boat that never came is Nakhoda\'s story, not yours. The board shakes its head.',
    'ask-the-plants': 'The plants are wise, but they did not write this letter. The board shakes its head.',
    'sea-took-you': 'The sea took Joko, not you. The board shakes its head.',
    'midnight-is-a-door': 'Midnight is a door — but a door to where? Not this one. The board shakes its head.',
  };
  return { ok: false, text: wrong[phraseId] || 'That phrase does not fit. The ghosts each told you something true — but only one of them names the reader of the last letter.' };
}

// --- finishing the game ------------------------------------------------------

export const FAREWELLS = [
  { ghost: 'Wulan', line: 'Wulan waves from the telephone box as the line goes quiet for the last time. "Operator, signing off," she says, and the fog lifts a little.' },
  { ghost: 'Joko', line: 'Joko stands up from the pier, dry for the first time in a hundred years. "The water is warm tonight," he says, and steps onto it like a road.' },
  { ghost: 'Pak Darman', line: 'Darman picks one last rose and presses it into the soil. "Tell Mbok the roses are beautiful," he says. "Tell her I am only in the next bed over."' },
  { ghost: 'Rara', line: 'Rara winds her pocket watch forward, once, and it ticks — forwards, at last. "Midnight is a door," she says, "and I am going through it."' },
  { ghost: 'Pak Pos', line: 'Pak Pos stamps the last form, slowly, and sets the stamp down. "Sesuai prosedur," he says, and smiles for the first time in forty years. "All letters delivered."' },
];

export function deliverFinalLetter(state) {
  if (!state.flags.finalDeduced || !hasItem(state, 'letter5')) return null;
  removeItem(state, 'letter5');
  state.letters += 1;
  state.delivered.push({ letter: 'letter5', to: 'You, the Night Courier' });
  state.farewell = 0;
  state.farewellGhost = FAREWELLS[0].ghost;
  return { text: 'The letter slides into the last mailbox — and the great clock, four faces at once, begins to move. Dawn cracks open at the edge of the tower window.' };
}
