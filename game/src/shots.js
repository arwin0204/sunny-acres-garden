// Sunny Acres — the screenshot scenes behind ?shot=start|play|harvest.
// Each one plays the real rules forward from a fresh garden for a fixed
// number of days, planting and watering by a simple plan, so the frame is
// what a real game looks like at that point and the same seed always
// gives the same frame. The watering can stays in hand in every scene.
import { CROP_ORDER } from './config.js';
import {
  TOOL_CAN, createGame, plant, water, harvest, endDay, plotAt,
} from './state.js';

function waterAll(game) {
  for (const plot of game.plots) {
    if (plot.crop && !plot.withered) water(game, plot);
  }
}

function plantRow(game, row, ids) {
  ids.forEach((id, col) => {
    game.seedPick = id;
    plant(game, plotAt(game, row, col));
  });
}

// Play `days` days: water every morning, then end the day.
function playDays(game, days) {
  for (let d = 0; d < days; d += 1) {
    waterAll(game);
    endDay(game);
  }
}

function stageStart(game) {
  // Day 2 of spring: a fresh garden, first sprouts showing.
  for (const id of CROP_ORDER) game.seeds[id] = 6;
  plantRow(game, 0, ['lettuce', 'lettuce', 'carrot', 'carrot', 'tomato', 'tomato']);
  plantRow(game, 1, ['lettuce', 'carrot', 'tomato', 'strawberry', 'strawberry', 'corn']);
  playDays(game, 1);
  waterAll(game);
  game.tool = TOOL_CAN;
  return { hover: { row: 0, col: 2 } };
}

function stagePlay(game) {
  // Day 9 of summer: beds at every stage, ripe tomatoes to pick, coins earned.
  // Planted in waves so the beds show seed, sprout, bush and ripe at once.
  game.coins = 120;
  for (const id of CROP_ORDER) game.seeds[id] = 6;
  plantRow(game, 0, ['tomato', 'tomato', 'tomato', 'carrot', 'carrot', 'lettuce']);
  plantRow(game, 1, ['strawberry', 'strawberry', 'corn', 'corn', 'tomato', 'lettuce']);
  playDays(game, 3);
  // Harvest the early lettuce and carrots so the basket shows produce.
  for (const plot of game.plots) {
    if (plot.crop === 'lettuce' || plot.crop === 'carrot') harvest(game, plot);
  }
  plantRow(game, 2, ['carrot', 'lettuce', 'tomato', 'strawberry', 'corn', 'pumpkin']);
  playDays(game, 2);
  plantRow(game, 3, ['lettuce', 'carrot', 'tomato', 'tomato', 'corn', 'pumpkin']);
  playDays(game, 3);
  waterAll(game);
  game.tool = TOOL_CAN;
  return { hover: { row: 0, col: 0 } };
}

function stageHarvest(game) {
  // Day 16 of autumn: pumpkins and corn ripe, a full basket, goals ticking.
  game.coins = 260;
  for (const id of CROP_ORDER) game.seeds[id] = 8;
  plantRow(game, 0, ['pumpkin', 'pumpkin', 'corn', 'corn', 'tomato', 'tomato']);
  plantRow(game, 1, ['pumpkin', 'corn', 'strawberry', 'strawberry', 'tomato', 'carrot']);
  plantRow(game, 2, ['lettuce', 'carrot', 'tomato', 'strawberry', 'corn', 'pumpkin']);
  playDays(game, 6);
  for (const plot of game.plots) {
    if (plot.crop === 'lettuce' || plot.crop === 'carrot') harvest(game, plot);
  }
  playDays(game, 6);
  for (const plot of game.plots) {
    if (plot.crop === 'tomato' && plot.stage === 3) harvest(game, plot);
  }
  plantRow(game, 3, ['lettuce', 'carrot', 'lettuce', 'carrot', 'strawberry', 'corn']);
  playDays(game, 3);
  waterAll(game);
  game.tool = TOOL_CAN;
  return { hover: { row: 0, col: 0 } };
}

const STAGES = { start: stageStart, play: stagePlay, harvest: stageHarvest };

export function stageShot(name, random) {
  const game = createGame(random);
  const stage = STAGES[name] || STAGES.start;
  const hint = stage(game);
  return { game, hover: hint.hover };
}
