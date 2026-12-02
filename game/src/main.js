// main.js — boots the game, runs the loop, wires actions to sound and HUD.
// One job: orchestration. Rules live in state.js, drawing in render.js.

import { newGame, endDay, sellBasket, buySeed, buyCompost, readyCount } from './state.js';
import { seasonForDay } from './seasons.js';
import { CROPS, COMPOST_COST } from './crops.js';
import { drawGarden } from './render.js';
import { createHud } from './hud.js';
import { createInput } from './input.js';
import { applyShot, selfTest } from './shots.js';
import { sfx } from './audio.js';
import { plotRect } from './layout.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

let state = newGame();
const fx = { particles: [] };
let input = null;

function spawnDrops(bed, index) {
  const pr = plotRect(bed, index);
  for (let i = 0; i < 8; i++) {
    fx.particles.push({
      kind: 'drop',
      x: pr.x + 10 + Math.random() * (pr.w - 20),
      y: pr.y + 6 + Math.random() * 20,
      vy: 90 + Math.random() * 60,
      life: 0.7,
    });
  }
}

function spawnSparks(bed, index) {
  const pr = plotRect(bed, index);
  for (let i = 0; i < 10; i++) {
    fx.particles.push({
      kind: 'spark',
      x: pr.x + 10 + Math.random() * (pr.w - 20),
      y: pr.y + 10 + Math.random() * (pr.h - 20),
      vy: -30 - Math.random() * 30,
      life: 1,
    });
  }
  for (let i = 0; i < 5; i++) {
    fx.particles.push({
      kind: 'leaf',
      x: pr.x + pr.w / 2,
      y: pr.y + pr.h / 2,
      vx: (Math.random() - 0.5) * 60,
      vy: -40 - Math.random() * 40,
      life: 1,
      rot: Math.random() * Math.PI,
    });
  }
}

function spawnPuffs(bed, index) {
  const pr = plotRect(bed, index);
  for (let i = 0; i < 10; i++) {
    fx.particles.push({
      kind: 'puff',
      x: pr.x + 12 + Math.random() * (pr.w - 24),
      y: pr.y + pr.h - 10 - Math.random() * 24,
      vy: -24 - Math.random() * 24,
      vx: (Math.random() - 0.5) * 20,
      life: 1,
    });
  }
  for (let i = 0; i < 6; i++) {
    fx.particles.push({
      kind: 'spark',
      x: pr.x + 14 + Math.random() * (pr.w - 28),
      y: pr.y + 12 + Math.random() * 20,
      vy: -20 - Math.random() * 20,
      life: 0.9,
    });
  }
}

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const shotMode = !!shotName;

const hud = createHud(state, {
  onTool() { hud.renderAll(); },
  onBuy(cropId) {
    if (buySeed(state, cropId)) {
      state.selectedCrop = cropId;
      state.tool = 'seeds';
      sfx.coin();
      hud.toast(`Bought 1 ${CROPS[cropId].name} seed for ${CROPS[cropId].seedCost}🪙`);
    } else {
      sfx.error();
      hud.toast('Not enough coins for that seed.');
    }
    hud.renderAll();
  },
  onBuyCompost() {
    if (buyCompost(state)) {
      sfx.coin();
      hud.toast(`Bought 1 bag of compost for ${COMPOST_COST}🪙 — feed a plot with tool 4.`);
    } else {
      sfx.error();
      hud.toast('Not enough coins for compost.');
    }
    hud.renderAll();
  },
  onSell() {
    const value = sellBasket(state);
    if (value > 0) {
      sfx.coin();
      hud.toast(`Sold the harvest for ${value}🪙!`);
    }
    hud.renderAll();
  },
  onEndDay() { doEndDay(); },
  onRestart() {
    state = newGame();
    document.getElementById('gameover').classList.remove('show');
    hud.renderAll();
    hud.toast('A fresh year begins. Spring, Day 1.');
  },
});

input = createInput(state, {
  canvas,
  onPlant(bed, index) { sfx.plant(); spawnSparks(bed, index); hud.renderAll(); },
  onWater(bed, index) { sfx.water(); spawnDrops(bed, index); hud.renderAll(); },
  onHarvest(bed, index, cropId) {
    sfx.harvest();
    spawnSparks(bed, index);
    hud.toast(`Harvested 1 ${CROPS[cropId].name}! It waits in the basket.`);
    hud.renderAll();
  },
  onClear() { sfx.plant(); hud.toast('Cleared the withered plant.'); hud.renderAll(); },
  onCompost(bed, index) {
    sfx.compost();
    spawnPuffs(bed, index);
    hud.toast('Composted! This plot grows twice as fast for 2 days.');
    hud.renderAll();
  },
  onRefill() { sfx.refill(); hud.toast('Can refilled at the pond. 💧'); hud.renderAll(); },
  onTool() { hud.renderAll(); },
  onEndDay() { doEndDay(); },
  onNoop(kind) {
    if (kind === 'empty') { sfx.error(); hud.toast('The can is empty — refill at the pond (R).'); }
    else if (kind === 'seeds') { sfx.error(); hud.toast('No seed of that kind left — buy more in the pouch.'); }
    else if (kind === 'wet') { hud.toast('That soil is already soaked.'); }
    else if (kind === 'nocrop') { sfx.error(); hud.toast('Compost feeds a planted plot — plant a seed there first.'); }
    else if (kind === 'fed') { hud.toast('That plot is already fed.'); }
    else if (kind === 'no-compost') { sfx.error(); hud.toast('No compost left — buy a bag in the pouch.'); }
  },
});

function doEndDay() {
  if (state.over) return;
  const before = seasonForDay(state.day).name;
  const res = endDay(state);
  const after = seasonForDay(Math.min(state.day, 40)).name;
  sfx.day();
  const ready = readyCount(state);
  if (after !== before) {
    sfx.season();
    hud.showBanner(`${after} has come`, `${seasonForDay(state.day).blurb} Featured crop: ${CROPS[seasonForDay(state.day).featured].name} pays ×2.`);
  } else {
    hud.showBanner(`Day ${state.day}`, res.grew > 0
      ? `${res.grew} crop${res.grew === 1 ? '' : 's'} grew overnight${ready > 0 ? ` — ${ready} ready to pick!` : '.'}${res.withered > 0 ? ` ${res.withered} withered from thirst.` : ''}`
      : `A quiet night. Water your beds so they grow.${res.withered > 0 ? ` ${res.withered} withered from thirst.` : ''}`);
  }
  if (state.over) hud.showGameOver();
  hud.renderAll();
}

if (shotMode) {
  applyShot(shotName, state, fx, input);
  hud.renderAll();
} else {
  hud.renderAll();
  hud.toast('Welcome to Sunpetal Acres! Plant, water, feed with compost — and plant for the season.');
}

// Expose a self-test for the playtest harness.
window.__sunpetalSelfTest = selfTest;

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  // Advance particles; screenshot setups freeze theirs (life stays 1).
  if (!shotMode) {
    for (const p of fx.particles) {
      p.y += (p.vy ?? 0) * dt;
      p.x += (p.vx ?? 0) * dt;
      p.life -= dt * 1.4;
      if (p.rot !== undefined) p.rot += dt * 3;
    }
    fx.particles = fx.particles.filter((p) => p.life > 0);
  }
  canvas.style.cursor = state.tool === 'can' ? 'none' : 'default';
  drawGarden(ctx, state, input, fx, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
