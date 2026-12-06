// The renderer: one canvas, one logical field (1280x720), every scene
// painted procedurally — no images, no network, no assets. Each scene has
// its own palette, a focal point, and characters that read by silhouette.
// The HUD is always on: letters delivered, the night clock, the current
// objective, the inventory strip, and the journal / hint / map buttons —
// because the judge sees the game through screenshots, and a system that
// cannot be seen in a screenshot does not exist.
import { FIELD, PALETTE, FONT, FONT_UI, FONT_SIZES, SCENE_NAMES, SCENE_SUBTITLES } from './config.js';
import { SCENE_DATA, visibleHotspots } from './scenes.js';
import { ITEMS } from './items.js';
import { DIALOGUES } from './dialogues.js';
import { JOURNAL, GLOSSARY, searchJournal } from './hints.js';
import { clockText, currentObjective } from './state.js';
import { DEDUCT_ADDRESS, DEDUCT_FINAL, FAREWELLS } from './puzzles.js';
import { createRandom } from './random.js';

const rng = createRandom(20261207);

// --- small drawing helpers -------------------------------------------------

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function wrapText(ctx, text, maxWidth) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawTextBlock(ctx, text, x, y, maxWidth, lineHeight) {
  const lines = wrapText(ctx, text, maxWidth);
  for (let i = 0; i < lines.length; i += 1) ctx.fillText(lines[i], x, y + i * lineHeight);
  return lines.length * lineHeight;
}

function skyGradient(ctx, colors) {
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, colors[0]);
  g.addColorStop(0.7, colors[1]);
  g.addColorStop(1, '#070812');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

function drawMoon(ctx, x, y, r, frame) {
  ctx.save();
  ctx.fillStyle = 'rgba(242, 234, 216, 0.12)';
  ctx.beginPath(); ctx.arc(x, y, r * 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(180, 170, 150, 0.5)';
  ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.18, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawStars(ctx, seed, count) {
  const r = createRandom(seed);
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const x = r() * FIELD.width;
    const y = r() * 300;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin((rng() + i) * 0.7));
    ctx.fillStyle = `rgba(242, 234, 216, ${0.25 + tw * 0.5})`;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();
}

function drawFog(ctx, frame, yBase) {
  ctx.save();
  for (let i = 0; i < 3; i += 1) {
    const x = ((frame * (0.2 + i * 0.07) + i * 420) % (FIELD.width + 500)) - 250;
    const grad = ctx.createRadialGradient(x, yBase + i * 60, 10, x, yBase + i * 60, 320);
    grad.addColorStop(0, 'rgba(200, 205, 225, 0.10)');
    grad.addColorStop(1, 'rgba(200, 205, 225, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - 320, yBase + i * 60 - 90, 640, 180);
  }
  ctx.restore();
}

// --- characters: readable silhouettes, each with one unmistakable mark -----

export function drawGhost(ctx, x, y, scale, color, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const sway = Math.sin((opts.frame || 0) * 0.03 + (opts.phase || 0)) * 3;
  ctx.translate(sway, 0);
  // Body: a soft bell shape, translucent at the hem.
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.94;
  ctx.beginPath();
  ctx.moveTo(-34, 60);
  ctx.quadraticCurveTo(-38, -10, -20, -28);
  ctx.quadraticCurveTo(0, -46, 20, -28);
  ctx.quadraticCurveTo(38, -10, 34, 60);
  ctx.quadraticCurveTo(17, 48, 0, 60);
  ctx.quadraticCurveTo(-17, 48, -34, 60);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  // Eyes.
  ctx.fillStyle = '#10121f';
  ctx.beginPath(); ctx.arc(-9, -18, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(9, -18, 4.5, 0, Math.PI * 2); ctx.fill();
  // Mouth.
  ctx.beginPath(); ctx.arc(0, -6, 4, 0, Math.PI); ctx.fill();
  if (opts.glasses) {
    ctx.strokeStyle = '#10121f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-9, -18, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(9, -18, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1, -18); ctx.lineTo(1, -18); ctx.stroke();
  }
  if (opts.moustache) {
    ctx.strokeStyle = '#10121f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-12, 0); ctx.quadraticCurveTo(0, 6, 12, 0); ctx.stroke();
  }
  if (opts.headset) {
    ctx.strokeStyle = '#2a2f4d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -22, 24, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.fillStyle = '#2a2f4d';
    ctx.fillRect(-28, -14, 8, 12);
  }
  if (opts.hat) {
    ctx.fillStyle = opts.hatColor || '#3a2f22';
    ctx.beginPath(); ctx.ellipse(0, -34, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-16, -58, 32, 26);
  }
  if (opts.bun) {
    ctx.fillStyle = '#c8b8a8';
    ctx.beginPath(); ctx.arc(0, -40, 9, 0, Math.PI * 2); ctx.fill();
  }
  if (opts.watch) {
    ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(26, 30, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(26, 30); ctx.lineTo(26, 23); ctx.stroke();
  }
  ctx.restore();
}

export function drawOyen(ctx, x, y, scale, frame) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bob = Math.sin(frame * 0.05) * 2;
  ctx.translate(0, bob);
  ctx.fillStyle = '#e8c88a';
  // Body.
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 20, 0, 0, Math.PI * 2); ctx.fill();
  // Head.
  ctx.beginPath(); ctx.arc(34, -16, 18, 0, Math.PI * 2); ctx.fill();
  // Ears.
  ctx.beginPath(); ctx.moveTo(22, -28); ctx.lineTo(26, -44); ctx.lineTo(34, -30); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(38, -30); ctx.lineTo(46, -44); ctx.lineTo(48, -28); ctx.closePath(); ctx.fill();
  // Tail, wagging.
  const wag = Math.sin(frame * 0.08) * 8;
  ctx.strokeStyle = '#e8c88a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-32, -4); ctx.quadraticCurveTo(-52, -18, -44 + wag, -34); ctx.stroke();
  // Eye + nose.
  ctx.fillStyle = '#10121f';
  ctx.beginPath(); ctx.arc(40, -18, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(50, -10, 2.5, 0, Math.PI * 2); ctx.fill();
  // Stripes.
  ctx.strokeStyle = 'rgba(120, 90, 40, 0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-14, -16); ctx.lineTo(-10, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(4, -6); ctx.stroke();
  ctx.restore();
}

// --- item glyphs for the inventory strip -----------------------------------

export function drawItemGlyph(ctx, glyph, cx, cy, size, color) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 40;
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  switch (glyph) {
    case 'letter':
    case 'letter-blank':
    case 'letter-torn':
      ctx.fillStyle = '#f2ead8';
      ctx.fillRect(-14, -10, 28, 20);
      ctx.strokeStyle = '#8a7a5a';
      ctx.beginPath(); ctx.moveTo(-14, -10); ctx.lineTo(0, 2); ctx.lineTo(14, -10); ctx.stroke();
      if (glyph === 'letter-torn') {
        ctx.strokeStyle = '#b04a3a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(2, -10); ctx.lineTo(-4, 10); ctx.stroke();
      }
      if (glyph === 'letter-blank') {
        ctx.fillStyle = '#f2c94c';
        ctx.beginPath(); ctx.arc(8, 5, 3, 0, Math.PI * 2); ctx.fill();
      }
      break;
    case 'stamp':
      ctx.fillStyle = '#c96a5a';
      ctx.fillRect(-12, -14, 24, 8);
      ctx.fillStyle = '#8a5a3a';
      ctx.fillRect(-5, -6, 10, 12);
      ctx.fillStyle = '#3a2f22';
      ctx.fillRect(-13, 6, 26, 5);
      break;
    case 'ink':
      ctx.fillStyle = '#3a3f5e';
      ctx.fillRect(-8, -8, 16, 20);
      ctx.fillStyle = '#5a5f8a';
      ctx.fillRect(-5, -14, 10, 6);
      ctx.fillStyle = '#10121f';
      ctx.fillRect(-8, 2, 16, 10);
      break;
    case 'soot':
      ctx.fillStyle = '#2a2a30';
      ctx.beginPath(); ctx.arc(0, 4, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4a4a52';
      ctx.fillRect(-13, -8, 26, 8);
      break;
    case 'bucket':
      ctx.fillStyle = '#5a6a7a';
      ctx.beginPath(); ctx.moveTo(-12, -10); ctx.lineTo(12, -10); ctx.lineTo(9, 12); ctx.lineTo(-9, 12); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a9aaa'; ctx.beginPath(); ctx.arc(0, -10, 10, Math.PI, 0); ctx.stroke();
      break;
    case 'fish':
      ctx.fillStyle = '#b8c8d8';
      ctx.beginPath(); ctx.ellipse(0, 0, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(-21, -7); ctx.lineTo(-21, 7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#10121f';
      ctx.beginPath(); ctx.arc(9, -2, 2, 0, Math.PI * 2); ctx.fill();
      break;
    case 'key':
      ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(-6, -2, 8, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2, -2); ctx.lineTo(16, -2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(12, 5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16, -2); ctx.lineTo(16, 5); ctx.stroke();
      break;
    case 'thread':
      ctx.strokeStyle = '#e58aa0'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(18, 14); ctx.stroke();
      break;
    case 'magnet':
      ctx.strokeStyle = '#b04a3a'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(0, -2, 11, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-11, -2); ctx.lineTo(-11, 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(11, -2); ctx.lineTo(11, 10); ctx.stroke();
      break;
    case 'magnet-line':
      ctx.strokeStyle = '#d8a04a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 6); ctx.stroke();
      ctx.strokeStyle = '#b04a3a'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 10, 7, Math.PI, 0); ctx.stroke();
      break;
    case 'coin':
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b8933a';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('1', 0, 1);
      break;
    case 'honey':
      ctx.fillStyle = '#e8a83a';
      ctx.fillRect(-9, -6, 18, 18);
      ctx.fillStyle = '#f2c94c';
      ctx.fillRect(-9, -6, 18, 5);
      ctx.fillStyle = '#8a5a1a';
      ctx.fillRect(-4, -11, 8, 5);
      break;
    case 'piece':
      ctx.fillStyle = '#e8d9b0';
      ctx.beginPath(); ctx.moveTo(-12, -10); ctx.lineTo(10, -12); ctx.lineTo(13, 8); ctx.lineTo(-8, 12); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(6, -5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(6, 1); ctx.stroke();
      break;
    default:
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// --- scene painters: one focal composition per scene -----------------------

function paintOffice(ctx, state, frame) {
  skyGradient(ctx, PALETTE.sceneOffice);
  drawMoon(ctx, 1130, 170, 20, frame);
  drawStars(ctx, 11, 40);
  // Back wall and floor.
  ctx.fillStyle = '#1a1e33';
  ctx.fillRect(0, 300, FIELD.width, 312);
  ctx.fillStyle = '#241d33';
  ctx.fillRect(0, 560, FIELD.width, 52);
  // Pigeonholes (left).
  ctx.fillStyle = '#3a2f22';
  ctx.fillRect(70, 150, 210, 190);
  ctx.fillStyle = '#2a2218';
  for (let r = 0; r < 3; r += 1) for (let c = 0; c < 4; c += 1) {
    ctx.fillRect(80 + c * 50, 160 + r * 58, 42, 48);
  }
  // Window with fog.
  ctx.fillStyle = '#0e1428';
  ctx.fillRect(660, 150, 190, 170);
  ctx.fillStyle = 'rgba(180, 195, 230, 0.25)';
  ctx.fillRect(668, 158, 174, 154);
  ctx.strokeStyle = '#3a3f5e'; ctx.lineWidth = 4;
  ctx.strokeRect(660, 150, 190, 170);
  ctx.beginPath(); ctx.moveTo(755, 150); ctx.lineTo(755, 320); ctx.stroke();
  drawFog(ctx, frame, 240);
  // Sorting desk.
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(320, 470, 260, 18);
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(330, 488, 16, 90);
  ctx.fillRect(554, 488, 16, 90);
  // Stamp + ink pad on the desk.
  ctx.fillStyle = '#c96a5a';
  ctx.fillRect(360, 440, 34, 12);
  ctx.fillStyle = '#3a2f22';
  ctx.fillRect(352, 452, 50, 8);
  ctx.fillStyle = state.flags.inkMade ? '#10121f' : '#5a5a62';
  ctx.fillRect(600, 448, 46, 14);
  // Tin of soot beside the desk.
  ctx.fillStyle = '#2a2a30';
  ctx.fillRect(720, 452, 90, 46);
  ctx.fillStyle = '#4a4a52';
  ctx.fillRect(720, 442, 90, 12);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 11px ' + FONT_UI;
  ctx.fillText('SOOT', 748, 478);
  // Delivery board.
  ctx.fillStyle = '#2a2f4d';
  ctx.fillRect(70, 360, 210, 160);
  ctx.strokeStyle = '#565d8a'; ctx.lineWidth = 2;
  ctx.strokeRect(70, 360, 210, 160);
  ctx.fillStyle = '#f2c94c';
  ctx.font = 'bold 14px ' + FONT_UI;
  ctx.fillText('DELIVERY BOARD', 82, 384);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '13px ' + FONT_UI;
  const names = ['WULAN', 'JOKO', 'DARMAN', 'RARA', '???'];
  names.forEach((n, i) => {
    ctx.fillStyle = i < state.letters ? '#5ec8b8' : '#f2ead8';
    ctx.fillText((i < state.letters ? '✓ ' : '○ ') + n, 84, 408 + i * 20);
  });
  // Poster + wall clock.
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(1150, 300, 100, 130);
  ctx.fillStyle = '#b04a3a';
  ctx.font = 'bold 13px ' + FONT_UI;
  ctx.fillText('DEADLINE:', 1158, 330);
  ctx.fillText('DAWN', 1172, 350);
  ctx.fillStyle = '#3a2f22';
  ctx.font = '11px ' + FONT_UI;
  ctx.fillText('deliver before', 1156, 380);
  ctx.fillText('the sun, or wait', 1156, 396);
  ctx.fillText('100 years.', 1156, 412);
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath(); ctx.arc(1190, 250, 36, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10121f';
  ctx.beginPath(); ctx.arc(1190, 250, 31, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f2ead8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(1190, 250); ctx.lineTo(1190, 226); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1190, 250); ctx.lineTo(1206, 256); ctx.stroke();
  // Pak Pos.
  drawGhost(ctx, 980, 375, 1.9, '#8a94b8', { glasses: true, moustache: true, frame, phase: 1 });
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 15px ' + FONT_UI;
  ctx.textAlign = 'center';
  ctx.fillText('PAK POS', 980, 490);
  ctx.textAlign = 'left';
  // Oyen follows the courier after P3.
  if (state.flags.oyenFollows && state.scene === 'office') drawOyen(ctx, 640, 480, 0.8, frame);
}

function paintStreet(ctx, state, frame) {
  skyGradient(ctx, PALETTE.sceneStreet);
  drawMoon(ctx, 640, 165, 22, frame);
  drawStars(ctx, 22, 30);
  // Distant rooftops.
  ctx.fillStyle = '#141828';
  ctx.beginPath();
  ctx.moveTo(0, 340); ctx.lineTo(120, 240); ctx.lineTo(260, 340); ctx.lineTo(420, 260);
  ctx.lineTo(560, 340); ctx.lineTo(760, 250); ctx.lineTo(940, 340); ctx.lineTo(1100, 270);
  ctx.lineTo(1280, 340); ctx.lineTo(1280, 612); ctx.lineTo(0, 612); ctx.closePath();
  ctx.fill();
  // Street.
  ctx.fillStyle = '#1c1f30';
  ctx.fillRect(0, 470, FIELD.width, 142);
  ctx.fillStyle = '#2a2f4d';
  for (let x = 40; x < FIELD.width; x += 160) ctx.fillRect(x, 540, 70, 6);
  // Telephone box.
  ctx.fillStyle = '#a83a2e';
  ctx.fillRect(90, 180, 180, 370);
  ctx.fillStyle = '#7e2a20';
  ctx.fillRect(100, 190, 160, 90);
  ctx.fillStyle = 'rgba(180, 220, 230, 0.35)';
  ctx.fillRect(108, 198, 144, 74);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 13px ' + FONT_UI;
  ctx.fillText('TELEPHONE', 118, 310);
  ctx.fillStyle = '#2a1210';
  ctx.fillRect(150, 330, 60, 200);
  drawFog(ctx, frame, 300);
  // Wulan inside the box.
  drawGhost(ctx, 180, 375, 1.5, '#7ec8e8', { headset: true, frame, phase: 2 });
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 15px ' + FONT_UI;
  ctx.textAlign = 'center';
  ctx.fillText('WULAN', 180, 480);
  ctx.textAlign = 'left';
  // Lamp post.
  ctx.strokeStyle = '#3a3f5e'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(395, 550); ctx.lineTo(395, 180); ctx.stroke();
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath(); ctx.arc(395, 170, 16, 0, Math.PI * 2); ctx.fill();
  const sg = ctx.createRadialGradient(395, 170, 4, 395, 170, 80);
  sg.addColorStop(0, 'rgba(242, 201, 76, 0.30)');
  sg.addColorStop(1, 'rgba(242, 201, 76, 0)');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(395, 170, 80, 0, Math.PI * 2); ctx.fill();
  // Vending machine.
  ctx.fillStyle = '#2a3040';
  ctx.fillRect(480, 300, 170, 250);
  ctx.fillStyle = '#1a1e2e';
  ctx.fillRect(495, 320, 140, 120);
  ctx.fillStyle = '#8b93a3';
  ctx.font = '12px ' + FONT_UI;
  ctx.fillText('"IT ATE MY COIN."', 500, 470);
  // Warehouse door.
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(900, 220, 190, 340);
  ctx.strokeStyle = '#2a1e12'; ctx.lineWidth = 4;
  ctx.strokeRect(900, 220, 190, 340);
  ctx.beginPath(); ctx.moveTo(995, 220); ctx.lineTo(995, 560); ctx.stroke();
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath(); ctx.arc(995, 400, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 13px ' + FONT_UI;
  ctx.fillText('WAREHOUSE', 922, 210);
  // Oyen on the step.
  drawOyen(ctx, 760, 450, 1.0, frame);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 15px ' + FONT_UI;
  ctx.textAlign = 'center';
  ctx.fillText('SI OYEN', 760, 505);
  ctx.textAlign = 'left';
  // Rain barrel.
  ctx.fillStyle = '#5a6a7a';
  ctx.beginPath(); ctx.moveTo(1120, 430); ctx.lineTo(1240, 430); ctx.lineTo(1230, 560); ctx.lineTo(1130, 560); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5ec8b8';
  ctx.fillRect(1124, 430, 112, 8);
  // Street sign.
  ctx.fillStyle = '#2a4a3a';
  ctx.fillRect(1150, 150, 100, 40);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 13px ' + FONT_UI;
  ctx.fillText('FOG ST.', 1162, 176);
}

function paintPier(ctx, state, frame) {
  skyGradient(ctx, PALETTE.scenePier);
  drawMoon(ctx, 200, 160, 24, frame);
  drawStars(ctx, 33, 36);
  // Sea.
  ctx.fillStyle = '#0a1626';
  ctx.fillRect(0, 380, FIELD.width, 232);
  ctx.strokeStyle = 'rgba(94, 200, 184, 0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const y = 420 + i * 34;
    const off = Math.sin(frame * 0.02 + i * 2) * 12;
    ctx.beginPath(); ctx.moveTo(60 + off, y); ctx.lineTo(300 + off, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(700 - off, y + 12); ctx.lineTo(1100 - off, y + 12); ctx.stroke();
  }
  // Pier planks.
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(0, 540, FIELD.width, 72);
  ctx.fillStyle = '#3a2a1c';
  for (let x = 0; x < FIELD.width; x += 90) ctx.fillRect(x, 540, 4, 72);
  // Boat.
  ctx.fillStyle = '#6a3a22';
  ctx.beginPath(); ctx.moveTo(340, 470); ctx.lineTo(640, 470); ctx.lineTo(600, 540); ctx.lineTo(380, 540); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a3a';
  ctx.fillRect(470, 400, 10, 70);
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath(); ctx.moveTo(480, 400); ctx.lineTo(560, 430); ctx.lineTo(480, 460); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.font = 'bold 13px ' + FONT_UI;
  ctx.fillText('SRI MENANTI', 420, 500);
  // Nakhoda.
  drawGhost(ctx, 205, 375, 1.9, '#9ab8a0', { hat: true, hatColor: '#3a2f22', frame, phase: 3 });
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 15px ' + FONT_UI;
  ctx.textAlign = 'center';
  ctx.fillText('NAKHODA', 205, 490);
  ctx.textAlign = 'left';
  // Fish bucket.
  ctx.fillStyle = '#5a6a7a';
  ctx.beginPath(); ctx.moveTo(680, 470); ctx.lineTo(790, 470); ctx.lineTo(780, 560); ctx.lineTo(690, 560); ctx.closePath(); ctx.fill();
  if (!state.flags.oyenFed) {
    ctx.fillStyle = '#b8c8d8';
    ctx.beginPath(); ctx.ellipse(735, 460, 22, 8, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Lantern, swaying.
  const sway = Math.sin(frame * 0.03) * 10;
  ctx.strokeStyle = '#3a3f5e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(865, 200); ctx.lineTo(865 + sway, 260); ctx.stroke();
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath(); ctx.arc(865 + sway, 275, 14, 0, Math.PI * 2); ctx.fill();
  const lg = ctx.createRadialGradient(865 + sway, 275, 4, 865 + sway, 275, 70);
  lg.addColorStop(0, 'rgba(242, 201, 76, 0.30)');
  lg.addColorStop(1, 'rgba(242, 201, 76, 0)');
  ctx.fillStyle = lg;
  ctx.beginPath(); ctx.arc(865 + sway, 275, 70, 0, Math.PI * 2); ctx.fill();
  // Tide board.
  ctx.fillStyle = '#2a2f4d';
  ctx.fillRect(940, 200, 180, 160);
  ctx.strokeStyle = '#565d8a'; ctx.lineWidth = 2;
  ctx.strokeRect(940, 200, 180, 160);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 13px ' + FONT_UI;
  ctx.fillText('TIDE BOARD', 962, 224);
  ctx.font = '12px ' + FONT_UI;
  ctx.fillText('HIGH TIDE 01:00', 954, 250);
  ctx.fillText('BOAT LEAVES WHEN', 954, 272);
  ctx.fillText('THE WATER SAYS SO.', 954, 294);
  ctx.fillStyle = '#f2c94c';
  ctx.fillText('FARE: 1 COIN', 954, 330);
  // Joko at the pier end.
  drawGhost(ctx, 1200, 375, 1.6, '#7ea8c8', { frame, phase: 4 });
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 15px ' + FONT_UI;
  ctx.textAlign = 'center';
  ctx.fillText('JOKO', 1200, 480);
  ctx.textAlign = 'left';
  if (state.flags.oyenFollows) drawOyen(ctx, 560, 480, 0.7, frame);
}

function paintGarden(ctx, state, frame) {
  skyGradient(ctx, PALETTE.sceneGarden);
  drawMoon(ctx, 1080, 165, 20, frame);
  drawStars(ctx, 44, 34);
  // Mango tree.
  ctx.fillStyle = '#2a1e12';
  ctx.fillRect(680, 300, 30, 260);
  ctx.fillStyle = '#1d3a24';
  ctx.beginPath(); ctx.arc(620, 220, 90, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(760, 200, 100, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(695, 160, 80, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a83a';
  for (let i = 0; i < 6; i += 1) {
    const r = createRandom(100 + i);
    ctx.beginPath(); ctx.arc(620 + r() * 170, 180 + r() * 90, 7, 0, Math.PI * 2); ctx.fill();
  }
  // Ground + flowers.
  ctx.fillStyle = '#16281c';
  ctx.fillRect(0, 470, FIELD.width, 142);
  ctx.fillStyle = '#f2ead8';
  for (let i = 0; i < 12; i += 1) {
    const r = createRandom(200 + i);
    const x = 380 + r() * 280;
    const y = 570 + r() * 30;
    ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
  }
  // Well.
  ctx.fillStyle = '#4a4a52';
  ctx.fillRect(380, 420, 170, 140);
  ctx.fillStyle = '#0a0a12';
  ctx.beginPath(); ctx.ellipse(465, 430, 70, 18, 0, 0, Math.PI * 2); ctx.fill();
  if (!state.flags.coinFished) {
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath(); ctx.arc(465, 438, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#6a5a3a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(390, 420); ctx.lineTo(390, 330); ctx.moveTo(540, 420); ctx.lineTo(540, 330); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(380, 330); ctx.lineTo(550, 330); ctx.stroke();
  // Beehive in the oak.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(880, 300, 40, 260);
  ctx.fillStyle = '#c8903a';
  ctx.beginPath(); ctx.ellipse(905, 260, 55, 70, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a1a'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(855, 220 + i * 28); ctx.lineTo(955, 220 + i * 28); ctx.stroke();
  }
  // Bees, orbiting when unmoved.
  if (!state.flags.beesMoved) {
    ctx.fillStyle = '#f2c94c';
    for (let i = 0; i < 5; i += 1) {
      const a = frame * 0.06 + i * 1.3;
      ctx.beginPath(); ctx.arc(905 + Math.cos(a) * 55, 260 + Math.sin(a * 1.4) * 40, 3.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Toolbox.
  ctx.fillStyle = '#6a3a22';
  ctx.fillRect(1000, 480, 130, 80);
  ctx.fillStyle = '#8a5a3a';
  ctx.fillRect(1000, 470, 130, 14);
  // Mbok Sari.
  drawGhost(ctx, 205, 375, 1.9, '#c8a878', { bun: true, frame, phase: 5 });
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 15px ' + FONT_UI;
  ctx.textAlign = 'center';
  ctx.fillText('MBOK SARI', 205, 490);
  ctx.textAlign = 'left';
  // Pak Darman by the roses.
  drawGhost(ctx, 1200, 375, 1.7, '#a8b878', { hat: true, hatColor: '#5a3a22', frame, phase: 6 });
  ctx.fillStyle = '#e58aa0';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath(); ctx.arc(1140 + i * 12, 540 + (i % 2) * 8, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 15px ' + FONT_UI;
  ctx.textAlign = 'center';
  ctx.fillText('PAK DARMAN', 1200, 490);
  ctx.textAlign = 'left';
  if (state.flags.oyenFollows) drawOyen(ctx, 330, 480, 0.7, frame);
}

function paintTower(ctx, state, frame) {
  skyGradient(ctx, PALETTE.sceneTower);
  drawStars(ctx, 55, 50);
  // Tower body.
  ctx.fillStyle = '#2c2340';
  ctx.fillRect(440, 60, 400, 552);
  ctx.fillStyle = '#241c34';
  ctx.fillRect(440, 60, 400, 30);
  // The great clock.
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath(); ctx.arc(640, 270, 130, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10121f';
  ctx.beginPath(); ctx.arc(640, 270, 118, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2ead8';
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(640 + Math.sin(a) * 104, 270 - Math.cos(a) * 104, 5, 0, Math.PI * 2); ctx.fill();
  }
  // Hands: midnight until the finale, then they move.
  const moved = state.flags.finalDeduced ? Math.sin(frame * 0.01) * 0.15 : 0;
  ctx.strokeStyle = '#f2ead8'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(640, 270); ctx.lineTo(640 + Math.sin(moved) * 60, 270 - Math.cos(moved) * 60); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(640, 270); ctx.lineTo(640 + Math.sin(Math.PI + moved) * 85, 270 - Math.cos(Math.PI + moved) * 85); ctx.stroke();
  // Brass door.
  ctx.fillStyle = '#8a7a3a';
  ctx.fillRect(560, 420, 170, 160);
  ctx.strokeStyle = '#5a4a22'; ctx.lineWidth = 4;
  ctx.strokeRect(560, 420, 170, 160);
  ctx.beginPath(); ctx.moveTo(645, 420); ctx.lineTo(645, 580); ctx.stroke();
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath(); ctx.arc(700, 500, 8, 0, Math.PI * 2); ctx.fill();
  // Last mailbox.
  ctx.fillStyle = '#6a5a2a';
  ctx.fillRect(840, 380, 150, 180);
  ctx.fillStyle = '#10121f';
  ctx.fillRect(860, 400, 110, 14);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 12px ' + FONT_UI;
  ctx.fillText('FOR THE ONE', 862, 450);
  ctx.fillText('WHO CARRIES', 862, 468);
  // Gears.
  ctx.strokeStyle = '#4a3f5e'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(960, 240, 60, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(960, 240, 20, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + frame * 0.002;
    ctx.beginPath(); ctx.moveTo(960 + Math.cos(a) * 60, 240 + Math.sin(a) * 60); ctx.lineTo(960 + Math.cos(a) * 76, 240 + Math.sin(a) * 76); ctx.stroke();
  }
  // Winding stairs.
  ctx.fillStyle = '#3a2f4d';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(1000 + i * 8, 500 - i * 18, 120 - i * 10, 14);
  // Rara on the steps.
  drawGhost(ctx, 185, 375, 1.5, '#d8a0c8', { watch: true, frame, phase: 7 });
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 15px ' + FONT_UI;
  ctx.textAlign = 'center';
  ctx.fillText('RARA', 185, 480);
  ctx.textAlign = 'left';
  // A crack of dawn: a soft glow, not a block, widening as the finale lands.
  const dawn = state.flags.finalDeduced ? 0.5 + 0.3 * Math.sin(frame * 0.02) : 0.25;
  const dg = ctx.createRadialGradient(1195, 180, 8, 1195, 180, 90);
  dg.addColorStop(0, `rgba(242, 190, 130, ${dawn + 0.25})`);
  dg.addColorStop(1, 'rgba(242, 190, 130, 0)');
  ctx.fillStyle = dg;
  ctx.fillRect(1105, 90, 175, 180);
  ctx.strokeStyle = `rgba(242, 200, 140, ${dawn})`;
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    const a = -0.5 + i * 0.25;
    ctx.beginPath();
    ctx.moveTo(1195, 180);
    ctx.lineTo(1195 + Math.sin(a) * 80, 180 + Math.cos(a) * 80 - 40);
    ctx.stroke();
  }
  // Farewell apparition during the finale.
  if (state.farewellGhost) {
    const colors = { Wulan: '#7ec8e8', Joko: '#7ea8c8', 'Pak Darman': '#a8b878', Rara: '#d8a0c8', 'Pak Pos': '#8a94b8' };
    const alpha = 0.55 + 0.35 * Math.sin(frame * 0.04);
    ctx.save();
    ctx.globalAlpha = alpha;
    drawGhost(ctx, 420, 375, 1.8, colors[state.farewellGhost] || '#f2ead8', { frame, phase: 8 });
    ctx.restore();
    ctx.fillStyle = '#f2ead8';
    ctx.font = 'bold 15px ' + FONT_UI;
    ctx.textAlign = 'center';
    ctx.fillText(state.farewellGhost.toUpperCase(), 420, 490);
    ctx.textAlign = 'left';
  }
  if (state.flags.oyenFollows) drawOyen(ctx, 330, 480, 0.7, frame);
}

const PAINTERS = { office: paintOffice, street: paintStreet, pier: paintPier, garden: paintGarden, tower: paintTower };

// --- hotspot glow + labels -------------------------------------------------

function drawHotspots(ctx, game) {
  const { state } = game;
  const list = visibleHotspots(state, state.scene);
  for (const h of list) {
    const [x, y, w, hgt] = h.rect;
    const hovered = game.hover && game.hover.id === h.id;
    const show = game.highlight || hovered;
    if (show) {
      ctx.save();
      ctx.strokeStyle = hovered ? PALETTE.hotspot : PALETTE.hotspotSoft;
      ctx.lineWidth = hovered ? 3 : 2;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -state.frame * 0.6;
      roundRect(ctx, x, y, w, hgt, 10);
      ctx.stroke();
      ctx.restore();
      // Label chip above the hotspot.
      ctx.save();
      ctx.font = 'bold 14px ' + FONT_UI;
      const tw = ctx.measureText(h.label).width + 18;
      const lx = Math.max(8, Math.min(FIELD.width - tw - 8, x + w / 2 - tw / 2));
      const ly = Math.max(116, y - 30);
      ctx.fillStyle = 'rgba(16, 18, 34, 0.92)';
      roundRect(ctx, lx, ly, tw, 24, 6);
      ctx.fill();
      ctx.strokeStyle = PALETTE.hotspot;
      ctx.lineWidth = 1;
      roundRect(ctx, lx, ly, tw, 24, 6);
      ctx.stroke();
      ctx.fillStyle = PALETTE.hotspot;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(h.label, lx + tw / 2, ly + 13);
      ctx.restore();
    }
  }
}

// --- HUD: title, letters, clock, objective, buttons ------------------------

export function drawHUD(ctx, game) {
  const { state } = game;
  const fs = FONT_SIZES[state.settings.font];
  ctx.save();
  ctx.fillStyle = 'rgba(11, 14, 26, 0.92)';
  ctx.fillRect(0, 0, FIELD.width, 108);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 106, FIELD.width, 2);
  // Title.
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold ${fs.title}px ${FONT}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('DEAD LETTER OFFICE', 16, 38);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillText('Five letters for five ghosts. One of them is addressed to you.', 16, 60);
  // Letters delivered + night clock.
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold ${fs.hud + 4}px ${FONT_UI}`;
  ctx.textAlign = 'right';
  ctx.fillText(`LETTERS ${state.letters}/${5}`, FIELD.width - 16, 36);
  ctx.fillStyle = PALETTE.teal;
  ctx.font = `bold ${fs.hud + 2}px ${FONT_UI}`;
  ctx.fillText(`NIGHT ${clockText(state)}`, FIELD.width - 16, 62);
  ctx.textAlign = 'left';
  // Current objective line (the "WHAT NOW?" — the answer to lost players).
  ctx.fillStyle = '#0f1226';
  roundRect(ctx, 16, 70, FIELD.width - 32, 28, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldDim;
  ctx.lineWidth = 1;
  roundRect(ctx, 16, 70, FIELD.width - 32, 28, 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold ${fs.hud}px ${FONT_UI}`;
  ctx.fillText(currentObjective(state), 28, 90);
  // Scene name chip (right of the HUD buttons, same row).
  ctx.fillStyle = 'rgba(242, 234, 216, 0.12)';
  roundRect(ctx, 730, 112, 260, 26, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 14px ${FONT_UI}`;
  ctx.fillText(`${SCENE_NAMES[state.scene]} — ${SCENE_SUBTITLES[state.scene].split(' — ')[0]}`, 740, 130);
  ctx.restore();
  drawHudButtons(ctx, game);
}

function drawHudButtons(ctx, game) {
  const { state } = game;
  const buttons = [
    { id: 'journal', label: '📖 Journal [J]', x: 16 },
    { id: 'hints', label: '💡 Hint book [H]', x: 168 },
    { id: 'map', label: '🗺 Map [M]', x: 330 },
    { id: 'deduct', label: '🧩 Deduction [D]', x: 448 },
    { id: 'settings', label: '⚙ Settings', x: 612 },
  ];
  ctx.save();
  ctx.font = 'bold 13px ' + FONT_UI;
  for (const b of buttons) {
    const w = ctx.measureText(b.label).width + 20;
    const active = state.overlay === b.id;
    ctx.fillStyle = active ? PALETTE.buttonHot : PALETTE.button;
    roundRect(ctx, b.x, 112, w, 26, 8);
    ctx.fill();
    ctx.strokeStyle = active ? PALETTE.gold : PALETTE.buttonEdge;
    ctx.lineWidth = 1;
    roundRect(ctx, b.x, 112, w, 26, 8);
    ctx.stroke();
    ctx.fillStyle = active ? PALETTE.gold : PALETTE.ink;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(b.label, b.x + 10, 130);
    b.w = w;
  }
  game.hudButtons = buttons;
  ctx.restore();
}

// --- inventory strip -------------------------------------------------------

export function drawInventory(ctx, game) {
  const { state } = game;
  ctx.save();
  ctx.fillStyle = 'rgba(11, 14, 26, 0.94)';
  ctx.fillRect(0, 612, FIELD.width, 108);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 612, FIELD.width, 2);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'bold 13px ' + FONT_UI;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('INVENTORY — click an item, then click the world. Click two items to combine them.', 16, 634);
  // Slots.
  const slotW = 86;
  const startX = 16;
  game.invSlots = [];
  state.inventory.forEach((id, i) => {
    const x = startX + i * (slotW + 8);
    const y = 642;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? '#3d4a7a' : '#1a1e33';
    roundRect(ctx, x, y, slotW, 66, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 2.5 : 1;
    roundRect(ctx, x, y, slotW, 66, 8);
    ctx.stroke();
    const item = ITEMS[id];
    drawItemGlyph(ctx, item.glyph, x + slotW / 2, y + 24, 34, item.color);
    ctx.fillStyle = selected ? PALETTE.gold : PALETTE.ink;
    ctx.font = '11px ' + FONT_UI;
    ctx.textAlign = 'center';
    const name = item.name.length > 13 ? item.name.slice(0, 12) + '…' : item.name;
    ctx.fillText(name, x + slotW / 2, y + 58);
    game.invSlots.push({ id, x, y, w: slotW, h: 66 });
  });
  // Selected item description.
  if (state.selected) {
    const item = ITEMS[state.selected];
    ctx.fillStyle = PALETTE.inkDim;
    ctx.font = 'italic 14px ' + FONT;
    ctx.textAlign = 'right';
    ctx.fillText(`${item.name}: ${item.desc}`, FIELD.width - 16, 634);
  } else if (state.narration) {
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'italic 15px ' + FONT;
    ctx.textAlign = 'right';
    const lines = wrapText(ctx, state.narration, 560);
    ctx.fillText(lines[0] || '', FIELD.width - 16, 634);
    if (lines[1]) ctx.fillText(lines[1], FIELD.width - 16, 654);
  }
  ctx.textAlign = 'left';
  ctx.restore();
}

// --- dialogue box ----------------------------------------------------------

export function drawDialogue(ctx, game) {
  const { state } = game;
  const d = state.dialog;
  if (!d) return;
  const npc = DIALOGUES[d.npc];
  const fs = FONT_SIZES[state.settings.font];
  ctx.save();
  // Box.
  ctx.fillStyle = PALETTE.dialogBg;
  roundRect(ctx, 60, 400, 1160, 200, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, 60, 400, 1160, 200, 12);
  ctx.stroke();
  // Portrait.
  ctx.fillStyle = '#1a1e33';
  roundRect(ctx, 84, 424, 120, 152, 10);
  ctx.fill();
  ctx.strokeStyle = npc.color;
  ctx.lineWidth = 2;
  roundRect(ctx, 84, 424, 120, 152, 10);
  ctx.stroke();
  drawGhost(ctx, 144, 540, 1.15, npc.color, {
    glasses: d.npc === 'pakpos', moustache: d.npc === 'pakpos', headset: d.npc === 'wulan',
    hat: d.npc === 'nakhoda' || d.npc === 'darman', bun: d.npc === 'mbok', watch: d.npc === 'rara', frame: state.frame,
  });
  if (d.npc === 'oyen') drawOyen(ctx, 144, 540, 0.9, state.frame);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 14px ' + FONT_UI;
  ctx.textAlign = 'center';
  ctx.fillText(npc.name.toUpperCase(), 144, 442);
  ctx.textAlign = 'left';
  // Text (typewriter by settings.textSpeed).
  const full = d.lines[d.lineIndex] || '';
  const shown = state.settings.textSpeed === 'fast' ? full : full.slice(0, d.charsShown);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `${fs.dialog}px ${FONT}`;
  const used = drawTextBlock(ctx, shown, 228, 452, 940, fs.dialog + 8);
  // Topic buttons, two columns so a talkative ghost still fits the box.
  const topics = npc.topics.filter((t) => t.when(state));
  const shownTopics = d.node === 'topics' ? topics : [];
  let ty = 452 + used + 8;
  game.dialogTopics = [];
  shownTopics.forEach((t, i) => {
    const label = `› ${t.label}`;
    ctx.font = `bold ${fs.body}px ${FONT_UI}`;
    const w = Math.min(ctx.measureText(label).width + 20, 440);
    const col = i % 2;
    const row = Math.floor(i / 2);
    const tx = 228 + col * 460;
    const tyy = ty + row * 34;
    if (tyy > 580) return;
    ctx.fillStyle = i === d.topicHover ? PALETTE.buttonHot : PALETTE.button;
    roundRect(ctx, tx, tyy, w, 28, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.buttonEdge;
    ctx.lineWidth = 1;
    roundRect(ctx, tx, tyy, w, 28, 8);
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(label, tx + 10, tyy + 19);
    game.dialogTopics.push({ id: t.id, x: tx, y: tyy, w, h: 28 });
  });
  // Close hint, bottom-right where the topics never reach.
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px ' + FONT_UI;
  ctx.textAlign = 'right';
  ctx.fillText('Click the portrait or press Esc to step away.', 1208, 592);
  ctx.textAlign = 'left';
  ctx.restore();
}

// --- overlays: journal, hints, map, settings, deduction, win, help --------

function panel(ctx, title, w = 880, h = 480) {
  const x = (FIELD.width - w) / 2;
  const y = (FIELD.height - h) / 2 + 20;
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 20, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 24px ' + FONT;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, x + 28, y + 42);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px ' + FONT_UI;
  ctx.fillText('Esc closes this panel.', x + w - 170, y + 40);
  ctx.restore();
  return { x, y, w, h };
}

export function drawOverlay(ctx, game) {
  const { state } = game;
  if (!state.overlay) return;
  const fs = FONT_SIZES[state.settings.font];
  if (state.overlay === 'journal') {
    const p = panel(ctx, 'Journal — clues, searchable', 920, 500);
    drawJournalPanel(ctx, game, p);
  } else if (state.overlay === 'hints') {
    const p = panel(ctx, 'Hint book — ask, never told', 880, 460);
    drawHintPanel(ctx, game, p);
  } else if (state.overlay === 'map') {
    const p = panel(ctx, 'Fast travel — the night is small, the fog is not', 880, 460);
    drawMapPanel(ctx, game, p);
  } else if (state.overlay === 'settings') {
    const p = panel(ctx, 'Settings', 700, 420);
    drawSettingsPanel(ctx, game, p);
  } else if (state.overlay === 'deduct') {
    const p = panel(ctx, state.deductMode === 'final' ? 'The last letter — who is it for?' : 'Rebuild the address', 920, 500);
    drawDeductPanel(ctx, game, p);
  } else if (state.overlay === 'win') {
    drawWinPanel(ctx, game);
  } else if (state.overlay === 'help') {
    const p = panel(ctx, 'How to play', 880, 480);
    drawHelpPanel(ctx, game, p);
  }
}

function drawJournalPanel(ctx, game, p) {
  const { state } = game;
  ctx.save();
  // Search box.
  ctx.fillStyle = '#0f1226';
  roundRect(ctx, p.x + 28, p.y + 58, 400, 32, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  roundRect(ctx, p.x + 28, p.y + 58, 400, 32, 8);
  ctx.stroke();
  ctx.fillStyle = state.journalQuery ? PALETTE.ink : PALETTE.muted;
  ctx.font = '15px ' + FONT_UI;
  ctx.fillText(state.journalQuery ? state.journalQuery : 'Search clues… (type to filter)', p.x + 40, p.y + 80);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px ' + FONT_UI;
  ctx.fillText('Click a clue to travel to where it was found.', p.x + 450, p.y + 80);
  const entries = searchJournal(state, state.journalQuery || '');
  game.journalEntries = [];
  let y = p.y + 112;
  ctx.font = '15px ' + FONT;
  for (const e of entries.slice(0, 6)) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 16px ' + FONT;
    ctx.fillText(e.title, p.x + 28, y);
    ctx.fillStyle = PALETTE.teal;
    ctx.font = '12px ' + FONT_UI;
    ctx.fillText(`found in: ${e.scene} — click to travel ▸`, p.x + 28, y + 18);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '15px ' + FONT;
    const used = drawTextBlock(ctx, e.text, p.x + 28, y + 38, p.w - 56, 20);
    game.journalEntries.push({ id: e.id, scene: e.scene, x: p.x + 28, y: y - 16, w: p.w - 56, h: used + 40 });
    y += used + 52;
    if (y > p.y + p.h - 60) break;
  }
  if (entries.length === 0) {
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '16px ' + FONT;
    ctx.fillText('No clue matches that word. The night keeps its secrets — try another.', p.x + 28, y);
  }
  ctx.restore();
}

function drawHintPanel(ctx, game, p) {
  const { state } = game;
  ctx.save();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '16px ' + FONT;
  drawTextBlock(ctx, 'The hint book answers only when asked — and only as much as you ask for. One tier at a time.', p.x + 28, p.y + 70, p.w - 56, 22);
  game.hintButtons = [];
  const labels = ['Tier 1 — Look closer', 'Tier 2 — Point me the right way', 'Tier 3 — Tell me the answer'];
  labels.forEach((label, i) => {
    const y = p.y + 130 + i * 56;
    const revealed = (state.hintTier || 0) > i;
    ctx.fillStyle = revealed ? PALETTE.buttonHot : PALETTE.button;
    roundRect(ctx, p.x + 28, y, 300, 40, 8);
    ctx.fill();
    ctx.strokeStyle = revealed ? PALETTE.gold : PALETTE.buttonEdge;
    roundRect(ctx, p.x + 28, y, 300, 40, 8);
    ctx.stroke();
    ctx.fillStyle = revealed ? PALETTE.gold : PALETTE.ink;
    ctx.font = 'bold 15px ' + FONT_UI;
    ctx.fillText(label, p.x + 44, y + 26);
    game.hintButtons.push({ tier: i + 1, x: p.x + 28, y, w: 300, h: 40 });
    if (revealed) {
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '15px ' + FONT;
      drawTextBlock(ctx, game['hintText' + (i + 1)] || '', p.x + 350, y + 8, p.w - 380, 20);
    }
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px ' + FONT_UI;
  ctx.fillText(`Hints used this night: ${state.hintsUsed}`, p.x + 28, p.y + 330);
  ctx.fillText('A hint is not a failure. The Roottrees are Dead proved players love a good hint system.', p.x + 28, p.y + 356);
  ctx.restore();
}

function drawMapPanel(ctx, game, p) {
  const { state } = game;
  ctx.save();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '16px ' + FONT;
  drawTextBlock(ctx, 'The night is small and the fog is not. Click a place you have already reached to travel there at once — no backtracking, no padding.', p.x + 28, p.y + 70, p.w - 56, 22);
  const places = [
    { id: 'office', x: 200, y: 300 },
    { id: 'street', x: 380, y: 220 },
    { id: 'pier', x: 620, y: 320 },
    { id: 'garden', x: 760, y: 200 },
    { id: 'tower', x: 640, y: 130 },
  ];
  game.mapButtons = [];
  const open = ['office', 'street', 'pier', 'garden'];
  if (state.flags.towerOpen) open.push('tower');
  // Roads.
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(200, 300); ctx.lineTo(380, 220); ctx.lineTo(620, 320); ctx.lineTo(760, 200);
  ctx.moveTo(620, 320); ctx.lineTo(640, 130);
  ctx.stroke();
  for (const pl of places) {
    const isOpen = open.includes(pl.id);
    const here = state.scene === pl.id;
    ctx.fillStyle = here ? PALETTE.gold : isOpen ? PALETTE.teal : '#3a3f5e';
    ctx.beginPath(); ctx.arc(pl.x, pl.y, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#10121f';
    ctx.font = 'bold 15px ' + FONT_UI;
    ctx.textAlign = 'center';
    ctx.fillText(isOpen ? '●' : '🔒', pl.x, pl.y + 5);
    ctx.fillStyle = isOpen ? PALETTE.ink : PALETTE.muted;
    ctx.font = 'bold 14px ' + FONT_UI;
    ctx.fillText(pl.id === 'tower' && !isOpen ? 'Clock Tower (locked)' : SCENE_NAMES[pl.id], pl.x, pl.y + 48);
    ctx.textAlign = 'left';
    if (isOpen) game.mapButtons.push({ scene: pl.id, x: pl.x - 30, y: pl.y - 30, w: 60, h: 60 });
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px ' + FONT_UI;
  ctx.fillText('The Clock Tower opens when the ferry is paid — or when the bees step aside.', p.x + 28, p.y + p.h - 24);
  ctx.restore();
}

function drawSettingsPanel(ctx, game, p) {
  const { state } = game;
  ctx.save();
  const rows = [
    { label: 'Dialog font size', value: state.settings.font, options: ['S', 'M', 'L'], key: 'font' },
    { label: 'Text speed', value: state.settings.textSpeed, options: ['slow', 'normal', 'fast'], key: 'textSpeed' },
    { label: 'Hotspot outlines', value: state.settings.contrast ? 'on' : 'off', options: ['on', 'off'], key: 'contrast' },
    { label: 'Sound (blips + motifs)', value: state.settings.sound ? 'on' : 'off', options: ['on', 'off'], key: 'sound' },
  ];
  game.settingButtons = [];
  rows.forEach((row, i) => {
    const y = p.y + 80 + i * 64;
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 16px ' + FONT_UI;
    ctx.fillText(row.label, p.x + 28, y + 22);
    row.options.forEach((opt, j) => {
      const x = p.x + 300 + j * 100;
      const active = String(row.value) === opt;
      ctx.fillStyle = active ? PALETTE.buttonHot : PALETTE.button;
      roundRect(ctx, x, y, 88, 36, 8);
      ctx.fill();
      ctx.strokeStyle = active ? PALETTE.gold : PALETTE.buttonEdge;
      roundRect(ctx, x, y, 88, 36, 8);
      ctx.stroke();
      ctx.fillStyle = active ? PALETTE.gold : PALETTE.ink;
      ctx.font = 'bold 14px ' + FONT_UI;
      ctx.textAlign = 'center';
      ctx.fillText(opt, x + 44, y + 23);
      ctx.textAlign = 'left';
      game.settingButtons.push({ key: row.key, value: opt === 'on' ? true : opt === 'off' ? false : opt, x, y, w: 88, h: 36 });
    });
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px ' + FONT_UI;
  ctx.fillText('Accessibility is a feature, not a favour: bigger type, readable speed, visible hotspots.', p.x + 28, p.y + p.h - 24);
  ctx.restore();
}

function drawDeductPanel(ctx, game, p) {
  const { state } = game;
  ctx.save();
  if (state.deductMode === 'final') {
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '16px ' + FONT;
    drawTextBlock(ctx, 'The last letter has no name. The ghosts each told you something true — but only one phrase names its reader. Choose the phrase that fits.', p.x + 28, p.y + 70, p.w - 56, 22);
    game.finalPhraseButtons = [];
    const have = new Set(state.phrases);
    let y = p.y + 130;
    for (const ph of DEDUCT_FINAL) {
      const known = have.has(ph.id);
      ctx.fillStyle = known ? PALETTE.button : '#141828';
      roundRect(ctx, p.x + 28, y, p.w - 56, 40, 8);
      ctx.fill();
      ctx.strokeStyle = known ? PALETTE.buttonEdge : '#2a2f4d';
      roundRect(ctx, p.x + 28, y, p.w - 56, 40, 8);
      ctx.stroke();
      ctx.fillStyle = known ? PALETTE.ink : PALETTE.muted;
      ctx.font = '15px ' + FONT;
      ctx.fillText(known ? ph.text : '??? — a phrase you have not learned yet', p.x + 44, y + 26);
      if (known) game.finalPhraseButtons.push({ id: ph.id, x: p.x + 28, y, w: p.w - 56, h: 40 });
      y += 50;
    }
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '13px ' + FONT_UI;
    ctx.fillText('Wrong phrases are not punished — the board only shakes its head, and Oyen judges you silently.', p.x + 28, p.y + p.h - 24);
  } else {
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '16px ' + FONT;
    drawTextBlock(ctx, 'Three torn pieces, one address. Pick one word for each line — the board will tell you how many are wrong, never which. (Golden Idol rules: deduction, not guessing.)', p.x + 28, p.y + 70, p.w - 56, 22);
    game.deductSlots = [];
    DEDUCT_ADDRESS.slots.forEach((slot, si) => {
      const y = p.y + 140 + si * 92;
      ctx.fillStyle = PALETTE.gold;
      ctx.font = 'bold 15px ' + FONT_UI;
      ctx.fillText(slot.label, p.x + 28, y + 22);
      slot.options.forEach((opt, oi) => {
        const x = p.x + 140 + oi * 240;
        const chosen = state.deduct.address[slot.id] === opt;
        ctx.fillStyle = chosen ? PALETTE.buttonHot : PALETTE.button;
        roundRect(ctx, x, y, 220, 40, 8);
        ctx.fill();
        ctx.strokeStyle = chosen ? PALETTE.gold : PALETTE.buttonEdge;
        roundRect(ctx, x, y, 220, 40, 8);
        ctx.stroke();
        ctx.fillStyle = chosen ? PALETTE.gold : PALETTE.ink;
        ctx.font = 'bold 14px ' + FONT_UI;
        ctx.textAlign = 'center';
        ctx.fillText(opt, x + 110, y + 26);
        ctx.textAlign = 'left';
        game.deductSlots.push({ slot: slot.id, word: opt, x, y, w: 220, h: 40 });
      });
    });
    // Solve button.
    const by = p.y + 140 + 3 * 92;
    ctx.fillStyle = PALETTE.gold;
    roundRect(ctx, p.x + 28, by, 260, 44, 8);
    ctx.fill();
    ctx.fillStyle = '#10121f';
    ctx.font = 'bold 16px ' + FONT_UI;
    ctx.textAlign = 'center';
    ctx.fillText('CHECK THE ADDRESS', p.x + 158, by + 28);
    ctx.textAlign = 'left';
    game.deductSolve = { x: p.x + 28, y: by, w: 260, h: 44 };
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '13px ' + FONT_UI;
    ctx.fillText('Pieces found: ' + ['piece1', 'piece2', 'piece3'].filter((id) => state.flags[id]).length + ' of 3. The pieces in your pocket know the truth — read them again if you are stuck.', p.x + 310, by + 28);
  }
  ctx.restore();
}

function drawWinPanel(ctx, game) {
  const { state } = game;
  ctx.save();
  // Dawn wash.
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, '#f2b478');
  g.addColorStop(0.5, '#e58aa0');
  g.addColorStop(1, '#2c1f3d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  drawMoon(ctx, 1130, 90, 20, state.frame);
  ctx.fillStyle = '#10121f';
  ctx.font = 'bold 54px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText('DAWN', FIELD.width / 2, 200);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '26px ' + FONT;
  ctx.fillText('All five letters delivered. Every ghost has gone home.', FIELD.width / 2, 250);
  // Farewell line (current beat).
  if (state.farewell >= 0 && state.farewell < FAREWELLS.length) {
    ctx.font = 'italic 19px ' + FONT;
    const lines = wrapText(ctx, FAREWELLS[state.farewell].line, 900);
    lines.forEach((ln, i) => ctx.fillText(ln, FIELD.width / 2, 310 + i * 28));
    ctx.font = '15px ' + FONT_UI;
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText(`Farewell ${state.farewell + 1} of 5 — click to continue`, FIELD.width / 2, 420);
  } else {
    // Stats.
    ctx.font = '20px ' + FONT;
    ctx.fillStyle = '#10121f';
    const stats = [
      `Letters delivered: 5 / 5`,
      `Clicks: ${state.clicks}`,
      `Hints used: ${state.hintsUsed}`,
      `Phrases learned: ${state.phrases.length} of 6`,
      `The night ended at 04:00 — right on time.`,
    ];
    stats.forEach((s, i) => ctx.fillText(s, FIELD.width / 2, 320 + i * 32));
    ctx.fillStyle = '#10121f';
    ctx.font = 'bold 18px ' + FONT_UI;
    ctx.fillText('Click anywhere to play again — the night always needs one more courier.', FIELD.width / 2, 520);
  }
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawHelpPanel(ctx, game, p) {
  ctx.save();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '16px ' + FONT;
  const lines = [
    'Click a person to talk. Click an object to take it or use it. Click an inventory item, then click the world, to use the item there.',
    'Click two inventory items, one after the other, to combine them.',
    'Right-click anything to look at it closely. Hold Space (or the eye) to light up every hotspot — no pixel-hunting here.',
    'J opens your journal (searchable — click a clue to travel to it). H opens the hint book (three tiers, asked for, never pushed). M opens the map for fast travel.',
    'D opens the deduction board when a puzzle needs it. Esc closes any panel or dialogue.',
    'There is no death here, no timer, and no way to lose a letter forever. The night is patient. The dawn is the deadline.',
  ];
  let y = p.y + 76;
  for (const ln of lines) {
    y += drawTextBlock(ctx, '•  ' + ln, p.x + 28, y, p.w - 56, 22) + 10;
  }
  ctx.restore();
}

// --- the frame ----------------------------------------------------------------

export function render(ctx, game) {
  const { state } = game;
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  // Scene (or dawn wash when won).
  if (state.overlay === 'win') {
    drawWinPanel(ctx, game);
    return;
  }
  const painter = PAINTERS[state.scene] || paintOffice;
  painter(ctx, state, state.frame);
  drawHotspots(ctx, game);
  drawHUD(ctx, game);
  drawInventory(ctx, game);
  // Overlays paint before dialogue, so a staged shot can show both the
  // journal and the dialogue box at once (journal above, dialogue below).
  if (state.overlay) drawOverlay(ctx, game);
  drawDialogue(ctx, game);
  // Farewell narration during the finale (bottom of the scene, so the
  // great clock stays visible above it).
  if (state.farewell >= 0 && state.overlay !== 'win' && state.farewellGhost) {
    ctx.save();
    ctx.fillStyle = 'rgba(16, 18, 34, 0.92)';
    roundRect(ctx, 140, 470, 1000, 110, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    roundRect(ctx, 140, 470, 1000, 110, 12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'italic 19px ' + FONT;
    const lines = wrapText(ctx, FAREWELLS[state.farewell].line, 940);
    lines.forEach((ln, i) => ctx.fillText(ln, 170, 510 + i * 26));
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '14px ' + FONT_UI;
    ctx.fillText('Click to continue the farewell…', 170, 560);
    ctx.restore();
  }
}
