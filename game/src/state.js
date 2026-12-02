// state.js — the garden's whole state: plots, soil, seeds, compost, basket,
// coins, days. One job: hold the state and advance it (plant, water, feed,
// grow a day, sell).

import { CROPS, growthRate, WITHER_DRY_DAYS, COMPOST_COST, COMPOST_DAYS } from './crops.js';
import { seasonForDay, featuredBonus, TOTAL_DAYS, GOAL_COINS } from './seasons.js';

export const BEDS = 4;
export const PLOTS_PER_BED = 6;
export const CAN_CAPACITY = 6;

export function newPlot() {
  // progress: tenths of a stage banked toward the next stage (10 = one stage).
  // fertilized: days of compost left on this plot.
  return { crop: null, stage: 0, moisture: 0, dryDays: 0, withered: false, progress: 0, fertilized: 0 };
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
    compost: 1,
    selectedCrop: 'radish',
    tool: 'seeds', // 'seeds' | 'can' | 'hand' | 'compost'
    seeds: { strawberry: 4, radish: 6, lettuce: 4, sunflower: 2, carrot: 4, tomato: 2, pumpkin: 2, melon: 1 },
    basket: { strawberry: 0, radish: 0, lettuce: 0, sunflower: 0, carrot: 0, tomato: 0, pumpkin: 0, melon: 0 },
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
  plot.progress = 0;
  plot.fertilized = 0;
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

// Feed a planted plot with compost: it grows twice as fast for two days.
export function applyCompost(state, bed, index) {
  const plot = plotAt(state, bed, index);
  if (state.compost <= 0) return 'empty';
  if (!plot.crop || plot.withered) return 'nocrop';
  if (plot.fertilized >= COMPOST_DAYS) return 'fed';
  plot.fertilized = COMPOST_DAYS;
  state.compost -= 1;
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

export function buyCompost(state) {
  if (state.coins < COMPOST_COST) return false;
  state.coins -= COMPOST_COST;
  state.compost += 1;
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

// End the day: watered crops grow at their own rate, compost doubles it,
// soil dries one step, dry crops edge to wither.
export function endDay(state) {
  if (state.over) return { grew: 0, ready: 0, withered: 0 };
  const season = seasonForDay(state.day).name;
  let grew = 0, ready = 0, withered = 0;
  for (const bed of state.beds) {
    for (const plot of bed) {
      if (!plot.crop || plot.withered) continue;
      if (plot.moisture > 0) {
        if (plot.stage < 5) {
          plot.progress += growthRate(CROPS[plot.crop], season, plot.fertilized);
          while (plot.progress >= 10 && plot.stage < 5) {
            plot.progress -= 10;
            plot.stage += 1;
            grew += 1;
            if (plot.stage === 5) ready += 1;
          }
        }
        plot.dryDays = 0;
      } else {
        plot.dryDays += 1;
        if (plot.dryDays >= WITHER_DRY_DAYS) {
          plot.withered = true;
          withered += 1;
        }
      }
      // Compost feeds for two days, then runs out.
      if (plot.fertilized > 0) plot.fertilized -= 1;
      // Soil dries one step overnight; moisture carries into the next day.
      plot.moisture = Math.max(0, plot.moisture - 1);
    }
  }
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.over = true;
    state.victory = state.earned >= GOAL_COINS;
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
