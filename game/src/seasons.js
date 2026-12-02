// seasons.js — the year's calendar: four seasons, ten days each.
// One job: turn a day number into a season, and know each season's reward.

export const DAYS_PER_SEASON = 10;
export const SEASONS = [
  { name: 'Spring', featured: 'lettuce', color: '#8fce6e', sky: '#bfe8a8', blurb: 'Soft rain, fresh leaves.' },
  { name: 'Summer', featured: 'tomato', color: '#f2c94c', sky: '#ffe9a8', blurb: 'Long sun, heavy fruit.' },
  { name: 'Autumn', featured: 'pumpkin', color: '#e07840', sky: '#f7c98f', blurb: 'Golden light, big harvests.' },
  { name: 'Winter', featured: 'carrot', color: '#8fb8d8', sky: '#d7e8f5', blurb: 'Quiet soil. Only the hardy grow.' },
];

export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length; // 40
export const GOAL_DAY = 30; // end of Autumn: the season goal is due
export const GOAL_COINS = 300;

export function seasonForDay(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASONS[index];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonProgress(day) {
  return dayInSeason(day) / DAYS_PER_SEASON;
}

// Harvesting the season's featured crop in its own season pays double.
export function featuredBonus(cropId, day) {
  return seasonForDay(day).featured === cropId ? 2 : 1;
}
