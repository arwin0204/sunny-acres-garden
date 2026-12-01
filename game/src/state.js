// Sunny Acres — the garden's state and rules. No drawing here, no DOM:
// pure state in, events out, so the screenshot autopilot can play the
// exact same rules a human plays.
import {
  COLS, ROWS, CROPS, CROP_ORDER, DAYS_PER_SEASON, SEASONS, MOISTURE,
  WEATHER, WITHER_DRY_DAYS, GOALS, START_COINS,
} from './config.js';

export const TOOL_CAN = 'can';
export const TOOL_HAND = 'hand';
export const TOOL_SHOVEL = 'shovel';

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];
}

export function seasonDayOf(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

function pickWeather(random) {
  const roll = random() * 100;
  let acc = 0;
  for (const w of WEATHER) {
    acc += w.weight;
    if (roll < acc) return w;
  }
  return WEATHER[0];
}

export function createGame(random) {
  const plots = [];
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      plots.push({
        row, col, crop: null, stage: 0, growth: 0, moisture: MOISTURE.start,
        dryDays: 0, withered: false, justWatered: false, justPlanted: false,
      });
    }
  }
  const seeds = {};
  const basket = {};
  for (const id of CROP_ORDER) {
    seeds[id] = 0;
    basket[id] = 0;
  }
  seeds.lettuce = 2;
  seeds.carrot = 2;
  seeds.tomato = 2;
  return {
    day: 1,
    coins: START_COINS,
    weather: pickWeather(random),
    plots,
    seeds,
    basket,
    tool: TOOL_CAN,
    seedPick: 'lettuce',
    harvested: 0,
    earned: 0,
    sold: 0,
    planted: 0,
    watered: 0,
    pumpkinHarvests: 0,
    varieties: new Set(),
    goalsDone: new Set(),
    log: [],
    random,
  };
}

export function plotAt(game, row, col) {
  return game.plots[row * COLS + col];
}

export function growDaysFor(game, cropId) {
  const crop = CROPS[cropId];
  const season = seasonOf(game.day);
  if (season.id === 'winter') return crop.days + 2;
  if (season.id === crop.season) return crop.days;
  return crop.days + 1;
}

// Growth stage from watered days so far: 0 seed, 1 sprout, 2 bushy,
// 3 ripe. The middle stages stretch across the wait, so a bed reads
// differently on every day of its growth.
export function stageFor(growth, need) {
  if (growth <= 0) return 0;
  if (growth >= need) return 3;
  return 1 + Math.floor(((growth - 1) / Math.max(1, need - 1)) * 2);
}

function note(game, text) {
  game.log.unshift({ day: game.day, text });
  if (game.log.length > 6) game.log.length = 6;
}

export function plant(game, plot) {
  if (plot.crop || plot.withered) return { ok: false, why: plot.withered ? 'Clear the withered plant first.' : 'Already planted here.' };
  const id = game.seedPick;
  if (game.seeds[id] <= 0) return { ok: false, why: `No ${CROPS[id].name} seeds left — buy more.` };
  game.seeds[id] -= 1;
  plot.crop = id;
  plot.stage = 0;
  plot.growth = 0;
  plot.dryDays = 0;
  plot.justPlanted = true;
  game.planted += 1;
  note(game, `Planted ${CROPS[id].name} (plot ${plot.row + 1}-${plot.col + 1}).`);
  return { ok: true, sound: 'plant' };
}

export function water(game, plot) {
  if (!plot.crop) return { ok: false, why: 'Nothing planted here to water.' };
  if (plot.withered) return { ok: false, why: 'Withered — clear it with the shovel.' };
  if (plot.moisture >= MOISTURE.watered) return { ok: false, why: 'Soil is already soaked.' };
  plot.moisture = MOISTURE.watered;
  plot.dryDays = 0;
  plot.justWatered = true;
  game.watered += 1;
  return { ok: true, sound: 'water' };
}

export function harvest(game, plot) {
  if (!plot.crop) return { ok: false, why: 'Nothing to harvest here.' };
  if (plot.withered) return { ok: false, why: 'Withered — clear it with the shovel.' };
  if (plot.stage < 3) return { ok: false, why: `${CROPS[plot.crop].name} is not ripe yet (stage ${plot.stage + 1}/4).` };
  const id = plot.crop;
  const amount = CROPS[id].yield;
  game.basket[id] += amount;
  game.harvested += amount;
  game.varieties.add(id);
  if (id === 'pumpkin') game.pumpkinHarvests += 1;
  plot.crop = null;
  plot.stage = 0;
  plot.growth = 0;
  plot.moisture = Math.max(25, plot.moisture - 20);
  note(game, `Harvested ${amount} ${CROPS[id].plural}!`);
  return { ok: true, sound: 'harvest', amount, id };
}

export function clearPlot(game, plot) {
  if (!plot.crop && !plot.withered) return { ok: false, why: 'This bed is already clear.' };
  const was = plot.withered ? 'withered plant' : CROPS[plot.crop].name;
  plot.crop = null;
  plot.stage = 0;
  plot.growth = 0;
  plot.withered = false;
  plot.dryDays = 0;
  note(game, `Cleared the ${was}.`);
  return { ok: true, sound: 'dig' };
}

export function buySeed(game, id) {
  const crop = CROPS[id];
  if (game.coins < crop.seed) return { ok: false, why: `Need ${crop.seed} coins for ${crop.name} seeds.` };
  game.coins -= crop.seed;
  game.seeds[id] += 1;
  note(game, `Bought ${crop.name} seeds for ${crop.seed} coins.`);
  return { ok: true, sound: 'coin' };
}

export function sellBasket(game) {
  let total = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    if (game.basket[id] > 0) {
      total += game.basket[id] * CROPS[id].sell;
      count += game.basket[id];
      game.basket[id] = 0;
    }
  }
  if (count === 0) return { ok: false, why: 'Basket is empty — harvest something first.' };
  game.coins += total;
  game.earned += total;
  game.sold += count;
  note(game, `Sold ${count} crops for ${total} coins!`);
  return { ok: true, sound: 'coin', total, count };
}

export function goalProgress(game, goal) {
  if (goal.kind === 'harvest') return game.harvested;
  if (goal.kind === 'coins') return Math.max(game.coins, game.earned);
  if (goal.kind === 'pumpkin') return game.pumpkinHarvests;
  if (goal.kind === 'variety') return game.varieties.size;
  if (goal.kind === 'day') return game.day;
  return 0;
}

function checkGoals(game) {
  for (const goal of GOALS) {
    if (!game.goalsDone.has(goal.id) && goalProgress(game, goal) >= goal.target) {
      game.goalsDone.add(goal.id);
      game.coins += 15;
      note(game, `Goal done: ${goal.name}! +15 coins.`);
    }
  }
}

// One day passes: weather rolls, soil dries, watered crops grow, dry ones
// suffer, and the season calendar moves on.
export function endDay(game) {
  const weather = pickWeather(game.random);
  game.weather = weather;
  const dry = weather.id === 'rain' ? 0 : weather.id === 'cloudy' ? MOISTURE.cloudy : MOISTURE.sunny;
  let grown = 0;
  let withered = 0;
  for (const plot of game.plots) {
    plot.justWatered = false;
    plot.justPlanted = false;
    if (weather.id === 'rain') plot.moisture = MOISTURE.watered;
    else plot.moisture = Math.max(0, plot.moisture - dry);
    if (!plot.crop) continue;
    if (plot.withered) continue;
    if (plot.moisture >= MOISTURE.thirsty) {
      plot.dryDays = 0;
      if (seasonOf(game.day).id !== 'winter') {
        plot.growth += 1;
        const need = growDaysFor(game, plot.crop);
        const stage = stageFor(plot.growth, need);
        if (stage > plot.stage) {
          plot.stage = stage;
          grown += 1;
        }
      }
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= WITHER_DRY_DAYS) {
        plot.withered = true;
        withered += 1;
      }
    }
  }
  game.day += 1;
  const season = seasonOf(game.day);
  let summary = `Day ${game.day} — ${season.name}, ${weather.name.toLowerCase()}.`;
  if (weather.id === 'rain') summary += ' Rain watered every bed!';
  if (grown > 0) summary += ` ${grown} crop${grown > 1 ? 's' : ''} grew.`;
  if (withered > 0) summary += ` ${withered} withered from thirst!`;
  if (seasonDayOf(game.day) === 1) summary += ` A new season begins: ${season.name}.`;
  note(game, summary);
  checkGoals(game);
  return { grown, withered, weather };
}

export function basketCount(game) {
  return CROP_ORDER.reduce((sum, id) => sum + game.basket[id], 0);
}

export function basketValue(game) {
  return CROP_ORDER.reduce((sum, id) => sum + game.basket[id] * CROPS[id].sell, 0);
}
