// Game state: every fact about a run lives here, in one plain object, so a
// save is one JSON string and the walkthrough can drive the game by calling
// the same functions the player uses. World state only ever grows: nothing
// the player needs can be lost permanently, and no NPC ever leaves.
import { NIGHT_START_MINUTES, MINUTES_PER_LETTER, TOTAL_LETTERS, BEST_KEY } from './config.js';

export function createState() {
  return {
    scene: 'office',
    // Flags: one boolean (or small string) per story fact, all named here.
    flags: {
      metPakPos: false,
      letter1Stamped: false,
      letter2Stamped: false,
      letter3Stamped: false,
      letter4Stamped: false,
      letter5Stamped: false,
      inkMade: false,
      oyenFed: false,
      hasWarehouseKey: false,
      magnetTaken: false,
      threadTaken: false,
      magnetLineMade: false,
      coinFished: false,
      boatPaid: false,
      piece1: false,
      piece2: false,
      piece3: false,
      addressSolved: false,
      honeyGiven: false,
      beesMoved: false,
      towerOpen: false,
      finalDeduced: false,
      won: false,
      oyenFollows: false,
      talkedNakhoda: false,
      talkedMbok: false,
      talkedWulan: false,
      talkedJoko: false,
      talkedDarman: false,
      talkedRara: false,
    },
    // Inventory: item ids in the order the player picked them up.
    inventory: ['letter1', 'letter2', 'letter3', 'letter4', 'letter5', 'stamp'],
    selected: null,
    letters: 0,
    // Delivered letters, in order, for the farewell beats and the win screen.
    delivered: [],
    clicks: 0,
    hintsUsed: 0,
    // Journal entries the player has found (ids into JOURNAL in hints.js).
    journal: ['intro'],
    // Phrases learned from ghosts (dialogue as inventory).
    phrases: [],
    // Dialogue UI state: { npc, node } or null.
    dialog: null,
    // Overlay panels: null | 'journal' | 'hints' | 'map' | 'settings' | 'deduct' | 'win' | 'help'
    overlay: null,
    // Deduction board state: { words: {slot: wordId} }.
    deduct: { address: { street: null, number: null, name: null }, final: { phrase: null } },
    // Typewriter: how many characters of the current narration line are shown.
    // Settings (accessibility): font size S/M/L, text speed, hotspot contrast, sound.
    settings: { font: 'M', textSpeed: 'normal', contrast: true, sound: true },
    // Transient narration line shown above the inventory bar.
    narration: '',
    narrationUntil: 0,
    // Frame counter: every animation reads this, never the wall clock.
    frame: 0,
    // Farewell beat index during the finale (0..5), -1 when not in the finale.
    farewell: -1,
    // The ghost currently visible as a "farewell" apparition in the tower.
    farewellGhost: null,
  };
}

// The night clock, in minutes since midnight, from letters delivered.
export function clockMinutes(state) {
  return NIGHT_START_MINUTES + state.letters * MINUTES_PER_LETTER;
}

export function clockText(state) {
  const total = clockMinutes(state) % (24 * 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

// The one line the HUD always shows: what to do right now.
export function currentObjective(state) {
  const f = state.flags;
  if (state.flags.won) return 'Dawn has come. Every letter found its ghost.';
  if (!f.letter1Stamped) return 'WHAT NOW? Stamp Letter 1 at the post office, then find Wulan on Fog Street.';
  if (state.letters === 0) return 'WHAT NOW? Deliver Letter 1 to Wulan, the switchboard ghost on Fog Street.';
  if (!f.inkMade) return 'WHAT NOW? The ink pad is dry. Find soot and rainwater to make fresh ink.';
  if (state.letters === 1) return 'WHAT NOW? Stamp Letter 2 and deliver it to Joko at the Old Pier.';
  if (!f.oyenFed) return 'WHAT NOW? The cat guards the warehouse key. Find fish at the Old Pier.';
  if (state.letters === 2) return 'WHAT NOW? Deliver Letter 3 to Pak Darman in the Dusk Garden.';
  if (!f.magnetLineMade) return 'WHAT NOW? Fish the lost coin from the garden well — a magnet and thread would help.';
  if (!f.boatPaid) return 'WHAT NOW? Pay Nakhoda one coin for the boat.';
  if (!f.addressSolved) return 'WHAT NOW? Letter 4 is torn in three. Find the pieces and rebuild the address.';
  if (state.letters === 3) return 'WHAT NOW? Deliver Letter 4 to Rara at the Clock Tower gate.';
  if (!f.beesMoved) return 'WHAT NOW? The bees block the tower path. Mbok Sari thanked you with honey — offer it to them.';
  if (state.letters === 4) return 'WHAT NOW? Carry Letter 5 into the Clock Tower. Who is it for?';
  if (!f.finalDeduced) return 'WHAT NOW? The last letter has no name. Deduce its recipient from what the ghosts told you.';
  return 'WHAT NOW? Put Letter 5 in the last box and watch the dawn.';
}

// Letters that still need stamping before they can be delivered.
export function letterNeedsStamp(state, letterId) {
  if (letterId === 'letter1') return !state.flags.letter1Stamped;
  if (letterId === 'letter2') return !state.flags.inkMade || !state.flags['letter2Stamped'];
  return !state.flags.inkMade || !state.flags[letterId + 'Stamped'];
}

export function takeItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selected === id) state.selected = null;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addJournal(state, id) {
  if (!state.journal.includes(id)) state.journal.push(id);
}

export function addPhrase(state, id) {
  if (!state.phrases.includes(id)) state.phrases.push(id);
}

// Deliver a letter: remove it, advance the clock, record the farewell.
export function deliverLetter(state, letterId, recipient) {
  removeItem(state, letterId);
  state.letters += 1;
  state.delivered.push({ letter: letterId, to: recipient });
}

export function isWon(state) {
  return state.flags.won;
}

// Save / load: localStorage only, best-effort, never blocks play.
export function saveGame(state) {
  try {
    const copy = { ...state, dialog: null, overlay: null, narration: '', farewellGhost: null };
    localStorage.setItem('dead-letter-office.save', JSON.stringify(copy));
    return true;
  } catch {
    return false;
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem('dead-letter-office.save');
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || !Array.isArray(data.inventory)) return null;
    return data;
  } catch {
    return null;
  }
}

export function saveBest(stats) {
  try {
    const prev = JSON.parse(localStorage.getItem(BEST_KEY) || 'null');
    if (!prev || stats.clicks < prev.clicks) localStorage.setItem(BEST_KEY, JSON.stringify(stats));
  } catch { /* best score is a nicety, never an error */ }
}

export function loadBest() {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY) || 'null');
  } catch {
    return null;
  }
}

export { TOTAL_LETTERS };
