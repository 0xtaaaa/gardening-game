// render.js — everything the canvas shows: beds, soil, crops at every stage,
// the pond, the scarecrow, butterflies, particles, and the watering can in
// the player's hand. One job: draw the current state. It never changes it.

import { CROPS } from './crops.js';
import { seasonForDay } from './seasons.js';
import { bedRect, plotRect, pondRect, GARDEN } from './layout.js';

const SOIL = ['#b98a5a', '#8a6a42', '#6b4e2e']; // dry, damp, wet
const COMPOST_SOIL = '#4a3520'; // rich dark soil under a fed plot

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLeaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A soft shadow grounds the plant on its soil.
function drawShadow(ctx, cx, baseY, w) {
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY - 2, w, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCrop(ctx, crop, stage, cx, baseY, s, time) {
  const c = CROPS[crop];
  if (stage === 1) {
    // Seeds: three little dots in a tiny mound.
    ctx.fillStyle = '#8a6a42';
    ctx.beginPath(); ctx.ellipse(cx, baseY - 3, 16, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f5e6c8';
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY - 6, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === 2) {
    // Sprout: two bigger leaves on a stem.
    drawShadow(ctx, cx, baseY, 14);
    drawLeaf(ctx, cx - 4, baseY - 4, 18, -0.5, c.leaf);
    drawLeaf(ctx, cx + 4, baseY - 4, 18, 0.5, c.leaf);
    ctx.strokeStyle = '#3f7d3a';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx, baseY - 10); ctx.stroke();
    return;
  }
  const sway = Math.sin(time / 500 + cx) * 2.5;
  if (stage === 3) {
    // Growing: a young plant, already showing its own fruit or leaves.
    drawShadow(ctx, cx, baseY, 20);
    ctx.strokeStyle = '#3f7d3a';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx + sway, baseY - 28); ctx.stroke();
    drawLeaf(ctx, cx + sway - 5, baseY - 18, 22, -0.7, c.leaf);
    drawLeaf(ctx, cx + sway + 5, baseY - 20, 22, 0.7, c.leaf);
    drawLeaf(ctx, cx + sway, baseY - 30, 20, 0, c.leaf);
    // A hint of the fruit to come, so every crop reads at a glance.
    if (crop === 'strawberry' || crop === 'tomato') {
      ctx.fillStyle = c.fruit;
      for (const [dx, dy] of [[-8, -12], [8, -18]]) {
        ctx.beginPath(); ctx.arc(cx + dx, baseY + dy, 4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (crop === 'radish') {
      ctx.fillStyle = c.fruit;
      ctx.beginPath(); ctx.arc(cx, baseY - 8, 7, 0, Math.PI * 2); ctx.fill();
    } else if (crop === 'lettuce') {
      ctx.fillStyle = c.fruit;
      ctx.beginPath(); ctx.arc(cx, baseY - 24, 9, 0, Math.PI * 2); ctx.fill();
    } else if (crop === 'sunflower') {
      ctx.fillStyle = c.fruit;
      ctx.beginPath(); ctx.arc(cx + sway, baseY - 34, 7, 0, Math.PI * 2); ctx.fill();
    } else if (crop === 'carrot') {
      ctx.fillStyle = c.fruit;
      ctx.beginPath();
      ctx.moveTo(cx - 5, baseY - 10); ctx.lineTo(cx + 5, baseY - 10); ctx.lineTo(cx, baseY + 1);
      ctx.closePath(); ctx.fill();
    } else if (crop === 'pumpkin' || crop === 'melon') {
      ctx.fillStyle = c.fruit;
      ctx.beginPath(); ctx.arc(cx + sway, baseY - 10, 9, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  // Stages 4 (mature) and 5 (ready): the full plant, big and crop-specific.
  const ready = stage === 5;
  const bob = ready ? Math.sin(time / 300 + cx) * 2 : 0;
  drawShadow(ctx, cx, baseY, 26);
  if (crop === 'strawberry') {
    // A low bushy plant crowded with red berries and white flowers.
    drawLeaf(ctx, cx - 10, baseY - 22, 26, -0.8, c.leaf);
    drawLeaf(ctx, cx + 10, baseY - 22, 26, 0.8, c.leaf);
    drawLeaf(ctx, cx, baseY - 28, 26, 0, c.leaf);
    drawLeaf(ctx, cx - 16, baseY - 12, 20, -1.2, c.leaf);
    drawLeaf(ctx, cx + 16, baseY - 12, 20, 1.2, c.leaf);
    ctx.fillStyle = c.fruit;
    for (const [dx, dy] of [[-12, -8], [10, -14], [0, -6], [-4, -20], [14, -4]]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, baseY + dy - 7 + bob * 0.5);
      ctx.quadraticCurveTo(cx + dx - 6, baseY + dy + 2 + bob * 0.5, cx + dx, baseY + dy + 8 + bob * 0.5);
      ctx.quadraticCurveTo(cx + dx + 6, baseY + dy + 2 + bob * 0.5, cx + dx, baseY + dy - 7 + bob * 0.5);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    for (const [dx, dy] of [[-16, -26], [16, -28]]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY + dy, 3, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop === 'radish') {
    drawLeaf(ctx, cx - 8, baseY - 34, 30, -0.6, c.leaf);
    drawLeaf(ctx, cx + 8, baseY - 34, 30, 0.6, c.leaf);
    drawLeaf(ctx, cx, baseY - 38, 28, 0, c.leaf);
    ctx.fillStyle = c.fruit;
    ctx.beginPath(); ctx.arc(cx, baseY - 12 + bob, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c.accent;
    ctx.beginPath(); ctx.arc(cx - 5, baseY - 18 + bob, 4, 0, Math.PI * 2); ctx.fill();
  } else if (crop === 'lettuce') {
    ctx.fillStyle = c.leaf;
    for (const [dx, dy, r] of [[-13, -14, 17], [13, -14, 17], [0, -26, 19], [-7, -7, 15], [8, -7, 15]]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY + dy + bob * 0.5, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = c.fruit;
    ctx.beginPath(); ctx.arc(cx, baseY - 22 + bob * 0.5, 10, 0, Math.PI * 2); ctx.fill();
  } else if (crop === 'carrot') {
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) drawLeaf(ctx, cx, baseY - 30, 34, a, c.leaf);
    ctx.fillStyle = c.fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 10, baseY - 18); ctx.lineTo(cx + 10, baseY - 18); ctx.lineTo(cx, baseY + 3);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.accent;
    ctx.beginPath(); ctx.arc(cx - 4, baseY - 12, 2, 0, Math.PI * 2); ctx.fill();
  } else if (crop === 'sunflower') {
    ctx.strokeStyle = '#3f7d3a';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx + sway, baseY - 52); ctx.stroke();
    drawLeaf(ctx, cx + sway - 6, baseY - 24, 22, -0.7, c.leaf);
    drawLeaf(ctx, cx + sway + 6, baseY - 34, 20, 0.7, c.leaf);
    const hx = cx + sway, hy = baseY - 62 + bob;
    ctx.fillStyle = c.fruit;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(hx + Math.cos(a) * 17, hy + Math.sin(a) * 17, 9, 5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = c.accent;
    ctx.beginPath(); ctx.arc(hx, hy, 11, 0, Math.PI * 2); ctx.fill();
  } else if (crop === 'tomato') {
    ctx.fillStyle = c.leaf;
    for (const [dx, dy, r] of [[-15, -16, 18], [15, -16, 18], [0, -30, 19], [-8, -7, 15], [10, -10, 15]]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY + dy + bob * 0.5, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = c.fruit;
    for (const [dx, dy] of [[-13, -12], [13, -20], [0, -7], [-4, -26]]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY + dy + bob * 0.5, 9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = c.accent;
    ctx.beginPath(); ctx.arc(cx - 13, baseY - 15 + bob * 0.5, 2.5, 0, Math.PI * 2); ctx.fill();
  } else if (crop === 'pumpkin') {
    ctx.strokeStyle = '#3f7d3a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - 34, baseY - 2); ctx.quadraticCurveTo(cx, baseY - 20, cx + 34, baseY - 2); ctx.stroke();
    drawLeaf(ctx, cx - 18, baseY - 16, 20, -0.5, c.leaf);
    drawLeaf(ctx, cx + 18, baseY - 16, 20, 0.5, c.leaf);
    ctx.fillStyle = c.fruit;
    ctx.beginPath(); ctx.ellipse(cx, baseY - 14 + bob * 0.5, 30, 21, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx, baseY - 34 + bob * 0.5); ctx.lineTo(cx, baseY + 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 15, baseY - 32 + bob * 0.5); ctx.quadraticCurveTo(cx - 15, baseY - 14, cx - 15, baseY + 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 15, baseY - 32 + bob * 0.5); ctx.quadraticCurveTo(cx + 15, baseY - 14, cx + 15, baseY + 3); ctx.stroke();
  } else if (crop === 'melon') {
    // A sprawling vine with one giant striped melon.
    ctx.strokeStyle = '#3f7d3a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - 36, baseY - 2); ctx.quadraticCurveTo(cx - 10, baseY - 26, cx + 30, baseY - 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 30, baseY - 6); ctx.quadraticCurveTo(cx + 40, baseY - 20, cx + 34, baseY - 30); ctx.stroke();
    drawLeaf(ctx, cx - 20, baseY - 18, 22, -0.6, c.leaf);
    drawLeaf(ctx, cx + 8, baseY - 26, 20, 0.4, c.leaf);
    drawLeaf(ctx, cx + 30, baseY - 32, 18, 0.8, c.leaf);
    ctx.fillStyle = c.fruit;
    ctx.beginPath(); ctx.ellipse(cx - 4, baseY - 16 + bob * 0.5, 28, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 3;
    for (const dx of [-16, -4, 8]) {
      ctx.beginPath(); ctx.moveTo(cx + dx, baseY - 36 + bob * 0.5); ctx.quadraticCurveTo(cx + dx, baseY - 16, cx + dx, baseY + 4); ctx.stroke();
    }
  }
  if (ready) {
    // Ready crops wear a bold golden ring, glow and a star — pick me!
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, baseY - 20, 40, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 217, 77, 0.35)';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(cx, baseY - 20, 44, 0, Math.PI * 2); ctx.stroke();
    const tw = 0.5 + 0.5 * Math.sin(time / 200 + cx * 2);
    ctx.fillStyle = `rgba(255, 217, 77, ${0.5 + 0.5 * tw})`;
    for (const [dx, dy] of [[-30, -44], [30, -50], [24, -8], [-26, -10]]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY + dy, 3, 0, Math.PI * 2); ctx.fill();
    }
    // A gold star above the plant.
    ctx.fillStyle = '#ffd94d';
    const sx = cx, sy = baseY - 66 + bob;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
      const px = sx + Math.cos(a) * 7, py = sy + Math.sin(a) * 7;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
}

function drawWithered(ctx, cx, baseY) {
  drawShadow(ctx, cx, baseY, 14);
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx - 4, baseY - 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx + 5, baseY - 10); ctx.stroke();
  ctx.fillStyle = '#a08050';
  ctx.beginPath(); ctx.ellipse(cx - 5, baseY - 16, 6, 3, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 5, baseY - 12, 6, 3, 0.6, 0, Math.PI * 2); ctx.fill();
}

function drawCan(ctx, x, y, water, time) {
  // The watering can in the player's hand, tilted while pouring.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.25);
  ctx.fillStyle = '#4a90d9';
  roundRect(ctx, -16, -12, 34, 24, 6); ctx.fill();
  ctx.fillStyle = '#3570ad';
  roundRect(ctx, -16, 8, 34, 5, 2); ctx.fill();
  ctx.strokeStyle = '#3570ad';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(16, -8); ctx.lineTo(30, -18); ctx.stroke();
  ctx.fillStyle = '#6db3e8';
  ctx.beginPath(); ctx.arc(31, -19, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2c5f8f';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-20, 0, 9, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#bfe3ff';
  roundRect(ctx, -12, -8, 26, 5, 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${water}`, 1, 20);
  ctx.restore();
}

// A butterfly drifting over the garden, wings flapping.
function drawButterfly(ctx, x, y, time, seed, color) {
  const flap = Math.sin(time / 90 + seed) * 0.7;
  const bx = x + Math.sin(time / 900 + seed) * 14;
  const by = y + Math.cos(time / 700 + seed * 2) * 10;
  ctx.save();
  ctx.translate(bx, by);
  ctx.fillStyle = '#3a2f1d';
  ctx.beginPath(); ctx.ellipse(0, 0, 2, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.save();
  ctx.scale(1 - Math.abs(flap) * 0.5, 1);
  ctx.beginPath(); ctx.ellipse(-5, -3, 6, 8, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-5, 4, 4, 5, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.scale(1 - Math.abs(flap) * 0.5, 1);
  ctx.beginPath(); ctx.ellipse(5, -3, 6, 8, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(5, 4, 4, 5, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();
}

// The scarecrow by the pond: straw hat, plaid shirt, open arms.
function drawScarecrow(ctx, x, y) {
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 78); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 30, y - 58); ctx.lineTo(x + 30, y - 58); ctx.stroke();
  // Shirt.
  ctx.fillStyle = '#c94f4f';
  roundRect(ctx, x - 22, y - 66, 44, 34, 6); ctx.fill();
  ctx.fillStyle = '#4a90d9';
  ctx.fillRect(x - 22, y - 54, 44, 6);
  ctx.fillRect(x - 6, y - 66, 6, 34);
  // Straw hands.
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath(); ctx.arc(x - 32, y - 58, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 32, y - 58, 6, 0, Math.PI * 2); ctx.fill();
  // Head: a friendly straw face.
  ctx.fillStyle = '#f5e6c8';
  ctx.beginPath(); ctx.arc(x, y - 76, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2f1d';
  ctx.beginPath(); ctx.arc(x - 4, y - 78, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 4, y - 78, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2f1d';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y - 74, 5, 0.2, Math.PI - 0.2); ctx.stroke();
  // Straw hat.
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath(); ctx.ellipse(x, y - 86, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 88, 10, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c94f4f';
  ctx.fillRect(x - 10, y - 90, 20, 4);
}

// Little wildflowers along the garden's edges.
function drawFlowers(ctx, time) {
  const spots = [
    [230, 660, '#ff6b9d'], [300, 664, '#ffc93c'], [380, 658, '#c084fc'],
    [520, 662, '#ff6b9d'], [600, 658, '#ffffff'], [880, 660, '#ffc93c'],
    [940, 656, '#ff6b9d'], [250, 84, '#ffffff'], [950, 84, '#ffc93c'],
  ];
  for (const [x, y, color] of spots) {
    const sway = Math.sin(time / 600 + x) * 1.5;
    ctx.strokeStyle = '#3f7d3a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sway, y - 10); ctx.stroke();
    ctx.fillStyle = color;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(x + sway + Math.cos(a) * 4, y - 12 + Math.sin(a) * 4, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(x + sway, y - 12, 2, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawGarden(ctx, state, input, fx, time) {
  const season = seasonForDay(state.day);
  // Sky-tinted grass background.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#7cbf5e';
  ctx.fillRect(GARDEN.x - 8, GARDEN.y - 8, GARDEN.w + 16, GARDEN.h + 16);
  // Soft grass tufts.
  ctx.fillStyle = '#6ab04c';
  for (let i = 0; i < 40; i++) {
    const gx = GARDEN.x + ((i * 173) % GARDEN.w);
    const gy = GARDEN.y + ((i * 97) % GARDEN.h);
    ctx.fillRect(gx, gy, 3, 8);
  }

  // Beds and plots.
  for (let b = 0; b < state.beds.length; b++) {
    const br = bedRect(b);
    ctx.fillStyle = '#8a5a2b';
    roundRect(ctx, br.x - 4, br.y - 4, br.w + 8, br.h + 8, 10); ctx.fill();
    ctx.fillStyle = '#a06a35';
    roundRect(ctx, br.x, br.y, br.w, br.h, 8); ctx.fill();
    for (let i = 0; i < state.beds[b].length; i++) {
      const plot = state.beds[b][i];
      const pr = plotRect(b, i);
      // Fed plots sit on rich dark compost soil.
      ctx.fillStyle = plot.fertilized > 0 ? COMPOST_SOIL : SOIL[plot.moisture];
      roundRect(ctx, pr.x, pr.y, pr.w, pr.h, 6); ctx.fill();
      // Wet soil shines.
      if (plot.moisture === 2) {
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        roundRect(ctx, pr.x + 4, pr.y + 4, pr.w - 8, 8, 4); ctx.fill();
      }
      // Soil furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 2;
      for (const fy of [pr.y + pr.h * 0.33, pr.y + pr.h * 0.66]) {
        ctx.beginPath(); ctx.moveTo(pr.x + 6, fy); ctx.lineTo(pr.x + pr.w - 6, fy); ctx.stroke();
      }
      const cx = pr.x + pr.w / 2;
      const baseY = pr.y + pr.h - 14;
      if (plot.withered) drawWithered(ctx, cx, baseY);
      else if (plot.crop) drawCrop(ctx, plot.crop, plot.stage, cx, baseY, 1, time);
      // Compost sparkles on a fed plot.
      if (plot.fertilized > 0) {
        const tw = 0.5 + 0.5 * Math.sin(time / 250 + cx);
        ctx.fillStyle = `rgba(255, 217, 77, ${0.4 + 0.5 * tw})`;
        for (const [dx, dy] of [[-24, -8], [24, -14], [0, -4]]) {
          ctx.beginPath(); ctx.arc(cx + dx, baseY + dy, 2.5, 0, Math.PI * 2); ctx.fill();
        }
      }
      // Hover highlight on the plot under the mouse.
      if (input.hoveringPlot && input.hoveringPlot.bed === b && input.hoveringPlot.index === i) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        roundRect(ctx, pr.x - 2, pr.y - 2, pr.w + 4, pr.h + 4, 8); ctx.stroke();
      }
    }
  }

  // Pond: click it (or press R) to refill the can.
  const pond = pondRect();
  ctx.fillStyle = '#7ec8e3';
  ctx.beginPath(); ctx.ellipse(pond.x + pond.w / 2, pond.y + pond.h / 2, pond.w / 2, pond.h / 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5aa9cc';
  ctx.beginPath(); ctx.ellipse(pond.x + pond.w / 2, pond.y + pond.h / 2 + 4, pond.w / 2 - 14, pond.h / 2 - 10, 0, 0, Math.PI * 2); ctx.fill();
  // A ripple ring drifting across the pond.
  const ripple = (time / 1200) % 1;
  ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - ripple)})`;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(pond.x + pond.w / 2, pond.y + pond.h / 2, 20 + ripple * 70, 10 + ripple * 16, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('💧 Pond — click to refill (R)', pond.x + pond.w / 2, pond.y + pond.h / 2 + 4);
  ctx.fillStyle = '#3a6b7a';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Wet soil stays wet overnight, then dries one step.', pond.x + pond.w + 16, pond.y + pond.h / 2 + 4);

  // The scarecrow keeps the crows off, by the pond.
  drawScarecrow(ctx, 800, 664);
  // Wildflowers along the edges.
  drawFlowers(ctx, time);
  // Butterflies over the beds.
  drawButterfly(ctx, 420, 150, time, 1, '#ff9ecf');
  drawButterfly(ctx, 760, 420, time, 2.5, '#ffd94d');
  drawButterfly(ctx, 560, 300, time, 4, '#b79cff');

  // Particles: water drops, sparkles, leaves, compost puffs.
  for (const p of fx.particles) {
    if (p.kind === 'drop') {
      ctx.fillStyle = 'rgba(90, 170, 230, 0.9)';
      ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = `rgba(255, 217, 77, ${p.life})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'leaf') {
      ctx.fillStyle = '#7ed957';
      ctx.beginPath(); ctx.ellipse(p.x, p.y, 4, 2, p.rot, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'puff') {
      ctx.fillStyle = `rgba(122, 82, 48, ${p.life})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
    }
  }

  // The watering can in hand follows the mouse over the garden.
  const inGarden = input.mouseX > GARDEN.x - 8 && input.mouseX < GARDEN.x + GARDEN.w + 8
    && input.mouseY > GARDEN.y - 8 && input.mouseY < GARDEN.y + GARDEN.h + 8;
  if (state.tool === 'can' && inGarden) {
    drawCan(ctx, input.mouseX, input.mouseY - 6, state.canWater, time);
  } else if (state.tool === 'hand' && input.hoveringPlot) {
    const pr = plotRect(input.hoveringPlot.bed, input.hoveringPlot.index);
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    roundRect(ctx, pr.x - 3, pr.y - 3, pr.w + 6, pr.h + 6, 8); ctx.stroke();
    ctx.setLineDash([]);
  } else if (state.tool === 'compost' && input.hoveringPlot) {
    const pr = plotRect(input.hoveringPlot.bed, input.hoveringPlot.index);
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    roundRect(ctx, pr.x - 3, pr.y - 3, pr.w + 6, pr.h + 6, 8); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#8a5a2b';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🪱', pr.x + pr.w / 2, pr.y + pr.h / 2 + 8);
  }
}
