// Sunny Acres — every tuning number, crop and season in one place.
// The garden is a fixed 6 x 4 bed of plots; the renderer scales the canvas
// to its box, so no rule below depends on the screen size.

export const COLS = 6;
export const ROWS = 4;
export const PLOT = { w: 148, h: 118, gap: 14 };

export const START_COINS = 40;
export const DAYS_PER_SEASON = 7;
export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', sky: '#bfe8a8', soil: '#7a5230' },
  { id: 'summer', name: 'Summer', color: '#f2b234', sky: '#ffe9a8', soil: '#8a5a30' },
  { id: 'autumn', name: 'Autumn', color: '#e07b39', sky: '#f6c89a', soil: '#6e4a28' },
  { id: 'winter', name: 'Winter', color: '#7fb2d9', sky: '#dfeef7', soil: '#5d4632' },
];

// A crop: how many watered days it needs, what a seed costs, what one
// harvest sells for, how many fruits one plant gives, and which season it
// loves (grows a day slower outside it, two in winter).
export const CROPS = {
  lettuce: {
    name: 'Lettuce', plural: 'Lettuces', seed: 3, sell: 6, yield: 2, days: 2,
    season: 'spring', sprout: '#8fce62', leaf: '#5da83c', fruit: '#a8d94a',
    blurb: 'Quick and leafy. Loves spring.',
  },
  carrot: {
    name: 'Carrot', plural: 'Carrots', seed: 4, sell: 8, yield: 2, days: 2,
    season: 'spring', sprout: '#7cc24f', leaf: '#4e9a2e', fruit: '#f08a1d',
    blurb: 'Fast roots, honest pay.',
  },
  tomato: {
    name: 'Tomato', plural: 'Tomatoes', seed: 6, sell: 12, yield: 3, days: 3,
    season: 'summer', sprout: '#79c14f', leaf: '#3f8f2a', fruit: '#e8442e',
    blurb: 'Sun-hungry. Best in summer.',
  },
  strawberry: {
    name: 'Strawberry', plural: 'Strawberries', seed: 8, sell: 16, yield: 3, days: 4,
    season: 'spring', sprout: '#82c957', leaf: '#3e8f33', fruit: '#ef4d6d',
    blurb: 'Sweet and slow. Worth the wait.',
  },
  corn: {
    name: 'Corn', plural: 'Corn', seed: 9, sell: 18, yield: 2, days: 4,
    season: 'summer', sprout: '#8ac655', leaf: '#5aa32e', fruit: '#f7d038',
    blurb: 'Tall stalks, golden ears.',
  },
  pumpkin: {
    name: 'Pumpkin', plural: 'Pumpkins', seed: 12, sell: 30, yield: 1, days: 5,
    season: 'autumn', sprout: '#7fbf4e', leaf: '#4a8f2c', fruit: '#ef7d1a',
    blurb: 'The slow king of autumn.',
  },
};
export const CROP_ORDER = ['lettuce', 'carrot', 'tomato', 'strawberry', 'corn', 'pumpkin'];

// Moisture: a plot dries this much each day end (sunny / cloudy), rain
// refills it; a crop only grows on a day its soil held water at day end.
export const MOISTURE = { sunny: 38, cloudy: 20, rain: -100, start: 55, watered: 100, thirsty: 30 };
export const WEATHER = [
  { id: 'sunny', name: 'Sunny', icon: '☀', weight: 58 },
  { id: 'cloudy', name: 'Cloudy', icon: '☁', weight: 26 },
  { id: 'rain', name: 'Rainy', icon: '☂', weight: 16 },
];

// A plot left bone dry two days in a row withers.
export const WITHER_DRY_DAYS = 2;

// Garden goals: the milestones the game tracks and celebrates.
export const GOALS = [
  { id: 'harvest10', name: 'First basket', text: 'Harvest 10 crops', target: 10, kind: 'harvest' },
  { id: 'coins200', name: 'Market stall', text: 'Hold 200 coins at once', target: 200, kind: 'coins' },
  { id: 'pumpkin', name: 'Pumpkin king', text: 'Harvest a pumpkin', target: 1, kind: 'pumpkin' },
  { id: 'allcrops', name: 'Full pantry', text: 'Harvest all 6 crops', target: 6, kind: 'variety' },
  { id: 'season', name: 'Seasoned hand', text: 'Reach Day 15 (Autumn)', target: 15, kind: 'day' },
];

export const PALETTE = {
  grass: '#79b657',
  grassDark: '#639c46',
  soil: '#7a5230',
  soilDark: '#5f3d22',
  soilWet: '#4a2f1a',
  tilled: '#8a5f36',
  panel: '#fff8e7',
  panelEdge: '#d9c39a',
  ink: '#3a2c18',
  muted: '#8a755a',
  accent: '#e07b39',
  water: '#3fa7d6',
  gold: '#f2b234',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
