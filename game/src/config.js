// config.js — every constant the lighthouse game shares: canvas size,
// colours, timings and the puzzle's point values. No logic lives here.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const GROUND_Y = 612;
export const WALK_SPEED = 260; // pixels per second
export const WALK_MIN_X = 70;
export const WALK_MAX_X = 1210;

export const COLORS = {
  skyTop: '#0b1030',
  skyMid: '#1b2a52',
  skyLow: '#3a4a7a',
  sea: '#14324a',
  seaLight: '#1e4a66',
  cliff: '#2c2438',
  cliffLight: '#453a56',
  lighthouseWhite: '#f2ead8',
  lighthouseRed: '#b8452f',
  doorWood: '#6b4423',
  chestWood: '#7a4a22',
  gold: '#f2c14e',
  amber: '#ffb347',
  dialogueBg: 'rgba(12, 16, 38, 0.92)',
  dialogueBorder: '#f2c14e',
  inventoryBg: 'rgba(12, 16, 38, 0.88)',
  text: '#f5efe0',
  textDim: '#b9c2d8',
};

export const POINTS = {
  shell: 50,
  gull: 100,
  chest: 100,
  door: 100,
  lantern: 150,
};

export const STAR_THRESHOLDS_SECONDS = {
  threeStars: 240,
  twoStars: 420,
};
