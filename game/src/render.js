// render.js — everything the canvas shows: beds, soil, crops at every stage,
// the pond, particles, and the watering can in the player's hand.
// One job: draw the current state. It never changes the state.

import { CROPS } from './crops.js';
import { seasonForDay } from './seasons.js';
import { bedRect, plotRect, pondRect, GARDEN } from './layout.js';

const SOIL = ['#b98a5a', '#8a6a42', '#6b4e2e']; // dry, damp, wet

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

function drawCrop(ctx, crop, stage, cx, baseY, s, time) {
  const c = CROPS[crop];
  if (stage === 1) {
    // Seeds: three little dots in the soil.
    ctx.fillStyle = '#f5e6c8';
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY - 6, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === 2) {
    // Sprout: two small leaves.
    drawLeaf(ctx, cx - 3, baseY - 4, 14, -0.5, c.leaf);
    drawLeaf(ctx, cx + 3, baseY - 4, 14, 0.5, c.leaf);
    ctx.strokeStyle = '#3f7d3a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx, baseY - 8); ctx.stroke();
    return;
  }
  const sway = Math.sin(time / 500 + cx) * 2;
  if (stage === 3) {
    // Growing: a young plant, leaves but no fruit yet.
    ctx.strokeStyle = '#3f7d3a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx + sway, baseY - 22); ctx.stroke();
    drawLeaf(ctx, cx + sway - 4, baseY - 14, 18, -0.7, c.leaf);
    drawLeaf(ctx, cx + sway + 4, baseY - 16, 18, 0.7, c.leaf);
    drawLeaf(ctx, cx + sway, baseY - 24, 16, 0, c.leaf);
    return;
  }
  // Stages 4 (mature) and 5 (ready): the full plant, crop-specific fruit.
  const ready = stage === 5;
  const bob = ready ? Math.sin(time / 300 + cx) * 1.5 : 0;
  if (crop === 'radish') {
    drawLeaf(ctx, cx - 6, baseY - 26, 24, -0.6, c.leaf);
    drawLeaf(ctx, cx + 6, baseY - 26, 24, 0.6, c.leaf);
    drawLeaf(ctx, cx, baseY - 30, 22, 0, c.leaf);
    ctx.fillStyle = c.fruit;
    ctx.beginPath(); ctx.arc(cx, baseY - 10 + bob, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c.accent;
    ctx.beginPath(); ctx.arc(cx - 4, baseY - 14 + bob, 3, 0, Math.PI * 2); ctx.fill();
  } else if (crop === 'lettuce') {
    ctx.fillStyle = c.leaf;
    for (const [dx, dy, r] of [[-10, -12, 13], [10, -12, 13], [0, -20, 15], [-5, -6, 12], [6, -6, 12]]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY + dy + bob * 0.5, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = c.fruit;
    ctx.beginPath(); ctx.arc(cx, baseY - 18 + bob * 0.5, 8, 0, Math.PI * 2); ctx.fill();
  } else if (crop === 'carrot') {
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) drawLeaf(ctx, cx, baseY - 22, 26, a, c.leaf);
    ctx.fillStyle = c.fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 8, baseY - 14); ctx.lineTo(cx + 8, baseY - 14); ctx.lineTo(cx, baseY + 2);
    ctx.closePath(); ctx.fill();
  } else if (crop === 'sunflower') {
    ctx.strokeStyle = '#3f7d3a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx + sway, baseY - 40); ctx.stroke();
    drawLeaf(ctx, cx + sway - 5, baseY - 18, 18, -0.7, c.leaf);
    const hx = cx + sway, hy = baseY - 48 + bob;
    ctx.fillStyle = c.fruit;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(hx + Math.cos(a) * 13, hy + Math.sin(a) * 13, 7, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = c.accent;
    ctx.beginPath(); ctx.arc(hx, hy, 9, 0, Math.PI * 2); ctx.fill();
  } else if (crop === 'tomato') {
    ctx.fillStyle = c.leaf;
    for (const [dx, dy, r] of [[-12, -14, 14], [12, -14, 14], [0, -24, 15], [-6, -6, 12], [8, -8, 12]]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY + dy + bob * 0.5, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = c.fruit;
    for (const [dx, dy] of [[-10, -10], [10, -16], [0, -6]]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY + dy + bob * 0.5, 7, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop === 'pumpkin') {
    ctx.strokeStyle = '#3f7d3a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - 26, baseY - 2); ctx.quadraticCurveTo(cx, baseY - 16, cx + 26, baseY - 2); ctx.stroke();
    drawLeaf(ctx, cx - 14, baseY - 12, 16, -0.5, c.leaf);
    drawLeaf(ctx, cx + 14, baseY - 12, 16, 0.5, c.leaf);
    ctx.fillStyle = c.fruit;
    ctx.beginPath(); ctx.ellipse(cx, baseY - 12 + bob * 0.5, 24, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, baseY - 28 + bob * 0.5); ctx.lineTo(cx, baseY + 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 12, baseY - 26 + bob * 0.5); ctx.quadraticCurveTo(cx - 12, baseY - 12, cx - 12, baseY + 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 12, baseY - 26 + bob * 0.5); ctx.quadraticCurveTo(cx + 12, baseY - 12, cx + 12, baseY + 2); ctx.stroke();
  }
  if (ready) {
    // Ready crops sparkle and wear a golden ring.
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, baseY - 16, 34, 0, Math.PI * 2); ctx.stroke();
    const tw = 0.5 + 0.5 * Math.sin(time / 200 + cx * 2);
    ctx.fillStyle = `rgba(255, 217, 77, ${0.4 + 0.6 * tw})`;
    for (const [dx, dy] of [[-26, -34], [26, -40], [20, -6]]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY + dy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawWithered(ctx, cx, baseY) {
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
      ctx.fillStyle = SOIL[plot.moisture];
      roundRect(ctx, pr.x, pr.y, pr.w, pr.h, 6); ctx.fill();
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
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('💧 Pond — click to refill (R)', pond.x + pond.w / 2, pond.y + pond.h / 2 + 4);
  ctx.fillStyle = '#3a6b7a';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Wet soil stays wet overnight, then dries one step.', pond.x + pond.w + 16, pond.y + pond.h / 2 + 4);

  // Particles: water drops, sparkles, leaves.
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
  }
}
