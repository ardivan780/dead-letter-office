// Every tuning number, colour and label in one place. The playfield is a
// fixed 1280x720 logical area; the renderer scales it to the window, so no
// rule depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

// The night runs 22:00 to 04:00. Each delivered letter moves the clock
// forward 72 minutes: 22:00, 23:12, 00:24, 01:36, 02:48, 04:00 (dawn).
export const NIGHT_START_MINUTES = 22 * 60;
export const MINUTES_PER_LETTER = 72;
export const TOTAL_LETTERS = 5;

export const PALETTE = {
  ink: '#f2ead8',
  inkDim: '#cbbd9d',
  muted: '#9a94a8',
  panel: '#171a2e',
  panelEdge: '#3a3f5e',
  gold: '#f2c94c',
  goldDim: '#b8933a',
  teal: '#5ec8b8',
  rose: '#e58aa0',
  danger: '#e5534b',
  hotspot: '#ffd94d',
  hotspotSoft: 'rgba(255, 217, 77, 0.55)',
  dialogBg: '#10122a',
  dialogEdge: '#4a4a72',
  button: '#2a2f4d',
  buttonEdge: '#565d8a',
  buttonHot: '#3d4a7a',
  sceneOffice: ['#1c2340', '#0e1122'],
  sceneStreet: ['#232a4a', '#0d1020'],
  scenePier: ['#14273c', '#0a121e'],
  sceneGarden: ['#1d2f33', '#0b1713'],
  sceneTower: ['#2c1f3d', '#120d1e'],
};

// Scene ids in travel order.
export const SCENES = ['office', 'street', 'pier', 'garden', 'tower'];

export const SCENE_NAMES = {
  office: 'Post Office',
  street: 'Fog Street',
  pier: 'Old Pier',
  garden: 'Dusk Garden',
  tower: 'Clock Tower',
};

export const SCENE_SUBTITLES = {
  office: 'The Dead Letter Office — your desk, your rounds',
  street: 'Lamplight, fog, and a telephone that rings for no one',
  pier: 'Black water, a tired boat, and a ferryman who waits',
  garden: 'Mango trees, bees, and a well that keeps secrets',
  tower: 'The last door. Midnight is a door.',
};

// Font sizes by the accessibility setting (S / M / L).
export const FONT_SIZES = {
  S: { hud: 15, body: 17, dialog: 19, title: 26 },
  M: { hud: 17, body: 19, dialog: 21, title: 30 },
  L: { hud: 19, body: 21, dialog: 24, title: 34 },
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

// Where the best run is kept between visits (this browser only).
export const BEST_KEY = 'dead-letter-office.best';
