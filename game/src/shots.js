// shots.js — scripted states for the four screenshots. One job: put a real,
// playable game into a photogenic state when the page opens with ?shot=.
// The game underneath is untouched: these are ordinary state edits, and the
// player can keep playing from any of them.

import { newGame, plantSeed, waterPlot, harvestPlot, endDay } from './state.js';
import { CROP_ORDER } from './crops.js';

function setPlot(state, bed, index, crop, stage, moisture) {
  const p = state.beds[bed][index];
  p.crop = crop;
  p.stage = stage;
  p.moisture = moisture;
  p.dryDays = 0;
  p.withered = false;
}

// A spring garden at several growth stages, can in hand, mid-watering.
function shotBeds(state, fx, input) {
  state.day = 3;
  state.tool = 'can';
  state.canWater = 4;
  const plan = [
    ['radish', 5], ['radish', 4], ['lettuce', 3], ['lettuce', 2], ['carrot', 3], ['carrot', 1],
    ['lettuce', 4], ['carrot', 5], ['tomato', 3], ['tomato', 2], ['sunflower', 4], ['sunflower', 3],
    ['carrot', 4], ['radish', 3], ['radish', 2], ['lettuce', 5], ['tomato', 4], ['carrot', 2],
    ['sunflower', 2], ['lettuce', 3], ['carrot', 4], ['radish', 5], ['tomato', 3], ['lettuce', 2],
  ];
  plan.forEach(([crop, stage], i) => {
    setPlot(state, Math.floor(i / 6), i % 6, crop, stage, stage >= 4 ? 2 : (i % 3));
  });
  state.seeds = { radish: 5, lettuce: 4, sunflower: 3, carrot: 4, tomato: 2, pumpkin: 1 };
  state.basket = { radish: 2, lettuce: 1, sunflower: 0, carrot: 0, tomato: 0, pumpkin: 0 };
  state.coins = 42;
  input.mouseX = 620; input.mouseY = 300;
  // Freeze a spray of droplets mid-air under the can.
  for (let i = 0; i < 14; i++) {
    fx.particles.push({ kind: 'drop', x: 610 + (i % 5) * 14 - 20, y: 300 + Math.floor(i / 5) * 18, life: 1 });
  }
}

// Summer noon: the can is almost empty, dry beds wait, droplets mid-fall.
function shotWatering(state, fx, input) {
  state.day = 12;
  state.tool = 'can';
  state.canWater = 2;
  const plan = [
    ['tomato', 4], ['tomato', 3], ['sunflower', 4], ['sunflower', 3], ['carrot', 4], ['carrot', 2],
    ['tomato', 3], ['sunflower', 4], ['tomato', 2], ['carrot', 3], ['sunflower', 2], ['carrot', 4],
    ['tomato', 4], ['carrot', 3], ['sunflower', 3], ['tomato', 3], ['carrot', 2], ['sunflower', 4],
    ['carrot', 4], ['tomato', 2], ['sunflower', 3], ['carrot', 3], ['tomato', 4], ['sunflower', 2],
  ];
  plan.forEach(([crop, stage], i) => {
    setPlot(state, Math.floor(i / 6), i % 6, crop, stage, 0);
  });
  // Two plots already watered, dark and happy.
  state.beds[0][0].moisture = 2;
  state.beds[1][1].moisture = 2;
  state.seeds = { radish: 2, lettuce: 2, sunflower: 3, carrot: 3, tomato: 3, pumpkin: 0 };
  state.basket = { radish: 3, lettuce: 2, sunflower: 1, carrot: 1, tomato: 0, pumpkin: 0 };
  state.coins = 76;
  state.earned = 76;
  input.mouseX = 560; input.mouseY = 250;
  input.hoveringPlot = { bed: 1, index: 3 };
  for (let i = 0; i < 16; i++) {
    fx.particles.push({ kind: 'drop', x: 548 + (i % 4) * 12, y: 252 + Math.floor(i / 4) * 16, life: 1 });
  }
}
function shotHarvest(state, fx, input) {
  state.day = 14;
  state.tool = 'hand';
  const plan = [
    ['tomato', 5], ['tomato', 5], ['sunflower', 5], ['sunflower', 4], ['carrot', 5], ['carrot', 4],
    ['tomato', 4], ['radish', 5], ['radish', 5], ['lettuce', 4], ['tomato', 5], ['carrot', 3],
    ['sunflower', 5], ['carrot', 5], ['tomato', 3], ['radish', 4], ['lettuce', 5], ['sunflower', 3],
    ['carrot', 4], ['tomato', 5], ['radish', 5], ['lettuce', 3], ['sunflower', 4], ['carrot', 5],
  ];
  plan.forEach(([crop, stage], i) => {
    setPlot(state, Math.floor(i / 6), i % 6, crop, stage, 1);
  });
  state.seeds = { radish: 3, lettuce: 2, sunflower: 2, carrot: 3, tomato: 4, pumpkin: 2 };
  state.basket = { radish: 6, lettuce: 3, sunflower: 4, carrot: 2, tomato: 5, pumpkin: 0 };
  state.coins = 118;
  state.earned = 118;
  input.mouseX = 330; input.mouseY = 150;
  input.hoveringPlot = { bed: 0, index: 0 };
  for (let i = 0; i < 10; i++) {
    fx.particles.push({ kind: 'spark', x: 300 + (i % 5) * 16, y: 120 + Math.floor(i / 5) * 16, life: 0.9, rot: 0 });
    fx.particles.push({ kind: 'leaf', x: 280 + (i % 4) * 22, y: 150 + Math.floor(i / 4) * 14, life: 1, rot: i });
  }
}

// Autumn day one: pumpkins on the vine, the calendar turns, featured ×2.
function shotSeason(state, fx, input) {
  state.day = 21;
  state.tool = 'seeds';
  state.selectedCrop = 'pumpkin';
  const plan = [
    ['pumpkin', 4], ['pumpkin', 3], ['pumpkin', 5], ['carrot', 5], ['carrot', 4], ['lettuce', 4],
    ['pumpkin', 3], ['carrot', 5], ['pumpkin', 4], ['lettuce', 5], ['radish', 5], ['carrot', 3],
    ['pumpkin', 2], ['pumpkin', 4], ['carrot', 4], ['lettuce', 3], ['pumpkin', 5], ['radish', 4],
    ['carrot', 5], ['lettuce', 5], ['pumpkin', 3], ['carrot', 2], ['radish', 5], ['pumpkin', 4],
  ];
  plan.forEach(([crop, stage], i) => {
    setPlot(state, Math.floor(i / 6), i % 6, crop, stage, 2);
  });
  state.seeds = { radish: 4, lettuce: 3, sunflower: 1, carrot: 5, tomato: 1, pumpkin: 4 };
  state.basket = { radish: 4, lettuce: 2, sunflower: 1, carrot: 3, tomato: 2, pumpkin: 1 };
  state.coins = 186;
  state.earned = 186;
  input.mouseX = 700; input.mouseY = 420;
  input.hoveringPlot = { bed: 2, index: 2 };
}

export function applyShot(name, state, fx, input) {
  if (name === 'beds') shotBeds(state, fx, input);
  else if (name === 'harvest') shotHarvest(state, fx, input);
  else if (name === 'season') shotSeason(state, fx, input);
  else if (name === 'watering') shotWatering(state, fx, input);
  return !!name;
}

// A tiny self-check the playtest drives: plant, water, grow, harvest end to end.
export function selfTest() {
  const s = newGame();
  s.selectedCrop = 'radish';
  if (!plantSeed(s, 0, 0)) return 'plant failed';
  // Radish goes stage 1 -> 5: four watered days.
  for (let d = 0; d < 6; d++) {
    const p = s.beds[0][0];
    if (p.stage >= 5) break;
    if (p.moisture === 0 && waterPlot(s, 0, 0) !== 'ok') return 'water failed';
    endDay(s);
  }
  const p = s.beds[0][0];
  if (p.stage !== 5) return `not ready after watered days (stage ${p.stage})`;
  const got = harvestPlot(s, 0, 0);
  if (!got || got.cropId !== 'radish') return 'harvest failed';
  if (s.basket.radish !== 1) return 'basket missing radish';
  return 'ok';
}

export { CROP_ORDER };
