// state.js — the single source of truth for a play session: flags for the
// puzzle chain, inventory, score, timer, Mira's position and the win state.
// Nothing here draws or listens; other modules read and change it.

import { POINTS, STAR_THRESHOLDS_SECONDS } from './config.js';

export function createInitialState() {
  return {
    phase: 'title', // 'title' | 'playing' | 'won'
    startedAt: 0,
    elapsedSeconds: 0,
    score: 0,
    moves: 0,
    mira: { x: 180, y: 612, targetX: null, walking: false, facing: 1, step: 0 },
    flags: {
      hasShell: false,
      shellGiven: false,
      hasOil: false,
      chestOpen: false,
      hasKey: false,
      doorOpen: false,
      lanternLit: false,
      gullMet: false,
    },
    inventory: ['matchbox'], // item ids, in the order picked up
    selectedItem: null, // item id the player picked from the strip, or null
    dialogue: {
      speaker: '',
      line: '',
      visible: false,
      shownChars: 0,
    },
    pendingInteraction: null, // hotspot id Mira is walking to, or null
    beamSweep: 0, // lighthouse beam angle once lit
    toast: '',
    toastUntil: 0,
  };
}

// Apply a named puzzle step: award its points once and mark the flag.
export function awardStep(state, stepName) {
  const points = POINTS[stepName] ?? 0;
  state.score += points;
  return points;
}

export function starsForTime(elapsedSeconds) {
  if (elapsedSeconds <= STAR_THRESHOLDS_SECONDS.threeStars) return 3;
  if (elapsedSeconds <= STAR_THRESHOLDS_SECONDS.twoStars) return 2;
  return 1;
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function addItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}
