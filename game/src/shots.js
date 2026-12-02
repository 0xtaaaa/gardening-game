// shots.js — scripted states for the four screenshots. One job: put a real,
// playable game into a photogenic state when the page opens with ?shot=.
// The game underneath is untouched: these are ordinary state edits, and the
// player can keep playing from any of them.

import { newGame, plantSeed, waterPlot, harvestPlot, endDay, buyCompost, applyCompost } from './state.js';
import { CROP_ORDER } from './crops.js';

function setPlot(state, bed, index, crop, stage, moisture, fertilized = 0) {
  const p = state.beds[bed][index];
  p.crop = crop;
  p.stage = stage;
  p.moisture = moisture;
  p.progress = 0;
  p.fertilized = fertilized;
  p.dryDays = 0;
  p.withered = false;
}

// A spring garden at several growth stages, eight crops, compost fed plots,
// the can in hand, mid-watering. This is the cover.
function shotBeds(state, fx, input) {
  state.day = 3;
  state.tool = 'can';
  state.canWater = 4;
  state.compost = 2;
  const plan = [
    ['strawberry', 5, 2, 0], ['strawberry', 4, 2, 0], ['radish', 5, 2, 2], ['radish', 3, 1, 0], ['lettuce', 4, 2, 0], ['lettuce', 2, 1, 0],
    ['lettuce', 5, 2, 0], ['carrot', 5, 2, 0], ['tomato', 3, 1, 0], ['tomato', 2, 0, 0], ['sunflower', 5, 2, 0], ['sunflower', 3, 1, 0],
    ['carrot', 4, 2, 0], ['radish', 3, 1, 0], ['radish', 2, 0, 0], ['lettuce', 5, 2, 2], ['tomato', 4, 2, 0], ['carrot', 2, 1, 0],
    ['sunflower', 2, 1, 0], ['lettuce', 3, 1, 0], ['carrot', 4, 2, 0], ['radish', 5, 2, 0], ['tomato', 3, 1, 0], ['melon', 2, 1, 0],
  ];
  plan.forEach(([crop, stage, moisture, fertilized], i) => {
    setPlot(state, Math.floor(i / 6), i % 6, crop, stage, moisture, fertilized);
  });
  state.seeds = { strawberry: 4, radish: 5, lettuce: 4, sunflower: 3, carrot: 4, tomato: 2, pumpkin: 1, melon: 1 };
  state.basket = { strawberry: 2, radish: 2, lettuce: 1, sunflower: 0, carrot: 0, tomato: 0, pumpkin: 0, melon: 0 };
  state.coins = 68;
  state.earned = 12;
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
  state.compost = 1;
  const plan = [
    ['tomato', 4, 0, 2], ['tomato', 3, 0, 0], ['sunflower', 4, 0, 0], ['sunflower', 3, 0, 0], ['melon', 2, 0, 0], ['carrot', 4, 0, 0],
    ['tomato', 3, 0, 0], ['sunflower', 4, 0, 2], ['tomato', 2, 0, 0], ['carrot', 3, 0, 0], ['sunflower', 2, 0, 0], ['carrot', 4, 0, 0],
    ['tomato', 4, 0, 0], ['carrot', 3, 0, 0], ['sunflower', 3, 0, 0], ['tomato', 3, 0, 0], ['melon', 3, 0, 0], ['sunflower', 4, 0, 0],
    ['carrot', 4, 0, 0], ['tomato', 2, 0, 0], ['sunflower', 3, 0, 0], ['carrot', 3, 0, 0], ['tomato', 4, 0, 0], ['strawberry', 3, 0, 0],
  ];
  plan.forEach(([crop, stage, moisture, fertilized], i) => {
    setPlot(state, Math.floor(i / 6), i % 6, crop, stage, moisture, fertilized);
  });
  // Two plots already watered, dark and happy.
  state.beds[0][0].moisture = 2;
  state.beds[1][1].moisture = 2;
  state.seeds = { strawberry: 2, radish: 2, lettuce: 2, sunflower: 3, carrot: 3, tomato: 3, pumpkin: 0, melon: 1 };
  state.basket = { strawberry: 2, radish: 3, lettuce: 2, sunflower: 1, carrot: 1, tomato: 0, pumpkin: 0, melon: 0 };
  state.coins = 96;
  state.earned = 96;
  input.mouseX = 560; input.mouseY = 250;
  input.hoveringPlot = { bed: 1, index: 3 };
  for (let i = 0; i < 16; i++) {
    fx.particles.push({ kind: 'drop', x: 548 + (i % 4) * 12, y: 252 + Math.floor(i / 4) * 16, life: 1 });
  }
}

// Summer harvest: ripe crops everywhere, the hand at work, a full basket.
function shotHarvest(state, fx, input) {
  state.day = 14;
  state.tool = 'hand';
  state.compost = 1;
  const plan = [
    ['tomato', 5, 1, 0], ['tomato', 5, 1, 0], ['sunflower', 5, 1, 0], ['sunflower', 4, 1, 0], ['melon', 4, 1, 2], ['carrot', 5, 1, 0],
    ['tomato', 4, 1, 0], ['strawberry', 5, 1, 0], ['strawberry', 5, 1, 0], ['lettuce', 4, 1, 0], ['tomato', 5, 1, 0], ['carrot', 3, 1, 0],
    ['sunflower', 5, 1, 0], ['carrot', 5, 1, 0], ['tomato', 3, 1, 0], ['strawberry', 4, 1, 0], ['lettuce', 5, 1, 0], ['sunflower', 3, 1, 0],
    ['carrot', 4, 1, 0], ['tomato', 5, 1, 0], ['strawberry', 5, 1, 0], ['lettuce', 3, 1, 0], ['sunflower', 4, 1, 0], ['melon', 5, 1, 2],
  ];
  plan.forEach(([crop, stage, moisture, fertilized], i) => {
    setPlot(state, Math.floor(i / 6), i % 6, crop, stage, moisture, fertilized);
  });
  state.seeds = { strawberry: 3, radish: 2, lettuce: 2, sunflower: 2, carrot: 3, tomato: 4, pumpkin: 2, melon: 1 };
  state.basket = { strawberry: 4, radish: 6, lettuce: 3, sunflower: 4, carrot: 2, tomato: 5, pumpkin: 1, melon: 1 };
  state.coins = 164;
  state.earned = 164;
  input.mouseX = 330; input.mouseY = 150;
  input.hoveringPlot = { bed: 0, index: 0 };
  for (let i = 0; i < 10; i++) {
    fx.particles.push({ kind: 'spark', x: 300 + (i % 5) * 16, y: 120 + Math.floor(i / 5) * 16, life: 0.9, rot: 0 });
    fx.particles.push({ kind: 'leaf', x: 280 + (i % 4) * 22, y: 150 + Math.floor(i / 4) * 14, life: 1, rot: i });
  }
}

// Autumn day one: pumpkins and melons on the vine, the calendar turns,
// featured ×2, the goal bar nearly full.
function shotSeason(state, fx, input) {
  state.day = 21;
  state.tool = 'seeds';
  state.selectedCrop = 'pumpkin';
  state.compost = 3;
  const plan = [
    ['pumpkin', 4, 2, 0], ['pumpkin', 3, 2, 0], ['pumpkin', 5, 2, 2], ['melon', 4, 2, 0], ['carrot', 5, 2, 0], ['lettuce', 4, 2, 0],
    ['pumpkin', 3, 2, 0], ['carrot', 5, 2, 0], ['pumpkin', 4, 2, 0], ['lettuce', 5, 2, 0], ['strawberry', 5, 2, 0], ['carrot', 3, 2, 0],
    ['pumpkin', 2, 2, 0], ['pumpkin', 4, 2, 0], ['carrot', 4, 2, 0], ['lettuce', 3, 2, 0], ['pumpkin', 5, 2, 2], ['strawberry', 4, 2, 0],
    ['carrot', 5, 2, 0], ['lettuce', 5, 2, 0], ['pumpkin', 3, 2, 0], ['melon', 3, 2, 0], ['strawberry', 5, 2, 0], ['pumpkin', 4, 2, 0],
  ];
  plan.forEach(([crop, stage, moisture, fertilized], i) => {
    setPlot(state, Math.floor(i / 6), i % 6, crop, stage, moisture, fertilized);
  });
  state.seeds = { strawberry: 4, radish: 3, lettuce: 3, sunflower: 1, carrot: 5, tomato: 1, pumpkin: 4, melon: 2 };
  state.basket = { strawberry: 4, radish: 4, lettuce: 2, sunflower: 1, carrot: 3, tomato: 2, pumpkin: 1, melon: 1 };
  state.coins = 240;
  state.earned = 240;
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

// A tiny self-check the playtest drives: plant, water, grow, harvest end
// to end, then buy compost, feed a strawberry and watch it race to ready.
export function selfTest() {
  const s = newGame();
  s.selectedCrop = 'radish';
  if (!plantSeed(s, 0, 0)) return 'plant failed';
  // Radish goes stage 1 -> 5: three watered days at rate 15.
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
  // Compost: buy a bag, plant a strawberry, feed it — it should race to
  // ready in a single watered day (rate 20 doubled to 40).
  if (!buyCompost(s)) return 'buy compost failed';
  s.selectedCrop = 'strawberry';
  if (!plantSeed(s, 0, 1)) return 'plant strawberry failed';
  if (applyCompost(s, 0, 1) !== 'ok') return 'apply compost failed';
  if (waterPlot(s, 0, 1) !== 'ok') return 'water strawberry failed';
  endDay(s);
  const q = s.beds[0][1];
  if (q.stage !== 5) return `fed strawberry not ready in one day (stage ${q.stage})`;
  if (s.compost !== 1) return 'compost count wrong after feeding';
  return 'ok';
}

export { CROP_ORDER };
