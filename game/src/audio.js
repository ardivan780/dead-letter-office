// Sound without assets: every blip and motif is a WebAudio oscillator, so
// the game ships no audio files and needs no network. Each character has a
// blip pitch of their own, so dialogue sounds like the person speaking it.
// All sound is optional, mutable, and starts only after the player's first
// click (browsers require a gesture before audio).
let ctx = null;
let motifTimer = null;
let motifNotes = null;
let motifStep = 0;

function audioContext() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

export function ensureAudio(enabled) {
  if (!enabled) return;
  const ac = audioContext();
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
}

export function blip(enabled, pitch, duration = 0.07) {
  if (!enabled) return;
  const ac = audioContext();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = pitch;
    gain.gain.setValueAtTime(0.05, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + duration);
  } catch { /* sound is a garnish, never an error */ }
}

export function thunk(enabled) {
  if (!enabled) return;
  const ac = audioContext();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(60, ac.currentTime + 0.12);
    gain.gain.setValueAtTime(0.12, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + 0.15);
  } catch { /* sound is a garnish, never an error */ }
}

// One short motif per scene, looped softly: three notes, different keys.
const MOTIFS = {
  office: [262, 330, 392],
  street: [220, 262, 330],
  pier: [196, 247, 294],
  garden: [247, 294, 370],
  tower: [175, 220, 262],
};

export function startMotif(enabled, sceneId) {
  stopMotif();
  if (!enabled) return;
  const ac = audioContext();
  if (!ac) return;
  motifNotes = MOTIFS[sceneId] || MOTIFS.office;
  motifStep = 0;
  motifTimer = window.setInterval(() => {
    const note = motifNotes[motifStep % motifNotes.length];
    motifStep += 1;
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.value = note;
      gain.gain.setValueAtTime(0.02, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 1.4);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + 1.5);
    } catch { /* sound is a garnish, never an error */ }
  }, 1500);
}

export function stopMotif() {
  if (motifTimer !== null) {
    window.clearInterval(motifTimer);
    motifTimer = null;
  }
}
