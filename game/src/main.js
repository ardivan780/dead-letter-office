// Dead Letter Office — boot, game loop and debug API.
// The game is a single canvas at a fixed 1280x720 logical field, scaled to
// the window. Animation reads a frame counter, never the wall clock, so a
// screenshot staged with ?shot= is the same frame every time.
import { FIELD } from './config.js';
import { createState, saveGame, loadGame, saveBest, loadBest } from './state.js';
import { render } from './render.js';
import { handlePointer, handleKey, narrate, travelTo, openDialog } from './input.js';
import { stageShot } from './shots.js';
import { runWalkthrough } from './walkthrough.js';
import { ensureAudio, blip, thunk, startMotif, stopMotif } from './audio.js';
import { SCENE_NAMES } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 1);

const game = {
  state: createState(),
  hover: null,
  highlight: false,
  hintTier: 0,
  journalQuery: '',
  deductMode: 'address',
  hudButtons: [],
  invSlots: [],
  dialogTopics: [],
  mapButtons: [],
  settingButtons: [],
  deductSlots: [],
  deductSolve: null,
  finalPhraseButtons: [],
  journalEntries: [],
  hintButtons: [],
  onTravel(sceneId) {
    startMotif(game.state.settings.sound, sceneId);
  },
  onDialog(npcId) {
    const mod = window.__dloDialogues;
    if (mod) blip(game.state.settings.sound, mod.DIALOGUES[npcId].blip);
  },
  onSound(kind, pitch) {
    if (kind === 'thunk') thunk(game.state.settings.sound);
    else blip(game.state.settings.sound, pitch || 220);
  },
  onSoundToggle(enabled) {
    if (!enabled) stopMotif();
    else startMotif(true, game.state.scene);
  },
  onFirstGesture() {
    ensureAudio(game.state.settings.sound);
  },
  onSave() {
    saveGame(game.state);
  },
  onWin() {
    saveBest({ clicks: game.state.clicks, hints: game.state.hintsUsed, letters: game.state.letters });
  },
  onRestart() {
    game.state = createState();
    game.state.narration = 'A new night. Five letters, five ghosts, one dawn. The office is waiting.';
    startMotif(game.state.settings.sound, 'office');
  },
};

// The dialogue module is imported lazily here so input.js keeps no DOM
// dependency of its own; main.js is the only file that touches the page.
import('./dialogues.js').then((m) => { window.__dloDialogues = m; });

// Debug commands (?scene=, ?give=, ?flag=) and the console API.
function applyDebugParams() {
  const scene = params.get('scene');
  if (scene && SCENE_NAMES[scene]) game.state.scene = scene;
  const give = params.get('give');
  if (give) for (const id of give.split(',')) if (!game.state.inventory.includes(id)) game.state.inventory.push(id);
  const flag = params.get('flag');
  if (flag) for (const f of flag.split(',')) game.state.flags[f] = true;
  const letters = params.get('letters');
  if (letters) game.state.letters = Math.max(0, Math.min(5, Number(letters) || 0));
}

window.DLO = {
  version: '1.0.0',
  get state() { return game.state; },
  go(sceneId) { travelTo(game, sceneId); return game.state.scene; },
  give(id) { if (!game.state.inventory.includes(id)) game.state.inventory.push(id); return game.state.inventory; },
  setFlag(name, value = true) { game.state.flags[name] = value; return game.state.flags; },
  stageShot(name) { stageShot(name, game.state); return name; },
  walkthrough() { return runWalkthrough(); },
  travel: travelTo,
};

// Pointer: map CSS pixels back to the 1280x720 logical field.
function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = FIELD.width / rect.width;
  const scaleY = FIELD.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = toLogical(event);
  game.hover = hoverAt(game, p.x, p.y);
  // Cursor: pointer over something usable, text over a lookable thing.
  canvas.style.cursor = game.hover ? 'pointer' : 'default';
  // Dialogue topic hover.
  const d = game.state.dialog;
  if (d && game.dialogTopics) {
    d.topicHover = -1;
    game.dialogTopics.forEach((t, i) => {
      if (p.x >= t.x && p.x <= t.x + t.w && p.y >= t.y && p.y <= t.y + t.h) d.topicHover = i;
    });
  }
});

canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  const p = toLogical(event);
  handlePointer(game, p.x, p.y, event.button === 2 ? 2 : 1);
});

canvas.addEventListener('contextmenu', (event) => event.preventDefault());

window.addEventListener('keydown', (event) => {
  game.shiftKey = event.shiftKey;
  if (event.key === ' ') event.preventDefault();
  handleKey(game, event.key);
});

// Hover hit-testing: HUD buttons, inventory, hotspots, dialogue topics.
import('./scenes.js').then((m) => { window.__dloScenes = m; });
function hoverAt(game, x, y) {
  const state = game.state;
  if (state.dialog || state.overlay) return null;
  if (game.invSlots) {
    for (const s of game.invSlots) {
      if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return { id: 'item:' + s.id, label: s.id };
    }
  }
  const scenes = window.__dloScenes;
  if (!scenes) return null;
  for (const h of scenes.visibleHotspots(state, state.scene)) {
    const [hx, hy, hw, hh] = h.rect;
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return h;
  }
  return null;
}

// The loop: fixed-step logic on the frame counter, typewriter by setting.
let last = 0;
function frame(now) {
  const state = game.state;
  state.frame += 1;
  // Typewriter: characters per frame by text speed.
  const d = state.dialog;
  if (d) {
    const full = d.lines[d.lineIndex] || '';
    const step = state.settings.textSpeed === 'fast' ? 3 : state.settings.textSpeed === 'slow' ? 0.5 : 1;
    d.charsShown = Math.min(full.length, d.charsShown + step);
    if (d.charsShown % 6 === 0 && d.charsShown < full.length) {
      const { DIALOGUES } = window.__dloDialogues || {};
      if (DIALOGUES) blip(state.settings.sound, DIALOGUES[d.npc].blip, 0.03);
    }
  }
  if (state.narration && state.frame > state.narrationUntil) state.narration = '';
  render(ctx, game);
  if (!shotName) requestAnimationFrame(frame);
}

// Boot.
applyDebugParams();
if (params.get('continue') === '1') {
  const saved = loadGame();
  if (saved) game.state = { ...createState(), ...saved, dialog: null, overlay: null };
}
// In-browser self test (?selftest=1): runs the automated walkthrough and
// reports the result in the status line, so a headless browser run can
// prove the whole puzzle chain without a human clicking.
if (params.get('selftest') === '1') {
  try {
    const res = runWalkthrough();
    statusEl.textContent = `WALKTHROUGH OK: ${res.steps.length} steps, ${res.letters}/5 letters, inventory: ${res.inventory.join(', ')}`;
  } catch (err) {
    statusEl.textContent = 'WALKTHROUGH FAILED: ' + err.message;
  }
}

// Autoplay (?autoplay=1): the full P1–P7 playthrough through the real
// input path, for headless playtesting. It runs after boot, on its own
// clock, and reports in the status line.
if (params.get('autoplay') === '1') {
  import('./autoplay.js').then((m) => m.runAutoplay(game, statusEl, () => render(ctx, game))).catch((err) => {
    statusEl.textContent = 'AUTOPLAY FAILED to start: ' + err.message;
  });
}

if (shotName) {
  stageShot(shotName, game.state);
  // Render a fixed frame count so every animation lands identically.
  for (let i = 0; i < 45; i += 1) game.state.frame += 1;
  render(ctx, game);
  document.title = 'Dead Letter Office — shot ' + shotName;
} else {
  game.state.narration = 'Your first night as courier. Pak Pos is waiting by the desk — and so is the stamp.';
  if (params.get('selftest') !== '1') {
    statusEl.textContent = 'Dead Letter Office: a point and click adventure. Deliver five letters to five ghosts before dawn.';
  }
  startMotif(game.state.settings.sound, 'office');
  requestAnimationFrame(frame);
}

// Best run, for the win screen's quiet boast.
const best = loadBest();
if (best && !shotName) game.state.narration = `Your first night as courier. Best run so far: ${best.clicks} clicks. Pak Pos is waiting by the desk.`;
