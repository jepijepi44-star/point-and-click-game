// main.js — boots the game, runs the loop, walks Mira, and resolves every
// hotspot interaction. This is the puzzle logic: the five-step chain from a
// shiny shell to a lit lighthouse, with an NPC who remembers what you did.

import { CANVAS_HEIGHT, CANVAS_WIDTH, GROUND_Y, WALK_MAX_X, WALK_MIN_X, WALK_SPEED } from './config.js';
import { addItem, awardStep, createInitialState, hasItem, removeItem, starsForTime } from './state.js';
import { gullLine, hotspotById } from './world.js';
import { advanceDialogue, completeDialogueInstantly, dialogueIsComplete, hideDialogue, showDialogue } from './dialogue.js';
import { slotAt } from './inventory.js';
import { buttonAt, canvasPoint, createView, hotspotAt, updateHover } from './input.js';
import { renderGame } from './render.js';
import { playClick, playLocked, playPickup, playUnlock, playWin, toggleMute, unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
let state = createInitialState();
const view = createView();
let lastTime = performance.now();

applyScreenshotPreset(state);

function applyScreenshotPreset(nextState) {
  const scene = new URLSearchParams(window.location.search).get('scene');
  if (scene === 'mid') {
    nextState.phase = 'playing';
    nextState.startedAt = performance.now() - 150000;
    nextState.score = 150;
    nextState.moves = 9;
    nextState.mira.x = 700;
    nextState.flags.shellGiven = true;
    nextState.flags.gullMet = true;
    nextState.flags.hasOil = true;
    nextState.inventory = ['matchbox', 'oil'];
    showDialogue(nextState, 'Old Gull', gullLine(nextState.flags));
    nextState.dialogue.shownChars = nextState.dialogue.line.length;
  } else if (scene === 'end') {
    nextState.phase = 'won';
    nextState.elapsedSeconds = 210;
    nextState.score = 500;
    nextState.moves = 14;
    nextState.winStars = 3;
    nextState.flags = {
      hasShell: false, shellGiven: true, hasOil: true, chestOpen: true,
      hasKey: true, doorOpen: true, lanternLit: true, gullMet: true,
    };
    nextState.inventory = ['matchbox', 'key'];
    nextState.mira.x = 960;
  }
}

function setToast(text, seconds = 2.5) {
  state.toast = text;
  state.toastUntil = view.time + seconds;
}

function startGame() {
  state.phase = 'playing';
  state.startedAt = performance.now();
  showDialogue(state, 'Mira', 'The lighthouse has been dark for years. Tonight, I light it — or the ships will not come home.');
  playClick();
}

function restartGame() {
  state = createInitialState();
  state.phase = 'playing';
  state.startedAt = performance.now();
  showDialogue(state, 'Mira', 'Again, from the top. The gull is waiting, and so is the tide.');
}

function walkTo(x) {
  state.mira.targetX = Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, x));
  state.mira.facing = state.mira.targetX >= state.mira.x ? 1 : -1;
  state.mira.walking = true;
}

function arriveAndInteract() {
  const id = state.pendingInteraction;
  state.pendingInteraction = null;
  if (id) interactHotspot(id);
}

function interactHotspot(id) {
  const f = state.flags;
  state.moves += 1;
  if (id === 'tidepool') {
    if (!f.hasShell && !f.shellGiven) {
      f.hasShell = true;
      addItem(state, 'shell');
      awardStep(state, 'shell');
      playPickup();
      showDialogue(state, 'Mira', 'A shiny shell, still warm from the tide. The gull keeps staring at it…');
    } else {
      showDialogue(state, 'Mira', 'The pool is empty now — only moonlight and small crabs.');
    }
    return;
  }
  if (id === 'gull') {
    if (hasItem(state, 'shell') && !f.shellGiven) {
      f.shellGiven = true;
      removeItem(state, 'shell');
      addItem(state, 'oil');
      f.hasOil = true;
      awardStep(state, 'gull');
      playPickup();
      showDialogue(state, 'Old Gull', 'Gull: "A fair trade, little keeper! Take my oil can — I hoarded it for years."');
    } else {
      f.gullMet = true;
      showDialogue(state, 'Old Gull', gullLine(f));
    }
    return;
  }
  if (id === 'chest') {
    if (f.chestOpen) {
      showDialogue(state, 'Mira', 'Empty now. The key is already in my pocket.');
      return;
    }
    if (state.selectedItem === 'oil' || hasItem(state, 'oil')) {
      f.chestOpen = true;
      addItem(state, 'key');
      f.hasKey = true;
      awardStep(state, 'chest');
      playUnlock();
      showDialogue(state, 'Mira', 'The oil sings the hinges open! Inside: a brass key with star-shaped teeth.');
    } else {
      playLocked();
      showDialogue(state, 'Mira', 'Rusted shut. The hinges scream when I pull. This needs oil.');
    }
    return;
  }
  if (id === 'door') {
    if (f.doorOpen) {
      showDialogue(state, 'Mira', 'The door stands open. The stairs wind up to the lantern room.');
      return;
    }
    if (state.selectedItem === 'key' || hasItem(state, 'key')) {
      f.doorOpen = true;
      awardStep(state, 'door');
      playUnlock();
      showDialogue(state, 'Mira', 'The star key turns! The door swings open on the dark stair.');
    } else {
      playLocked();
      showDialogue(state, 'Mira', 'Locked. The keyhole is shaped like a brass star.');
    }
    return;
  }
  if (id === 'lantern') {
    if (!f.doorOpen) {
      showDialogue(state, 'Mira', 'Too high to reach from down here. I need to get inside first.');
      return;
    }
    if (f.lanternLit) return;
    if (hasItem(state, 'matchbox')) {
      f.lanternLit = true;
      awardStep(state, 'lantern');
      state.phase = 'won';
      state.winStars = starsForTime(state.elapsedSeconds);
      playWin();
      hideDialogue(state);
    } else {
      showDialogue(state, 'Mira', 'The great lamp waits for a flame — and I have no matches left.');
    }
  }
}

function handleClick(point) {
  unlockAudio();
  if (state.phase === 'title') {
    if (buttonAt(point, state) === 'begin') startGame();
    return;
  }
  if (state.phase === 'won') {
    if (buttonAt(point, state) === 'again') restartGame();
    return;
  }
  if (buttonAt(point, state) === 'mute') {
    const nowMuted = toggleMute();
    setToast(nowMuted ? 'Sound off' : 'Sound on');
    return;
  }
  // A click on a hotspot or an inventory slot always acts, even while a
  // dialogue line is still typing — completing the line must never eat a
  // player's move. Only a click on empty ground or the dialogue bar itself
  // first finishes the line.
  const slot = slotAt(state, point.x, point.y);
  if (slot) {
    if (state.dialogue.visible) completeDialogueInstantly(state);
    state.selectedItem = state.selectedItem === slot.id ? null : slot.id;
    playClick();
    return;
  }
  const hotspot = hotspotAt(point.x, point.y);
  if (hotspot) {
    if (state.dialogue.visible) hideDialogue(state);
    walkTo(hotspot.groundX);
    state.pendingInteraction = hotspot.id;
    return;
  }
  if (state.dialogue.visible && !dialogueIsComplete(state)) {
    completeDialogueInstantly(state);
    return;
  }
  if (state.dialogue.visible && dialogueIsComplete(state)) hideDialogue(state);
  walkTo(point.x);
  state.pendingInteraction = null;
}

function handleKey(event) {
  if (event.key === 'm' || event.key === 'M') {
    toggleMute();
    return;
  }
  if (event.key === 'Escape') {
    state.selectedItem = null;
    hideDialogue(state);
    return;
  }
  if (event.key === 'r' || event.key === 'R') {
    if (state.phase === 'won') restartGame();
    return;
  }
  if (event.key === 'Enter' && state.phase === 'title') {
    startGame();
    return;
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    const dir = event.key === 'ArrowLeft' ? -1 : 1;
    walkTo(state.mira.x + dir * 120);
  }
}

function update(dt) {
  view.time += dt;
  if (state.phase === 'playing') {
    state.elapsedSeconds = (performance.now() - state.startedAt) / 1000;
    advanceDialogue(state, dt);
  }
  const m = state.mira;
  if (m.walking && m.targetX !== null) {
    const dx = m.targetX - m.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      m.x = m.targetX;
      m.walking = false;
      m.targetX = null;
      arriveAndInteract();
    } else {
      m.x += Math.sign(dx) * step;
      m.facing = Math.sign(dx);
    }
  }
  if (state.phase === 'won') state.beamSweep = view.time;
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  renderGame(ctx, state, view);
  requestAnimationFrame(frame);
}

function resizeCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS_WIDTH, window.innerHeight / CANVAS_HEIGHT);
  canvas.style.width = `${CANVAS_WIDTH * scale}px`;
  canvas.style.height = `${CANVAS_HEIGHT * scale}px`;
}

canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
// Read-only handle for automated play-testing (never used by the game itself).
window.__miraGame = {
  getState: () => ({
    phase: state.phase,
    score: state.score,
    moves: state.moves,
    inventory: [...state.inventory],
    flags: { ...state.flags },
    miraX: Math.round(state.mira.x),
    dialogue: state.dialogue.visible ? state.dialogue.line : '',
  }),
};
canvas.addEventListener('pointermove', (e) => updateHover(canvas, view, state, canvasPoint(canvas, e)));
canvas.addEventListener('pointerdown', (e) => handleClick(canvasPoint(canvas, e)));
window.addEventListener('keydown', handleKey);
window.addEventListener('resize', resizeCanvas);
resizeCanvas();
statusEl.textContent = 'Mira and the Midnight Lighthouse: click to walk, click glowing things to use them.';
requestAnimationFrame(frame);
