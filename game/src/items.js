// Every item in the game: its name, a one-line description for the
// inventory tooltip, and the glyph the renderer draws for it. Items are the
// game's verbs made visible: each one is picked up for a reason, used once,
// and leaves the inventory the moment it is spent.
export const ITEMS = {
  letter1: { name: 'Letter 1', desc: 'For Wulan, the switchboard ghost. It smells faintly of rain.', glyph: 'letter', color: '#f2ead8' },
  letter2: { name: 'Letter 2', desc: 'For Joko, the drowned sailor. The ink is still wet.', glyph: 'letter', color: '#f2ead8' },
  letter3: { name: 'Letter 3', desc: 'For Pak Darman, who gardens now. Sealed with wax.', glyph: 'letter', color: '#f2ead8' },
  letter4: { name: 'Letter 4', desc: 'Torn in three. The address is a puzzle in itself.', glyph: 'letter-torn', color: '#e8d9b0' },
  letter5: { name: 'Letter 5', desc: 'No name on it at all. The handwriting is yours.', glyph: 'letter-blank', color: '#efe6c8' },
  stamp: { name: 'Rubber stamp', desc: 'POST OFFICE OF THE DEAD. Heavy, honest, loud.', glyph: 'stamp', color: '#c96a5a' },
  ink: { name: 'Bottle of ink', desc: 'Fresh ink, mixed tonight. It smells of storms.', glyph: 'ink', color: '#3a3f5e' },
  soot: { name: 'Tin of soot', desc: 'Black as a chimney sweep\'s handshake.', glyph: 'soot', color: '#2a2a30' },
  rainwater: { name: 'Bucket of rainwater', desc: 'Caught from the office gutter. Cold and clear.', glyph: 'bucket', color: '#5ec8b8' },
  fish: { name: 'A silver fish', desc: 'Still flopping, in a ghostly sort of way.', glyph: 'fish', color: '#b8c8d8' },
  warehouse_key: { name: 'Warehouse key', desc: 'Warm from Oyen\'s paw. Opens the warehouse on Fog Street.', glyph: 'key', color: '#f2c94c' },
  thread: { name: 'Spool of thread', desc: 'Strong sail thread. The warehouse keeps everything.', glyph: 'thread', color: '#e58aa0' },
  magnet: { name: 'Horseshoe magnet', desc: 'It tugs at your stamp when you walk past. From Mbok\'s toolbox.', glyph: 'magnet', color: '#b04a3a' },
  magnet_line: { name: 'Magnet line', desc: 'A fishing line for things that sank. It hums a little.', glyph: 'magnet-line', color: '#d8a04a' },
  coin: { name: 'A tarnished coin', desc: 'One fare. The ferryman\'s price, fished from the well.', glyph: 'coin', color: '#f2c94c' },
  honey: { name: 'Jar of honey', desc: 'Mbok Sari\'s thanks. The bees will know what it means.', glyph: 'honey', color: '#e8a83a' },
  piece1: { name: 'Address — piece 1', desc: '"...RARA..." in careful handwriting.', glyph: 'piece', color: '#e8d9b0' },
  piece2: { name: 'Address — piece 2', desc: '"...CLOCK TOWER GATE..." in careful handwriting.', glyph: 'piece', color: '#e8d9b0' },
  piece3: { name: 'Address — piece 3', desc: '"...AT MIDNIGHT..." in careful handwriting.', glyph: 'piece', color: '#e8d9b0' },
  address_full: { name: 'Rebuilt address', desc: 'RARA — CLOCK TOWER GATE — AT MIDNIGHT. It reads true.', glyph: 'letter', color: '#f2ead8' },
};

// How many items the player can carry at once before the bar overflows.
// The game never hands out more than this at any one time.
export const INVENTORY_CAP = 12;
