// Input: every pointer and key goes through here. The router decides, in
// order: win screen, open overlay, open dialogue, HUD buttons, inventory,
// hotspots, empty scene. Right-click always looks. Nothing is ever silent:
// a click that does nothing useful still gets a line of narration.
import { SCENE_NAMES } from './config.js';
import { SCENE_DATA, visibleHotspots } from './scenes.js';
import { DIALOGUES } from './dialogues.js';
import { combineItems, useItemOn, clickHotspot, checkAddress, checkFinal, deliverFinalLetter, FAREWELLS } from './puzzles.js';
import { hintFor, hintStep } from './hints.js';
import { hasItem } from './state.js';

function inRect(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function narrate(game, text) {
  game.state.narration = text;
  game.state.narrationUntil = game.state.frame + 360;
}

export function travelTo(game, sceneId) {
  const state = game.state;
  state.scene = sceneId;
  state.dialog = null;
  state.overlay = null;
  state.selected = null;
  narrate(game, `${SCENE_NAMES[sceneId]}. ${state.scene === 'tower' ? 'The great clock ticks once, as if remembering how.' : ''}`);
  if (game.onTravel) game.onTravel(sceneId);
}

export function openDialog(game, npcId) {
  const state = game.state;
  const npc = DIALOGUES[npcId];
  if (!npc) return;
  state.dialog = { npc: npcId, node: 'topics', lineIndex: 0, lines: npc.greeting(state), charsShown: 0, topicHover: -1 };
  state.selected = null;
  if (npcId === 'pakpos') state.flags.metPakPos = true;
  if (npcId === 'nakhoda') state.flags.talkedNakhoda = true;
  if (npcId === 'mbok') state.flags.talkedMbok = true;
  if (game.onDialog) game.onDialog(npcId);
}

function closeDialog(game) {
  game.state.dialog = null;
}

// --- the click router ------------------------------------------------------

export function handlePointer(game, x, y, button) {
  const state = game.state;
  state.clicks += 1;
  if (game.onFirstGesture) game.onFirstGesture();

  // 1. Win screen: advance farewells, then restart.
  if (state.overlay === 'win') {
    if (state.farewell >= 0 && state.farewell < FAREWELLS.length - 1) {
      state.farewell += 1;
      state.farewellGhost = FAREWELLS[state.farewell].ghost;
      return;
    }
    if (state.farewell === FAREWELLS.length - 1) {
      state.farewell = -1;
      state.farewellGhost = null;
      return; // stats stay visible; click again to play again
    }
    if (game.onRestart) game.onRestart();
    return;
  }

  // Farewell beats play over the tower scene.
  if (state.farewell >= 0) {
    if (state.farewell < FAREWELLS.length - 1) {
      state.farewell += 1;
      state.farewellGhost = FAREWELLS[state.farewell].ghost;
    } else {
      state.farewell = -1;
      state.farewellGhost = null;
      state.overlay = 'win';
      if (game.onWin) game.onWin();
    }
    return;
  }

  // 2. Open overlay: route to its buttons first.
  if (state.overlay) {
    if (handleOverlayClick(game, x, y)) return;
    // Clicking the dimmed backdrop closes the panel.
    state.overlay = null;
    return;
  }

  // 3. Open dialogue.
  if (state.dialog) {
    if (handleDialogClick(game, x, y)) return;
    // Clicking the dialogue box advances the typewriter / lines.
    if (y >= 400 && y <= 600 && x >= 60 && x <= 1220) {
      advanceDialog(game);
      return;
    }
    closeDialog(game);
    return;
  }

  // 4. HUD buttons.
  if (game.hudButtons) {
    for (const b of game.hudButtons) {
      if (x >= b.x && x <= b.x + (b.w || 100) && y >= 112 && y <= 138) {
        if (b.id === 'deduct') {
          state.deductMode = state.flags.addressSolved || !state.flags.piece1 && !state.flags.piece2 && !state.flags.piece3 ? 'final' : 'address';
          if (!state.flags.piece1 && !state.flags.piece2 && !state.flags.piece3 && !state.flags.addressSolved) {
            narrate(game, 'The deduction board is empty — you need clues first. Three torn pieces of an address are out there, waiting to be found.');
            return;
          }
          state.overlay = 'deduct';
        } else {
          state.overlay = b.id;
          if (b.id === 'hints') {
            state.hintTier = 0;
          }
        }
        return;
      }
    }
  }

  // 5. Inventory slots.
  if (game.invSlots) {
    for (const slot of game.invSlots) {
      if (inRect(x, y, slot)) {
        if (state.selected && state.selected !== slot.id) {
          const res = combineItems(state, state.selected, slot.id);
          narrate(game, res.text);
          if (game.onSound) game.onSound(res.stamp ? 'thunk' : 'blip', 220);
          state.selected = null;
        } else if (state.selected === slot.id) {
          state.selected = null;
        } else {
          state.selected = slot.id;
          narrate(game, '');
        }
        return;
      }
    }
  }

  // 6. Hotspots (right-click = look). Where two hotspots overlap, the
  // smallest one wins: a ghost standing in front of a telephone box must
  // be clickable, not hidden behind the box.
  const hotspots = visibleHotspots(state, state.scene);
  const hits = [];
  for (const h of hotspots) {
    const [hx, hy, hw, hh] = h.rect;
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) hits.push(h);
  }
  hits.sort((a, b) => (a.rect[2] * a.rect[3]) - (b.rect[2] * b.rect[3]));
  for (const h of hits) {
    {
      if (button === 2) {
        narrate(game, h.look);
        return;
      }
      if (state.selected) {
        const res = useItemOn(state, state.selected, state.scene, h.id);
        narrate(game, res.text);
        if (res.openDeduct) {
          state.deductMode = res.openDeduct;
          state.overlay = 'deduct';
        }
        if (res.final) {
          const fin = deliverFinalLetter(state);
          if (fin) narrate(game, fin.text);
        }
        if (game.onSound) game.onSound(res.stamp ? 'thunk' : 'blip', 200);
        state.selected = null;
        afterAction(game);
        return;
      }
      // No item selected: talk, take, act, or look.
      if (h.talk) {
        openDialog(game, h.talk);
        return;
      }
      const res = clickHotspot(state, state.scene, h.id);
      if (res) {
        narrate(game, res.text);
        if (res.openDeduct) {
          state.deductMode = res.openDeduct;
          state.overlay = 'deduct';
        }
        if (res.final) {
          const fin = deliverFinalLetter(state);
          if (fin) narrate(game, fin.text);
        }
        afterAction(game);
        return;
      }
      narrate(game, h.look);
      return;
    }
  }

  // 7. Empty scene click.
  if (button === 2 && state.selected) {
    state.selected = null;
    return;
  }
  if (y > 112 && y < 612) {
    const idle = [
      'Nothing but fog and the sound of your own footsteps.',
      'The night is quiet here. Somewhere, a letter is waiting to be delivered.',
      'You look around. The scene looks back, politely.',
    ];
    narrate(game, idle[state.clicks % idle.length]);
  }
}

function afterAction(game) {
  const state = game.state;
  if (state.flags.won) return;
  // The tower opens by boat or by bees.
  if ((state.flags.boatPaid || state.flags.beesMoved) && !state.flags.towerOpen) {
    state.flags.towerOpen = true;
  }
  if (game.onSave) game.onSave();
}

function advanceDialog(game) {
  const d = game.state.dialog;
  if (!d) return;
  const full = d.lines[d.lineIndex] || '';
  if (d.charsShown < full.length) {
    d.charsShown = full.length;
    return;
  }
  if (d.lineIndex < d.lines.length - 1) {
    d.lineIndex += 1;
    d.charsShown = 0;
    return;
  }
  d.node = 'topics';
  d.lines = DIALOGUES[d.npc].greeting(game.state);
  d.lineIndex = 0;
  d.charsShown = 0;
}

function handleDialogClick(game, x, y) {
  const state = game.state;
  const d = state.dialog;
  // Portrait click closes.
  if (x >= 84 && x <= 204 && y >= 424 && y <= 576) {
    closeDialog(game);
    return true;
  }
  // Topic buttons.
  if (game.dialogTopics) {
    for (const t of game.dialogTopics) {
      if (inRect(x, y, t)) {
        const npc = DIALOGUES[d.npc];
        const topic = npc.topics.find((tt) => tt.id === t.id);
        if (!topic) return true;
        const lines = topic.lines(state);
        if (topic.effect) topic.effect(state);
        d.node = 'lines';
        d.lines = lines;
        d.lineIndex = 0;
        d.charsShown = 0;
        if (game.onSound) game.onSound('blip', npc.blip);
        afterAction(game);
        return true;
      }
    }
  }
  return false;
}

function handleOverlayClick(game, x, y) {
  const state = game.state;
  const ov = state.overlay;
  if (ov === 'journal' && game.journalEntries) {
    for (const e of game.journalEntries) {
      if (inRect(x, y, e)) {
        travelTo(game, e.scene);
        return true;
      }
    }
    return false;
  }
  if (ov === 'hints' && game.hintButtons) {
    for (const b of game.hintButtons) {
      if (inRect(x, y, b)) {
        if ((state.hintTier || 0) < b.tier) {
          state.hintTier = b.tier;
          state.hintsUsed += 1;
          game['hintText' + b.tier] = hintFor(state, b.tier);
          if (game.onSave) game.onSave();
        }
        return true;
      }
    }
    return false;
  }
  if (ov === 'map' && game.mapButtons) {
    for (const b of game.mapButtons) {
      if (inRect(x, y, b)) {
        travelTo(game, b.scene);
        return true;
      }
    }
    return false;
  }
  if (ov === 'settings' && game.settingButtons) {
    for (const b of game.settingButtons) {
      if (inRect(x, y, b)) {
        state.settings[b.key] = b.value;
        if (b.key === 'sound' && game.onSoundToggle) game.onSoundToggle(b.value);
        if (game.onSave) game.onSave();
        return true;
      }
    }
    return false;
  }
  if (ov === 'deduct') {
    if (state.deductMode === 'final' && game.finalPhraseButtons) {
      for (const b of game.finalPhraseButtons) {
        if (inRect(x, y, b)) {
          const res = checkFinal(state, b.id);
          narrate(game, res.text);
          if (res.ok) {
            state.overlay = null;
            if (game.onSound) game.onSound('thunk', 180);
          }
          afterAction(game);
          return true;
        }
      }
      return false;
    }
    if (game.deductSlots) {
      for (const s of game.deductSlots) {
        if (inRect(x, y, s)) {
          state.deduct.address[s.slot] = s.word;
          return true;
        }
      }
    }
    if (game.deductSolve && inRect(x, y, game.deductSolve)) {
      const res = checkAddress(state);
      narrate(game, res.text);
      if (res.ok) {
        state.overlay = null;
        if (game.onSound) game.onSound('thunk', 180);
      }
      afterAction(game);
      return true;
    }
    return false;
  }
  return false;
}

// --- keyboard ---------------------------------------------------------------

export function handleKey(game, key) {
  const state = game.state;
  if (key === 'Escape') {
    if (state.overlay) state.overlay = null;
    else if (state.dialog) closeDialog(game);
    else if (state.selected) state.selected = null;
    return;
  }
  if (key === ' ') {
    game.highlight = !game.highlight;
    return;
  }
  const k = key.toLowerCase();
  if (k === 'j') state.overlay = state.overlay === 'journal' ? null : 'journal';
  if (k === 'h') {
    state.overlay = state.overlay === 'hints' ? null : 'hints';
    state.hintTier = 0;
  }
  if (k === 'm') state.overlay = state.overlay === 'map' ? null : 'map';
  if (k === 'd') {
    state.deductMode = 'address';
    state.overlay = state.overlay === 'deduct' ? null : 'deduct';
  }
  if (k === '?' || (k === '/' && game.shiftKey)) state.overlay = state.overlay === 'help' ? null : 'help';
}
