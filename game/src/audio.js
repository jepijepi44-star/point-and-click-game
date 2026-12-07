// audio.js — tiny WebAudio chimes, synthesized in code (no sound files).
// Everything is optional: the game starts muted until the first click, and
// the M key or the mute button toggles it.

let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function audioContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function unlockAudio() {
  const ac = audioContext();
  if (ac && ac.state === 'suspended') void ac.resume();
}

function tone(freq, startAt, duration, type = 'sine', volume = 0.12) {
  if (muted) return;
  const ac = audioContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ac.currentTime + startAt);
  gain.gain.linearRampToValueAtTime(volume, ac.currentTime + startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + startAt + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + startAt);
  osc.stop(ac.currentTime + startAt + duration + 0.05);
}

export function playPickup() {
  tone(660, 0, 0.18, 'triangle');
  tone(880, 0.09, 0.22, 'triangle');
}

export function playClick() {
  tone(440, 0, 0.08, 'sine', 0.07);
}

export function playLocked() {
  tone(180, 0, 0.16, 'square', 0.06);
  tone(140, 0.12, 0.2, 'square', 0.06);
}

export function playUnlock() {
  tone(523, 0, 0.15, 'triangle');
  tone(659, 0.1, 0.15, 'triangle');
  tone(784, 0.2, 0.3, 'triangle');
}

export function playWin() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.13, 0.4, 'triangle', 0.11));
}
