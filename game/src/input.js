// input.js — mouse, touch and keyboard input: hover detection, cursor
// feedback, click-to-walk, inventory selection, and the keyboard shortcuts.
// Input never changes puzzle flags directly; it calls back into main.js.

import { HOTSPOTS } from './world.js';
import { slotAt } from './inventory.js';

export function createView() {
  return {
    time: 0,
    hoveredHotspot: null,
    hoveredSlot: null,
    mouseX: 0,
    mouseY: 0,
  };
}

export function hotspotAt(px, py) {
  return HOTSPOTS.find((h) => {
    const dx = px - h.x;
    const dy = py - h.y;
    return dx * dx + dy * dy <= h.r * h.r;
  }) ?? null;
}

// Convert a pointer event to canvas coordinates (the canvas is scaled to fit).
export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

export function updateHover(canvas, view, state, point) {
  view.mouseX = point.x;
  view.mouseY = point.y;
  if (state.phase !== 'playing') {
    view.hoveredHotspot = null;
    view.hoveredSlot = null;
    canvas.style.cursor = 'default';
    return;
  }
  view.hoveredSlot = slotAt(state, point.x, point.y);
  view.hoveredHotspot = view.hoveredSlot ? null : hotspotAt(point.x, point.y);
  canvas.style.cursor = view.hoveredHotspot || view.hoveredSlot ? 'pointer' : 'default';
}

// Buttons drawn on the canvas (title Begin, win Play again, mute, restart).
export function buttonAt(point, state) {
  const cx = 640;
  if (state.phase === 'title') {
    if (point.x >= cx - 130 && point.x <= cx + 130 && point.y >= 400 && point.y <= 458) return 'begin';
  }
  if (state.phase === 'won') {
    if (point.x >= cx - 110 && point.x <= cx + 110 && point.y >= 420 && point.y <= 474) return 'again';
  }
  if (point.x >= 1170 && point.x <= 1264 && point.y >= 12 && point.y <= 36) return 'mute';
  return null;
}
