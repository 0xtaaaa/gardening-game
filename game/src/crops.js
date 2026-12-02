// crops.js — every crop's schedule, seasons, price and look.
// One job: know what a crop is and how it grows. No drawing, no input here.
// Growth is real now: each crop has a rate in tenths of a stage per watered
// day (10 = one stage a day). A crop's `days` is the watered days it takes
// to go from seed (stage 1) to ready (stage 5): days = ceil(40 / rate).

export const CROPS = {
  strawberry: {
    id: 'strawberry', name: 'Strawberry', days: 2, rate: 20, seedCost: 3, value: 8,
    seasons: ['Spring', 'Summer'],
    blurb: 'The quick berry. Ready in 2 days.',
    leaf: '#2f9e44', fruit: '#ff4d6d', accent: '#ffd166',
  },
  radish: {
    id: 'radish', name: 'Radish', days: 3, rate: 15, seedCost: 2, value: 6,
    seasons: ['Spring', 'Summer', 'Autumn'],
    blurb: 'Quick and cheerful. Ready in 3 days.',
    leaf: '#3fae5a', fruit: '#e24545', accent: '#ffffff',
  },
  lettuce: {
    id: 'lettuce', name: 'Lettuce', days: 4, rate: 10, seedCost: 3, value: 10,
    seasons: ['Spring', 'Autumn'],
    blurb: 'Cool-weather leaves. Ready in 4 days.',
    leaf: '#7ed957', fruit: '#a8e063', accent: '#5da83f',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', days: 4, rate: 10, seedCost: 4, value: 12,
    seasons: ['Summer'],
    blurb: 'Turns to the sun. Ready in 4 days.',
    leaf: '#3fae5a', fruit: '#ffc93c', accent: '#8a5a19',
  },
  carrot: {
    id: 'carrot', name: 'Carrot', days: 4, rate: 10, seedCost: 4, value: 14,
    seasons: ['Spring', 'Summer', 'Autumn', 'Winter'],
    blurb: 'Hardy in every season. Ready in 4 days.',
    leaf: '#4caf50', fruit: '#ff8c42', accent: '#2e7d32',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', days: 5, rate: 8, seedCost: 6, value: 22,
    seasons: ['Summer'],
    blurb: 'Summer bush, heavy with fruit. Ready in 5 days.',
    leaf: '#2f9e44', fruit: '#e63946', accent: '#7a1f1f',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', days: 6, rate: 7, seedCost: 10, value: 40,
    seasons: ['Autumn'],
    blurb: 'The autumn prize. Slow, huge, worth it.',
    leaf: '#2f9e44', fruit: '#ff7b00', accent: '#b45309',
  },
  melon: {
    id: 'melon', name: 'Melon', days: 8, rate: 5, seedCost: 12, value: 55,
    seasons: ['Summer', 'Autumn'],
    blurb: 'The long bet. Eight days, a giant payoff.',
    leaf: '#2f9e44', fruit: '#7bc950', accent: '#2e7d32',
  },
};

export const CROP_ORDER = ['strawberry', 'radish', 'lettuce', 'sunflower', 'carrot', 'tomato', 'pumpkin', 'melon'];

// Growth stages a crop shows: 0 empty, 1 seed, 2 sprout, 3 growing, 4 mature, 5 ready.
export const STAGE_COUNT = 5;

// Tenths of a stage a watered plot gains in one day. In season the crop
// grows at its own rate; out of season it grows at half rate (at least 1
// tenth, so it still creeps along); a fertilized plot grows twice as fast.
// This is the plant-now vs season-reward choice, and the compost choice.
export function growthRate(crop, seasonName, fertilized) {
  let rate = crop.rate;
  if (!crop.seasons.includes(seasonName)) rate = Math.max(1, Math.floor(rate / 2));
  if (fertilized > 0) rate *= 2;
  return rate;
}

// A plot left dry for three days in a row withers its crop.
export const WITHER_DRY_DAYS = 3;

// Compost: one bag costs this much, and feeds one plot for two days.
export const COMPOST_COST = 8;
export const COMPOST_DAYS = 2;
