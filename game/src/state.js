// state.js — the garden's whole state: plots, soil, seeds, basket, coins, days.
// One job: hold the state and advance it (plant, water, grow a day, sell).

import { CROPS, growsToday, WITHER_DRY_DAYS } from './crops.js';
import { seasonForDay, featuredBonus, TOTAL_DAYS } from './seasons.js';

export const BEDS = 4;
export const PLOTS_PER_BED = 6;
export const CAN_CAPACITY = 6;

export function newPlot() {
  return { crop: null, stage: 0, moisture: 0, dryDays: 0, withered: false };
}

export function newGame() {
  const beds = [];
  for (let b = 0; b < BEDS; b++) {
    const plots = [];
    for (let p = 0; p < PLOTS_PER_BED; p++) plots.push(newPlot());
    beds.push(plots);
  }
  return {
    day: 1,
    coins: 30,
    earned: 0,
    canWater: CAN_CAPACITY,
    selectedCrop: 'radish',
    tool: 'seeds', // 'seeds' | 'can' | 'hand'
    seeds: { radish: 6, lettuce: 4, sunflower: 2, carrot: 4, tomato: 2, pumpkin: 2 },
    basket: { radish: 0, lettuce: 0, sunflower: 0, carrot: 0, tomato: 0, pumpkin: 0 },
    beds,
    log: [],
    over: false,
    victory: false,
  };
}

export function plotAt(state, bed, index) {
  return state.beds[bed][index];
}

export function plantSeed(state, bed, index) {
  const plot = plotAt(state, bed, index);
  const cropId = state.selectedCrop;
  if (plot.crop || plot.withered) return false;
  if ((state.seeds[cropId] ?? 0) <= 0) return false;
  plot.crop = cropId;
  plot.stage = 1;
  plot.dryDays = 0;
  state.seeds[cropId] -= 1;
  return true;
}

export function waterPlot(state, bed, index) {
  const plot = plotAt(state, bed, index);
  if (state.canWater <= 0) return 'empty';
  if (plot.moisture >= 2) return 'wet';
  plot.moisture = 2;
  plot.dryDays = 0;
  state.canWater -= 1;
  return 'ok';
}

export function harvestPlot(state, bed, index) {
  const plot = plotAt(state, bed, index);
  if (!plot.crop || plot.stage < 5 || plot.withered) return null;
  const cropId = plot.crop;
  state.basket[cropId] = (state.basket[cropId] ?? 0) + 1;
  const cleared = { ...plot };
  state.beds[bed][index] = newPlot();
  return { cropId, cleared };
}

export function clearPlot(state, bed, index) {
  const plot = plotAt(state, bed, index);
  if (!plot.withered && !plot.crop) return false;
  state.beds[bed][index] = newPlot();
  return true;
}

export function refillCan(state) {
  if (state.canWater >= CAN_CAPACITY) return false;
  state.canWater = CAN_CAPACITY;
  return true;
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) return false;
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  return true;
}

export function basketValue(state) {
  let total = 0;
  for (const [id, count] of Object.entries(state.basket)) {
    if (count > 0) total += count * CROPS[id].value * featuredBonus(id, state.day);
  }
  return total;
}

export function sellBasket(state) {
  const value = basketValue(state);
  if (value <= 0) return 0;
  for (const id of Object.keys(state.basket)) state.basket[id] = 0;
  state.coins += value;
  state.earned += value;
  return value;
}

// End the day: watered crops grow, soil dries one step, dry crops edge to wither.
export function endDay(state) {
  if (state.over) return { grew: 0, ready: 0, withered: 0 };
  const season = seasonForDay(state.day).name;
  let grew = 0, ready = 0, withered = 0;
  for (const bed of state.beds) {
    for (const plot of bed) {
      if (!plot.crop || plot.withered) continue;
      if (plot.moisture > 0) {
        if (plot.stage < 5 && growsToday(CROPS[plot.crop], season, state.day)) {
          plot.stage += 1;
          grew += 1;
          if (plot.stage === 5) ready += 1;
        }
        plot.dryDays = 0;
      } else {
        plot.dryDays += 1;
        if (plot.dryDays >= WITHER_DRY_DAYS) {
          plot.withered = true;
          withered += 1;
        }
      }
      // Soil dries one step overnight; moisture carries into the next day.
      plot.moisture = Math.max(0, plot.moisture - 1);
    }
  }
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.over = true;
    state.victory = state.earned >= 250;
  }
  return { grew, ready, withered };
}

export function readyCount(state) {
  let n = 0;
  for (const bed of state.beds) for (const p of bed) if (p.crop && p.stage === 5 && !p.withered) n++;
  return n;
}

export function plantedCount(state) {
  let n = 0;
  for (const bed of state.beds) for (const p of bed) if (p.crop && !p.withered) n++;
  return n;
}
