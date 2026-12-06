// The autoplay driver: plays P1 to P7 through the REAL input path —
// the same handlePointer/handleKey calls a human's clicks make, with
// hit-testing, dialogue topics, inventory combining and overlays — so a
// headless browser run proves the click path, not just the puzzle logic.
// Runs only with ?autoplay=1; it reports the result in the status line.
// (window.DLO.walkthrough() covers the same chain at the logic level.)
import { handlePointer, handleKey, narrate } from './input.js';
import { SCENE_DATA } from './scenes.js';

// After every input, render one frame synchronously: the overlays and
// buttons the driver needs (dialog topics, map nodes, deduction slots)
// are populated by render, and a headless run must not wait on rAF.
// The caller (main.js) hands over the render call, which owns the ctx.
let renderNow = () => {};
function sync(game) {
  renderNow();
  return Promise.resolve();
}

function center(rect) {
  return { x: rect[0] + rect[2] / 2, y: rect[1] + rect[3] / 2 };
}

function hotspotCenter(sceneId, hotspotId) {
  const h = SCENE_DATA[sceneId].hotspots.find((x) => x.id === hotspotId);
  if (!h) throw new Error('no hotspot ' + hotspotId + ' in ' + sceneId);
  return center(h.rect);
}

function click(game, x, y, button = 1) {
  handlePointer(game, x, y, button);
}

async function clickItem(game, id) {
  await sync(game);
  const slot = (game.invSlots || []).find((s) => s.id === id);
  if (!slot) throw new Error('no inventory slot for ' + id + ' (have: ' + (game.invSlots || []).map((s) => s.id).join(',') + ')');
  click(game, slot.x + slot.w / 2, slot.y + slot.h / 2);
}

async function clickTopic(game, id) {
  await advanceToTopics(game);
  const topic = (game.dialogTopics || []).find((t) => t.id === id);
  if (!topic) throw new Error('no dialogue topic ' + id + ' (have: ' + (game.dialogTopics || []).map((t) => t.id).join(',') + ')');
  click(game, topic.x + topic.w / 2, topic.y + topic.h / 2);
}

async function closeDialog(game) {
  await sync(game);
  click(game, 144, 500); // the portrait closes the dialogue
}

// A dialogue opens on its first line; the topic list appears only after
// every line has been advanced (a human clicks through them).
async function advanceToTopics(game) {
  for (let i = 0; i < 12; i += 1) {
    await sync(game);
    const d = game.state.dialog;
    if (d && d.node === 'topics' && (game.dialogTopics || []).length > 0) return;
    click(game, 640, 500); // click the dialogue box to advance a line
  }
  throw new Error('topics never appeared (dialog node: ' + (game.state.dialog && game.state.dialog.node) + ')');
}

async function goMap(game, sceneId) {
  await sync(game);
  const btn = (game.hudButtons || []).find((b) => b.id === 'map');
  if (!btn) throw new Error('no map button');
  click(game, btn.x + (btn.w || 60) / 2, 125);
  await sync(game);
  const node = (game.mapButtons || []).find((b) => b.scene === sceneId);
  if (!node) throw new Error('no map node for ' + sceneId);
  click(game, node.x + node.w / 2, node.y + node.h / 2);
  await sync(game);
}

async function openDeduct(game) {
  await sync(game);
  const btn = (game.hudButtons || []).find((b) => b.id === 'deduct');
  if (!btn) throw new Error('no deduction button');
  click(game, btn.x + (btn.w || 60) / 2, 125);
  await sync(game);
}

export async function runAutoplay(game, statusEl, renderFn) {
  renderNow = renderFn || renderNow;
  const state = game.state;
  const log = [];
  const step = (name) => log.push(name);
  try {
    // P1 — stamp Letter 1, deliver it to Wulan.
    await clickItem(game, 'stamp'); step('select stamp');
    await clickItem(game, 'letter1'); step('stamp letter 1');
    if (!state.flags.letter1Stamped) throw new Error('letter 1 not stamped');
    await goMap(game, 'street'); step('travel street');
    let p = hotspotCenter('street', 'wulan');
    click(game, p.x, p.y); step('talk Wulan');
    await clickTopic(game, 'deliver1'); step('deliver letter 1');
    if (state.letters !== 1) throw new Error('letters=' + state.letters + ' after delivery 1');
    await closeDialog(game);

    // P2 — rainwater + soot = ink; stamp + deliver Letter 2.
    p = hotspotCenter('street', 'rainbarrel');
    click(game, p.x, p.y); step('take rainwater');
    await goMap(game, 'office'); step('travel office');
    p = hotspotCenter('office', 'soottin');
    click(game, p.x, p.y); step('take soot');
    await clickItem(game, 'soot'); step('select soot');
    await clickItem(game, 'rainwater'); step('mix ink');
    if (!state.flags.inkMade) throw new Error('ink not made');
    await clickItem(game, 'stamp'); step('select stamp');
    await clickItem(game, 'letter2'); step('stamp letter 2');
    await goMap(game, 'pier'); step('travel pier');
    p = hotspotCenter('pier', 'joko');
    click(game, p.x, p.y); step('talk Joko');
    await clickTopic(game, 'deliver2'); step('deliver letter 2');
    if (state.letters !== 2) throw new Error('letters=' + state.letters + ' after delivery 2');
    await closeDialog(game);

    // P3 — fish for Oyen, warehouse key.
    p = hotspotCenter('pier', 'fishbucket');
    click(game, p.x, p.y); step('take fish');
    await goMap(game, 'street'); step('travel street');
    p = hotspotCenter('street', 'oyen');
    click(game, p.x, p.y); step('talk Oyen');
    await clickTopic(game, 'feed'); step('feed Oyen');
    if (!state.flags.oyenFed) throw new Error('Oyen not fed');
    await closeDialog(game);

    // P4 — warehouse thread + magnet = magnet line; coin; ferry.
    await clickItem(game, 'warehouse_key'); step('select key');
    p = hotspotCenter('street', 'warehouse');
    click(game, p.x, p.y); step('open warehouse');
    if (!state.flags.threadTaken) throw new Error('no thread');
    await goMap(game, 'garden'); step('travel garden');
    p = hotspotCenter('garden', 'toolbox');
    click(game, p.x, p.y); step('take magnet');
    await clickItem(game, 'magnet'); step('select magnet');
    await clickItem(game, 'thread'); step('make magnet line');
    if (!state.flags.magnetLineMade) throw new Error('no magnet line');
    await clickItem(game, 'magnet_line'); step('select magnet line');
    p = hotspotCenter('garden', 'well');
    click(game, p.x, p.y); step('fish the coin');
    if (!state.flags.coinFished) throw new Error('no coin');
    await goMap(game, 'pier'); step('travel pier');
    await clickItem(game, 'coin'); step('select coin');
    p = hotspotCenter('pier', 'nakhoda');
    click(game, p.x, p.y); step('pay the ferryman');
    if (!state.flags.boatPaid) throw new Error('ferry not paid');

    // Deliver Letter 3 to Pak Darman.
    await clickItem(game, 'stamp'); step('select stamp');
    await clickItem(game, 'letter3'); step('stamp letter 3');
    await goMap(game, 'garden'); step('travel garden');
    p = hotspotCenter('garden', 'darman');
    click(game, p.x, p.y); step('talk Darman');
    await clickTopic(game, 'deliver3'); step('deliver letter 3');
    if (state.letters !== 3) throw new Error('letters=' + state.letters + ' after delivery 3');
    await closeDialog(game);

    // P5 — three torn pieces, rebuilt on the deduction board.
    await goMap(game, 'street'); step('travel street');
    p = hotspotCenter('street', 'phonebox');
    click(game, p.x, p.y); step('piece 1');
    await goMap(game, 'pier'); step('travel pier');
    p = hotspotCenter('pier', 'tideboard');
    click(game, p.x, p.y); step('piece 2');
    await goMap(game, 'garden'); step('travel garden');
    p = hotspotCenter('garden', 'mango');
    click(game, p.x, p.y); step('piece 3');
    await openDeduct(game); step('open deduction board');
    const words = [
      { slot: 'name', word: 'RARA' },
      { slot: 'place', word: 'CLOCK TOWER GATE' },
      { slot: 'time', word: 'AT MIDNIGHT' },
    ];
    for (const w of words) {
      await sync(game);
      const s = (game.deductSlots || []).find((x) => x.slot === w.slot && x.word === w.word);
      if (!s) throw new Error('no deduction word ' + w.word);
      click(game, s.x + s.w / 2, s.y + s.h / 2);
    }
    await sync(game);
    const solve = game.deductSolve;
    if (!solve) throw new Error('no solve button');
    click(game, solve.x + solve.w / 2, solve.y + solve.h / 2);
    if (!state.flags.addressSolved) throw new Error('address not solved');
    step('address solved');

    // Deliver Letter 4 to Rara.
    await clickItem(game, 'stamp'); step('select stamp');
    await clickItem(game, 'letter4'); step('stamp letter 4');
    await goMap(game, 'tower'); step('travel tower');
    p = hotspotCenter('tower', 'rara');
    click(game, p.x, p.y); step('talk Rara');
    await clickTopic(game, 'deliver4'); step('deliver letter 4');
    if (state.letters !== 4) throw new Error('letters=' + state.letters + ' after delivery 4');
    await closeDialog(game);

    // P6 — honey from Mbok, offered to the bees.
    await goMap(game, 'garden'); step('travel garden');
    p = hotspotCenter('garden', 'mbok');
    click(game, p.x, p.y); step('talk Mbok');
    await clickTopic(game, 'honey'); step('honey from Mbok');
    await closeDialog(game);
    await clickItem(game, 'honey'); step('select honey');
    p = hotspotCenter('garden', 'beehive');
    click(game, p.x, p.y); step('bees move aside');
    if (!state.flags.beesMoved) throw new Error('bees did not move');

    // P7 — the finale is a deduction: the phrase that names the reader.
    await goMap(game, 'office'); step('travel office');
    p = hotspotCenter('office', 'pakpos');
    click(game, p.x, p.y); step('talk Pak Pos');
    await clickTopic(game, 'sender'); step('learn the sender phrase');
    await closeDialog(game);
    await goMap(game, 'tower'); step('travel tower');
    await clickItem(game, 'letter5'); step('select letter 5');
    p = hotspotCenter('tower', 'lastbox');
    click(game, p.x, p.y); step('open final deduction');
    await sync(game);
    const phrase = (game.finalPhraseButtons || []).find((b) => b.id === 'returns-to-sender');
    if (!phrase) throw new Error('sender phrase not on the board (learned: ' + state.phrases.join(',') + ')');
    click(game, phrase.x + phrase.w / 2, phrase.y + phrase.h / 2);
    if (!state.flags.finalDeduced) throw new Error('final not deduced');
    step('final deduced');
    await clickItem(game, 'letter5'); step('select letter 5 again');
    p = hotspotCenter('tower', 'lastbox');
    click(game, p.x, p.y); step('letter 5 in the last box');
    if (state.letters !== 5) throw new Error('letters=' + state.letters + ' after finale');
    // Five farewell beats, then the win screen.
    for (let i = 0; i < 5; i += 1) {
      await sync(game);
      click(game, 640, 300);
    }
    await sync(game);
    if (state.overlay !== 'win') throw new Error('win screen did not open (overlay=' + state.overlay + ')');

    const result = `AUTOPLAY OK: ${log.length} clicks, ${state.letters}/5 letters, farewell complete, win screen open, hints used ${state.hintsUsed}`;
    statusEl.textContent = result;
    narrate(game, result);
    return { ok: true, steps: log.length, letters: state.letters };
  } catch (err) {
    const result = 'AUTOPLAY FAILED at step ' + (log.length + 1) + ' (' + log[log.length - 1] + '): ' + err.message;
    statusEl.textContent = result;
    return { ok: false, error: result, steps: log };
  }
}

export { handleKey };
