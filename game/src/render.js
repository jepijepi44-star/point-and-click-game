// render.js — paints everything: the night scene, Mira, the hotspots, the
// dialogue bar, the inventory strip, and the title and win overlays.
// All art is drawn in code on the canvas; the game loads no image files.

import { CANVAS_HEIGHT, CANVAS_WIDTH, COLORS, GROUND_Y } from './config.js';
import { HOTSPOTS } from './world.js';
import { drawItemIcon, inventorySlots, STRIP } from './inventory.js';
import { visibleDialogueText } from './dialogue.js';

// Fixed stars, so the sky never twinkles differently between runs.
const STARS = Array.from({ length: 90 }, (_, i) => ({
  x: (i * 137.5) % CANVAS_WIDTH,
  y: (i * 89.3) % 300,
  r: 0.6 + ((i * 7) % 3) * 0.5,
  tw: (i % 5) * 0.7,
}));

function drawSky(ctx, time, lit) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  if (lit) {
    g.addColorStop(0, '#2a3a6e');
    g.addColorStop(0.6, '#7a6a9a');
    g.addColorStop(1, '#e8a06a');
  } else {
    g.addColorStop(0, COLORS.skyTop);
    g.addColorStop(0.55, COLORS.skyMid);
    g.addColorStop(1, COLORS.skyLow);
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  for (const s of STARS) {
    const a = lit ? 0.25 : 0.35 + 0.35 * Math.abs(Math.sin(time * 0.7 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon
  ctx.fillStyle = lit ? '#ffe9b0' : '#f2ead8';
  ctx.beginPath();
  ctx.arc(1050, 90, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lit ? '#e8c88a' : '#d8cbb0';
  ctx.beginPath();
  ctx.arc(1036, 80, 9, 0, Math.PI * 2);
  ctx.arc(1062, 102, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawSea(ctx, time) {
  ctx.fillStyle = COLORS.sea;
  ctx.fillRect(0, 400, 560, 212);
  ctx.strokeStyle = COLORS.seaLight;
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = 420 + row * 44;
    ctx.beginPath();
    for (let x = 0; x <= 560; x += 14) {
      const yy = y + Math.sin(x * 0.02 + time * 1.4 + row * 1.7) * 5;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Moonlight path on the water
  ctx.fillStyle = 'rgba(242, 234, 216, 0.10)';
  ctx.fillRect(980, 400, 130, 212);
}

function drawCliff(ctx) {
  ctx.fillStyle = COLORS.cliff;
  ctx.beginPath();
  ctx.moveTo(0, 612);
  ctx.lineTo(0, 470);
  ctx.quadraticCurveTo(220, 430, 420, 480);
  ctx.quadraticCurveTo(640, 520, 820, 470);
  ctx.lineTo(1280, 470);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.cliffLight;
  ctx.beginPath();
  ctx.moveTo(0, 612);
  ctx.lineTo(0, 560);
  ctx.quadraticCurveTo(300, 520, 560, 560);
  ctx.lineTo(560, 612);
  ctx.closePath();
  ctx.fill();
  // Ground path Mira walks on
  ctx.fillStyle = '#3d3249';
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 108);
  ctx.fillStyle = 'rgba(242, 193, 78, 0.12)';
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 3);
}

function drawTidePool(ctx, time, hasShell) {
  ctx.fillStyle = '#0e2a3d';
  ctx.beginPath();
  ctx.ellipse(150, 648, 78, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e5a74';
  ctx.beginPath();
  ctx.ellipse(150, 646, 66, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  if (hasShell) {
    const glint = 0.5 + 0.5 * Math.sin(time * 3);
    ctx.fillStyle = `rgba(255, 242, 246, ${0.5 + glint * 0.5})`;
    ctx.beginPath();
    ctx.arc(150, 640, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGull(ctx, time, fed) {
  const x = 430;
  const y = 452 + Math.sin(time * 1.2) * 2;
  // Post
  ctx.fillStyle = '#5a4028';
  ctx.fillRect(x - 5, y + 18, 10, 92);
  // Body
  ctx.fillStyle = fed ? '#e8e4da' : '#c9cdd6';
  ctx.beginPath();
  ctx.ellipse(x, y, 26, 17, -0.15, 0, Math.PI * 2);
  ctx.fill();
  // Head + beak
  ctx.beginPath();
  ctx.arc(x + 20, y - 14, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(x + 29, y - 16);
  ctx.lineTo(x + 44, y - 11);
  ctx.lineTo(x + 29, y - 9);
  ctx.closePath();
  ctx.fill();
  // Eye
  ctx.fillStyle = '#14141c';
  ctx.beginPath();
  ctx.arc(x + 23, y - 16, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Wing
  ctx.fillStyle = '#9aa0b0';
  ctx.beginPath();
  ctx.ellipse(x - 4, y + 2, 18, 8, -0.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawChest(ctx, open) {
  const x = 745;
  const y = 612;
  ctx.fillStyle = '#5a3416';
  ctx.fillRect(x - 52, y - 34, 104, 34);
  ctx.fillStyle = COLORS.chestWood;
  ctx.beginPath();
  ctx.ellipse(x, y - 34, 52, 20, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 52, y - 34, 104, 10);
  ctx.fillStyle = '#3a2210';
  ctx.fillRect(x - 6, y - 40, 12, 40);
  if (open) {
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.arc(x, y - 30, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(x, y - 34);
    ctx.rotate(-0.7);
    ctx.fillStyle = COLORS.chestWood;
    ctx.fillRect(-52, -22, 104, 22);
    ctx.restore();
    ctx.fillStyle = 'rgba(242, 193, 78, 0.25)';
    ctx.beginPath();
    ctx.ellipse(x, y - 36, 46, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#8a8f9a';
    ctx.beginPath();
    ctx.arc(x, y - 22, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLighthouse(ctx, state, time) {
  const x = 1015;
  const lit = state.flags.lanternLit;
  const doorOpen = state.flags.doorOpen;
  // Beam, sweeping when lit
  if (lit) {
    const angle = Math.sin(time * 0.5) * 0.5;
    ctx.save();
    ctx.translate(x, 168);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, -520, 0);
    beam.addColorStop(0, 'rgba(255, 200, 90, 0.55)');
    beam.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(-520, -90);
    ctx.lineTo(-520, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Tower
  ctx.fillStyle = COLORS.lighthouseWhite;
  ctx.beginPath();
  ctx.moveTo(x - 58, 560);
  ctx.lineTo(x - 38, 210);
  ctx.lineTo(x + 38, 210);
  ctx.lineTo(x + 58, 560);
  ctx.closePath();
  ctx.fill();
  // Red bands
  ctx.fillStyle = COLORS.lighthouseRed;
  ctx.beginPath();
  ctx.moveTo(x - 52, 470);
  ctx.lineTo(x - 45, 400);
  ctx.lineTo(x + 45, 400);
  ctx.lineTo(x + 52, 470);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 43, 330);
  ctx.lineTo(x - 39, 280);
  ctx.lineTo(x + 39, 280);
  ctx.lineTo(x + 43, 330);
  ctx.closePath();
  ctx.fill();
  // Gallery + lantern room
  ctx.fillStyle = '#2c2438';
  ctx.fillRect(x - 52, 196, 104, 16);
  ctx.fillStyle = lit ? '#ffd76a' : '#1c2438';
  ctx.fillRect(x - 34, 138, 68, 58);
  ctx.strokeStyle = '#2c2438';
  ctx.lineWidth = 4;
  ctx.strokeRect(x - 34, 138, 68, 58);
  ctx.beginPath();
  ctx.moveTo(x - 34, 138);
  ctx.lineTo(x + 34, 138);
  ctx.stroke();
  if (lit) {
    ctx.fillStyle = 'rgba(255, 215, 106, 0.5)';
    ctx.beginPath();
    ctx.arc(x, 168, 52, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#b8452f';
  ctx.beginPath();
  ctx.moveTo(x - 42, 138);
  ctx.lineTo(x, 108);
  ctx.lineTo(x + 42, 138);
  ctx.closePath();
  ctx.fill();
  // Door
  if (doorOpen) {
    ctx.fillStyle = '#120c08';
    ctx.fillRect(x - 30, 486, 60, 74);
    ctx.fillStyle = 'rgba(255, 200, 90, 0.35)';
    ctx.fillRect(x - 30, 486, 60, 74);
    ctx.fillStyle = COLORS.doorWood;
    ctx.save();
    ctx.translate(x - 30, 486);
    ctx.rotate(0.5);
    ctx.fillRect(0, 0, 26, 74);
    ctx.restore();
  } else {
    ctx.fillStyle = COLORS.doorWood;
    ctx.beginPath();
    ctx.moveTo(x - 30, 560);
    ctx.lineTo(x - 30, 500);
    ctx.quadraticCurveTo(x, 478, x + 30, 500);
    ctx.lineTo(x + 30, 560);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.arc(x + 16, 528, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.beginPath();
    ctx.arc(x, 522, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMira(ctx, state, time) {
  const m = state.mira;
  const bob = m.walking ? Math.abs(Math.sin(time * 10)) * 3 : Math.sin(time * 2) * 1.2;
  const x = m.x;
  const y = m.y - bob;
  // Cloak
  ctx.fillStyle = '#2e7f7a';
  ctx.beginPath();
  ctx.moveTo(x, y - 52);
  ctx.quadraticCurveTo(x - 16, y - 30, x - 13, y);
  ctx.lineTo(x + 13, y);
  ctx.quadraticCurveTo(x + 16, y - 30, x, y - 52);
  ctx.closePath();
  ctx.fill();
  // Hood + face
  ctx.fillStyle = '#2e7f7a';
  ctx.beginPath();
  ctx.arc(x, y - 56, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(x + m.facing * 4, y - 55, 8, 0, Math.PI * 2);
  ctx.fill();
  // Little hand lantern, warm glow
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(x + m.facing * 18, y - 26, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(242, 193, 78, 0.25)';
  ctx.beginPath();
  ctx.arc(x + m.facing * 18, y - 26, 14, 0, Math.PI * 2);
  ctx.fill();
  // Feet
  if (m.walking) {
    const swing = Math.sin(time * 10) * 6;
    ctx.fillStyle = '#1c2a33';
    ctx.fillRect(x - 8 + swing, y - 2, 6, 4);
    ctx.fillRect(x + 2 - swing, y - 2, 6, 4);
  }
}

function drawHotspotGlow(ctx, hovered, time) {
  if (!hovered) return;
  const pulse = 0.35 + 0.2 * Math.sin(time * 4);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(hovered.x, hovered.y, hovered.r + 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.setLineDash([]);
  // Tooltip label
  ctx.font = 'bold 15px system-ui, sans-serif';
  const label = hovered.name;
  const w = ctx.measureText(label).width + 20;
  const lx = Math.min(Math.max(hovered.x - w / 2, 8), CANVAS_WIDTH - w - 8);
  const ly = hovered.y - hovered.r - 34;
  ctx.fillStyle = 'rgba(12, 16, 38, 0.9)';
  ctx.fillRect(lx, ly, w, 26);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 1;
  ctx.strokeRect(lx, ly, w, 26);
  ctx.fillStyle = COLORS.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + w / 2, ly + 14);
}

function drawDialogueBar(ctx, state) {
  const d = state.dialogue;
  if (!d.visible) return;
  const x = 90;
  const y = 540;
  const w = 1100;
  const h = 78;
  ctx.fillStyle = COLORS.dialogueBg;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = COLORS.dialogueBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(d.speaker, x + 18, y + 10);
  ctx.fillStyle = COLORS.text;
  ctx.font = '17px system-ui, sans-serif';
  wrapText(ctx, visibleDialogueText(state), x + 18, y + 34, w - 36, 22);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}

function drawInventoryStrip(ctx, state, hoveredSlot) {
  ctx.fillStyle = COLORS.inventoryBg;
  ctx.fillRect(0, 660, CANVAS_WIDTH, 60);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY — click an item, then click where to use it', 16, 664);
  for (const slot of inventorySlots(state)) {
    const selected = state.selectedItem === slot.id;
    ctx.fillStyle = selected ? 'rgba(242, 193, 78, 0.35)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
    ctx.strokeStyle = selected ? COLORS.gold : '#5a6478';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.strokeRect(slot.x, slot.y, slot.w, slot.h);
    drawItemIcon(ctx, slot.id, slot.x + slot.w / 2, slot.y + slot.h / 2, 30);
    if (hoveredSlot && hoveredSlot.id === slot.id) {
      ctx.fillStyle = COLORS.text;
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillText(slot.item.name, slot.x, slot.y - 8);
    }
  }
  // HUD: score, time, buttons
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'right';
  const mins = Math.floor(state.elapsedSeconds / 60);
  const secs = Math.floor(state.elapsedSeconds % 60).toString().padStart(2, '0');
  ctx.fillText(`Score ${state.score}   ${mins}:${secs}`, CANVAS_WIDTH - 180, 664);
}

function drawMuteButton(ctx, state) {
  ctx.fillStyle = 'rgba(12, 16, 38, 0.75)';
  ctx.fillRect(1170, 12, 94, 24);
  ctx.strokeStyle = '#5a6478';
  ctx.lineWidth = 1;
  ctx.strokeRect(1170, 12, 94, 24);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('♪  MUTE  [M]', 1217, 25);
}

function drawTitleOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(8, 10, 28, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('Mira and the', CANVAS_WIDTH / 2, 210);
  ctx.fillText('Midnight Lighthouse', CANVAS_WIDTH / 2, 272);
  ctx.fillStyle = COLORS.text;
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('The light has been dark for years. One keeper, one night,', CANVAS_WIDTH / 2, 330);
  ctx.fillText('one small matchbox — and a gull who knows where everything is.', CANVAS_WIDTH / 2, 358);
  // Begin button
  ctx.fillStyle = COLORS.gold;
  roundRect(ctx, CANVAS_WIDTH / 2 - 130, 400, 260, 58, 10);
  ctx.fill();
  ctx.fillStyle = '#1c1408';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Begin the night', CANVAS_WIDTH / 2, 430);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Click to walk · Click glowing things to use them · M mutes sound', CANVAS_WIDTH / 2, 500);
}

function drawWinOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(8, 10, 28, 0.66)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText('The light is lit!', CANVAS_WIDTH / 2, 230);
  ctx.fillStyle = COLORS.text;
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('Dawn breaks over the bay. Ships far out at sea turn toward home.', CANVAS_WIDTH / 2, 282);
  const mins = Math.floor(state.elapsedSeconds / 60);
  const secs = Math.floor(state.elapsedSeconds % 60).toString().padStart(2, '0');
  ctx.fillText(`Score ${state.score}  ·  Time ${mins}:${secs}  ·  ${state.moves} clicks`, CANVAS_WIDTH / 2, 318);
  const stars = '★'.repeat(state.winStars || 3) + '☆'.repeat(3 - (state.winStars || 3));
  ctx.fillStyle = COLORS.gold;
  ctx.font = '44px system-ui, sans-serif';
  ctx.fillText(stars, CANVAS_WIDTH / 2, 380);
  ctx.fillStyle = COLORS.gold;
  roundRect(ctx, CANVAS_WIDTH / 2 - 110, 420, 220, 54, 10);
  ctx.fill();
  ctx.fillStyle = '#1c1408';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Play again', CANVAS_WIDTH / 2, 448);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function renderGame(ctx, state, view) {
  const time = view.time;
  const lit = state.flags.lanternLit;
  drawSky(ctx, time, lit);
  drawSea(ctx, time);
  drawCliff(ctx);
  drawTidePool(ctx, time, state.flags.hasShell === false);
  drawGull(ctx, time, state.flags.shellGiven);
  drawChest(ctx, state.flags.chestOpen);
  drawLighthouse(ctx, state, time);
  drawMira(ctx, state, time);
  drawHotspotGlow(ctx, view.hoveredHotspot, time);
  drawMuteButton(ctx, state);
  if (state.phase === 'playing' || state.phase === 'won') {
    drawDialogueBar(ctx, state);
    drawInventoryStrip(ctx, state, view.hoveredSlot);
  }
  if (state.phase === 'title') drawTitleOverlay(ctx, state);
  if (state.phase === 'won') drawWinOverlay(ctx, state);
  if (state.toast && time < state.toastUntil) {
    ctx.fillStyle = 'rgba(12, 16, 38, 0.9)';
    ctx.font = '15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const w = ctx.measureText(state.toast).width + 28;
    ctx.fillRect(CANVAS_WIDTH / 2 - w / 2, 60, w, 30);
    ctx.fillStyle = COLORS.gold;
    ctx.fillText(state.toast, CANVAS_WIDTH / 2, 76);
  }
}
