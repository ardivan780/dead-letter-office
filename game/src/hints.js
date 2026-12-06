// The journal and the hint book. The journal is a searchable notebook: every
// clue the player finds is written down with the scene it came from, and
// clicking an entry offers to travel straight there (the answer to the
// backtracking complaint). The hint book is three tiers, always asked for,
// never volunteered: observation, direction, solution.
export const JOURNAL = {
  intro: {
    title: 'Your first night',
    scene: 'office',
    text: 'Night courier, Dead Letter Office. Five letters, five ghosts, one night. Deliver them all before dawn, or they go back in the box for another hundred years.',
  },
  'stamped-1': {
    title: 'Letter 1 is stamped',
    scene: 'office',
    text: 'THUNK. Letter 1 is ready. Wulan, the switchboard ghost, waits in the telephone box on Fog Street.',
  },
  'ink-recipe': {
    title: 'How to make ink',
    scene: 'office',
    text: 'Soot from a chimney tin + rainwater from the barrel = fresh ink. The ink pad drinks it gladly. Letters 2–5 need ink before they can be stamped.',
  },
  'ink-made': {
    title: 'Fresh ink, mixed',
    scene: 'office',
    text: 'The ink is black as a storm cloud. The stamp works again. Stamp Letters 2–5 at the sorting desk.',
  },
  'oyen-key': {
    title: 'Oyen and the warehouse key',
    scene: 'street',
    text: 'A fish buys a cat\'s trust. Oyen gave up the warehouse key and now follows you. The warehouse on Fog Street holds thread — and thread is half of a long arm.',
  },
  'magnet-well': {
    title: 'The magnet and the well',
    scene: 'garden',
    text: 'Mbok\'s magnet + a spool of thread = a fishing line for things that sank. The old well in the Dusk Garden keeps a coin at the bottom.',
  },
  'coin-well': {
    title: 'The ferryman\'s fare',
    scene: 'pier',
    text: 'Nakhoda charges one coin for the boat. A coin sank in the garden well a hundred years ago. Fish it out with a magnet on a thread.',
  },
  'coin-fished': {
    title: 'One coin, fished',
    scene: 'garden',
    text: 'The coin is up, tarnished and honest. Pay Nakhoda at the Old Pier and the ferry will cross to the Clock Tower.',
  },
  'boat-open': {
    title: 'The ferry moves',
    scene: 'pier',
    text: 'The boat SRI MENANTI sails again. The Clock Tower is across the water — or, if the bees move, down the garden path.',
  },
  'address-solved': {
    title: 'Letter 4 knows where it goes',
    scene: 'garden',
    text: 'RARA — CLOCK TOWER GATE — AT MIDNIGHT. The torn pieces are one address now. Rara waits at the tower gate.',
  },
  'bees-moved': {
    title: 'The bees step aside',
    scene: 'garden',
    text: 'Honey, not smoke. The bees are feasting and the tower path stands open.',
  },
  'final-deduced': {
    title: 'Who is Letter 5 for?',
    scene: 'tower',
    text: '"Undelivered mail always returns to its sender." The last letter has no name — it is addressed to the one who carries it. To you. Put it in the last mailbox.',
  },
};

export const GLOSSARY = [
  ['Pigeonhole', 'A small open box where a post office sorts mail — one box per letter, per name.'],
  ['Dead letter', 'A letter that could not be delivered. This office delivers them anyway.'],
  ['Sesuai prosedur', 'Pak Pos\'s catchphrase. Indonesian for "by the book" — the book is old and the book is right.'],
  ['SRI MENANTI', 'The ferry boat\'s name. Indonesian for "She Who Waits".'],
  ['Mbok', 'Javanese for "mother" — a warm, respectful word for an older woman.'],
  ['Nakhoda', 'Indonesian for "captain" or "ferryman".'],
  ['Oyen', 'The ghost cat. "Oyen" is a common pet name for an orange cat in Indonesia.'],
];

// Hint tiers, keyed to the current objective. Tier 1 observes, tier 2
// directs, tier 3 solves. The book never opens itself.
export function hintFor(state, tier) {
  const f = state.flags;
  const tiers = [
    [
      'Look at the sorting desk. The stamp is the loudest thing in the room, and it wants to be used.',
      'Look at the delivery board. Five names, one blank line — and the ink pad, grey and dry.',
      'The cat on Fog Street is sitting on something. Cats sit on what matters. What do cats want?',
      'The warehouse keeps thread. The garden keeps a magnet. A long arm is made of two short things.',
      'The tide board says the boat leaves when the water says so. The water says so for one coin.',
      'Three torn scraps, three places: a telephone box, a notice board, a mango tree. Paper travels.',
      'The bees hum a warning. Mbok Sari knows what bees like. Ask her — she likes being asked.',
      'The last letter has no name. The ghosts each told you something true. One of them names the reader.',
    ],
    [
      'Use the stamp on Letter 1. Then carry it to Wulan, in the telephone box on Fog Street.',
      'Mix soot and rainwater to make ink. Soot: ask around the office. Rainwater: the barrel outside, under the gutter.',
      'Take a fish from the bucket at the Old Pier. Give it to Oyen. The key is under the cat.',
      'Combine the magnet and the thread in your inventory. Then use the magnet line on the old well.',
      'Pay Nakhoda the coin at the Old Pier. The ferry crosses to the Clock Tower.',
      'Collect all three address pieces, then open the deduction board (the compass button) and rebuild the address.',
      'Ask Mbok Sari for honey after Letter 3 is delivered, then offer the honey to the beehive.',
      'Read the delivery board again: "Undelivered mail always returns to its sender." Choose that phrase on the deduction board.',
    ],
    [
      'Click the stamp, then click Letter 1. Then travel to Fog Street and talk to Wulan.',
      'Take soot (ask Pak Pos) — no: take rainwater from the barrel, find soot in the office, combine them in the inventory to make ink.',
      'Fog Street warehouse door: use the warehouse key from Oyen. Take the thread inside.',
      'Inventory: click the magnet, then click the thread. Garden well: use the magnet line on the well.',
      'Click the coin, then click Nakhoda.',
      'Deduction board: NAME RARA, PLACE CLOCK TOWER GATE, TIME AT MIDNIGHT.',
      'Talk to Mbok Sari (topic: Thank you) to get honey. Use the honey on the beehive.',
      'Deduction board, final: choose "Undelivered mail always returns to its sender." Then put Letter 5 in the last mailbox.',
    ],
  ];
  const step = hintStep(state);
  return tiers[tier - 1][step];
}

// Which puzzle the player is on, 0..7, for hint selection.
export function hintStep(state) {
  const f = state.flags;
  if (!f.letter1Stamped) return 0;
  if (!f.inkMade) return 1;
  if (!f.oyenFed) return 2;
  if (!f.magnetLineMade) return 3;
  if (!f.boatPaid) return 4;
  if (!f.addressSolved) return 5;
  if (!f.beesMoved) return 6;
  return 7;
}

export function searchJournal(state, query) {
  const q = query.trim().toLowerCase();
  return state.journal
    .map((id) => ({ id, ...JOURNAL[id] }))
    .filter((e) => !q || e.title.toLowerCase().includes(q) || e.text.toLowerCase().includes(q) || e.scene.includes(q));
}
