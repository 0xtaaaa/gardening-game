// crops.js — every crop's schedule, seasons, price and look.
// One job: know what a crop is and how it grows. No drawing, no input here.

export const CROPS = {
  radish: {
    id: 'radish', name: 'Radish', days: 2, seedCost: 2, value: 6,
    seasons: ['Spring', 'Summer', 'Autumn'],
    blurb: 'Quick and cheerful. Ready in 2 days.',
    leaf: '#3fae5a', fruit: '#e24545', accent: '#ffffff',
  },
  lettuce: {
    id: 'lettuce', name: 'Lettuce', days: 3, seedCost: 3, value: 10,
    seasons: ['Spring', 'Autumn'],
    blurb: 'Cool-weather leaves. Ready in 3 days.',
    leaf: '#7ed957', fruit: '#a8e063', accent: '#5da83f',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', days: 3, seedCost: 4, value: 12,
    seasons: ['Summer'],
    blurb: 'Turns to the sun. Ready in 3 days.',
    leaf: '#3fae5a', fruit: '#ffc93c', accent: '#8a5a19',
  },
  carrot: {
    id: 'carrot', name: 'Carrot', days: 4, seedCost: 4, value: 14,
    seasons: ['Spring', 'Summer', 'Autumn', 'Winter'],
    blurb: 'Hardy in every season. Ready in 4 days.',
    leaf: '#4caf50', fruit: '#ff8c42', accent: '#2e7d32',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', days: 5, seedCost: 6, value: 22,
    seasons: ['Summer'],
    blurb: 'Summer bush, heavy with fruit. Ready in 5 days.',
    leaf: '#2f9e44', fruit: '#e63946', accent: '#7a1f1f',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', days: 6, seedCost: 10, value: 40,
    seasons: ['Autumn'],
    blurb: 'The autumn prize. Slow, huge, worth it.',
    leaf: '#2f9e44', fruit: '#ff7b00', accent: '#b45309',
  },
};

export const CROP_ORDER = ['radish', 'lettuce', 'sunflower', 'carrot', 'tomato', 'pumpkin'];

// Growth stages a crop shows: 0 empty, 1 seed, 2 sprout, 3 growing, 4 mature, 5 ready.
export const STAGE_COUNT = 5;

// A crop advances one stage per watered day. Out of its season it advances
// every second watered day instead — the plant-now vs season-reward choice.
export function growsToday(crop, seasonName, dayNumber) {
  if (!crop.seasons.includes(seasonName)) return dayNumber % 2 === 0;
  return true;
}

// A plot left dry for three days in a row withers its crop.
export const WITHER_DRY_DAYS = 3;
