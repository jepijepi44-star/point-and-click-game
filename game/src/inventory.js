// inventory.js — the inventory strip along the bottom of the screen: its
// layout, hit-testing, selection, and the little drawings for each item.

import { ITEMS } from './world.js';

export const STRIP = { x: 16, y: 668, slot: 56, gap: 10, height: 44 };

export function inventorySlots(state) {
  return state.inventory.map((id, i) => ({
    id,
    item: ITEMS[id],
    x: STRIP.x + i * (STRIP.slot + STRIP.gap),
    y: STRIP.y,
    w: STRIP.slot,
    h: STRIP.height,
  }));
}

export function slotAt(state, px, py) {
  return inventorySlots(state).find(
    (s) => px >= s.x && px <= s.x + s.w && py >= s.y && py <= s.y + s.h,
  ) ?? null;
}

// Draw one item's icon inside its slot. Each icon is a tiny canvas picture.
export function drawItemIcon(ctx, itemId, cx, cy, size) {
  const s = size;
  ctx.save();
  ctx.translate(cx, cy);
  if (itemId === 'matchbox') {
    ctx.fillStyle = '#c94f38';
    ctx.fillRect(-s * 0.42, -s * 0.28, s * 0.84, s * 0.56);
    ctx.fillStyle = '#f5efe0';
    ctx.fillRect(-s * 0.42, -s * 0.28, s * 0.84, s * 0.14);
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(-s * 0.3, s * 0.05, s * 0.6, s * 0.05);
    ctx.fillRect(-s * 0.3, s * 0.16, s * 0.6, s * 0.05);
  } else if (itemId === 'shell') {
    ctx.fillStyle = '#e8b4c8';
    ctx.beginPath();
    ctx.arc(0, s * 0.1, s * 0.36, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b97a9a';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s * 0.12, s * 0.08);
      ctx.lineTo(i * s * 0.16, -s * 0.22);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff2f6';
    ctx.beginPath();
    ctx.arc(-s * 0.1, -s * 0.05, s * 0.08, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'oil') {
    ctx.fillStyle = '#7a9a4d';
    ctx.fillRect(-s * 0.3, -s * 0.2, s * 0.6, s * 0.5);
    ctx.fillStyle = '#5c7a38';
    ctx.fillRect(-s * 0.3, -s * 0.2, s * 0.6, s * 0.12);
    ctx.strokeStyle = '#3c5222';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(s * 0.3, -s * 0.05);
    ctx.lineTo(s * 0.48, -s * 0.3);
    ctx.stroke();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.arc(s * 0.5, -s * 0.32, s * 0.06, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'key') {
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = s * 0.1;
    ctx.beginPath();
    ctx.arc(-s * 0.12, 0, s * 0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.08, 0);
    ctx.lineTo(s * 0.45, 0);
    ctx.moveTo(s * 0.3, 0);
    ctx.lineTo(s * 0.3, s * 0.18);
    ctx.moveTo(s * 0.45, 0);
    ctx.lineTo(s * 0.45, s * 0.18);
    ctx.stroke();
  }
  ctx.restore();
}
