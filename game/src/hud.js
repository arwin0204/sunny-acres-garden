// Sunny Acres — the DOM panels around the garden: header, tool belt,
// seed shop, harvest basket, season calendar, goals and the day log.
import {
  CROPS, CROP_ORDER, SEASONS, DAYS_PER_SEASON, GOALS,
} from './config.js';
import {
  seasonOf, seasonDayOf, goalProgress, basketCount, basketValue,
} from './state.js';

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function buildHud(game, callbacks) {
  const root = document.getElementById('hud');

  // ---- header: title, coins, day, season, weather ----
  const header = el('header', 'topbar');
  header.append(
    el('div', 'brand', '🌻 Sunny Acres'),
    el('div', 'tagline', 'A little garden, four seasons, one watering can.'),
  );
  const coins = el('div', 'coins', '');
  const dayChip = el('div', 'daychip', '');
  const weatherChip = el('div', 'weatherchip', '');
  header.append(coins, dayChip, weatherChip);
  root.append(header);

  const main = el('div', 'main');
  root.append(main);

  // ---- left: tools + seeds ----
  const left = el('aside', 'panel left');
  left.append(el('h2', '', '🧰 Tools'));
  const tools = el('div', 'tools');
  const toolDefs = [
    { id: 'can', icon: '🚿', name: 'Watering Can', key: 'Q', hint: 'Water a bed' },
    { id: 'hand', icon: '✋', name: 'Harvest Hand', key: 'E', hint: 'Pick ripe crops' },
    { id: 'shovel', icon: '⛏', name: 'Shovel', key: 'R', hint: 'Clear a bed' },
  ];
  const toolButtons = {};
  for (const def of toolDefs) {
    const btn = el('button', 'tool', `${def.icon} ${def.name}`);
    btn.append(el('span', 'toolkey', def.key), el('span', 'toolhint', def.hint));
    btn.addEventListener('click', () => callbacks.pickTool(def.id));
    toolButtons[def.id] = btn;
    tools.append(btn);
  }
  left.append(tools);
  left.append(el('h2', '', '🌱 Seed Packets'));
  const seedList = el('div', 'seeds');
  const seedRows = {};
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const row = el('div', 'seedrow');
    const pick = el('button', 'seedpick', `🌱 ${crop.name}`);
    pick.addEventListener('click', () => callbacks.pickSeed(id));
    const count = el('span', 'seedcount', '×0');
    const buy = el('button', 'buy', `Buy ${crop.seed}🪙`);
    buy.addEventListener('click', () => callbacks.buySeed(id));
    row.append(pick, count, buy);
    seedRows[id] = { row, pick, count, buy };
    seedList.append(row);
  }
  left.append(seedList);
  left.append(el('p', 'hint', 'Click a seed, then click an empty bed to plant it. Keys 1–6 pick seeds.'));
  main.append(left);

  // ---- centre: the garden canvas + day bar ----
  const centre = el('section', 'centre');
  const canvas = document.createElement('canvas');
  canvas.id = 'garden';
  canvas.setAttribute('aria-label', 'Sunny Acres garden beds. Click a bed with the selected tool.');
  centre.append(canvas);
  const daybar = el('div', 'daybar');
  const endDayBtn = el('button', 'endday', '🌙 End Day  (Space)');
  endDayBtn.addEventListener('click', callbacks.endDay);
  const muteBtn = el('button', 'mute', '🔊 Sound on');
  muteBtn.addEventListener('click', () => callbacks.toggleMute(muteBtn));
  const tip = el('span', 'tip', '');
  daybar.append(endDayBtn, muteBtn, tip);
  centre.append(daybar);
  main.append(centre);

  // ---- right: calendar, basket, goals, log ----
  const right = el('aside', 'panel right');
  right.append(el('h2', '', '📅 Season Calendar'));
  const calendar = el('div', 'calendar');
  const calTitle = el('div', 'caltitle', '');
  calendar.append(calTitle);
  const calGrid = el('div', 'calgrid');
  for (let s = 0; s < SEASONS.length; s += 1) {
    const season = SEASONS[s];
    const row = el('div', 'calrow');
    row.append(el('span', 'calseason', season.name));
    for (let d = 1; d <= DAYS_PER_SEASON; d += 1) {
      const day = s * DAYS_PER_SEASON + d;
      const cell = el('span', 'calday', String(d));
      cell.dataset.day = String(day);
      cell.style.background = season.color;
      row.append(cell);
    }
    calGrid.append(row);
  }
  calendar.append(calGrid);
  right.append(calendar);
  right.append(el('h2', '', '🧺 Harvest Basket'));
  const basket = el('div', 'basket');
  const basketRows = {};
  for (const id of CROP_ORDER) {
    const row = el('div', 'basketrow');
    row.append(el('span', '', CROPS[id].name));
    const count = el('span', 'basketcount', '×0');
    row.append(count);
    basketRows[id] = count;
    basket.append(row);
  }
  const sellRow = el('div', 'sellrow');
  const sellBtn = el('button', 'sell', 'Sell all');
  sellBtn.addEventListener('click', callbacks.sellBasket);
  const sellValue = el('span', 'sellvalue', '');
  sellRow.append(sellBtn, sellValue);
  basket.append(sellRow);
  right.append(basket);
  right.append(el('h2', '', '🏆 Garden Goals'));
  const goals = el('div', 'goals');
  const goalRows = {};
  for (const goal of GOALS) {
    const row = el('div', 'goalrow');
    const name = el('span', 'goalname', goal.name);
    const prog = el('span', 'goalprog', '');
    row.append(name, prog);
    goalRows[goal.id] = { row, prog };
    goals.append(row);
  }
  right.append(goals);
  right.append(el('h2', '', '📖 Garden Log'));
  const log = el('div', 'gamelog');
  right.append(log);
  main.append(right);

  function refresh() {
    const season = seasonOf(game.day);
    coins.textContent = `🪙 ${game.coins} coins`;
    dayChip.textContent = `Day ${game.day} · ${season.name} ${seasonDayOf(game.day)}/${DAYS_PER_SEASON}`;
    dayChip.style.background = season.color;
    weatherChip.textContent = `${game.weather.icon} ${game.weather.name}`;
    for (const def of toolDefs) {
      toolButtons[def.id].classList.toggle('active', game.tool === def.id);
    }
    for (const id of CROP_ORDER) {
      const row = seedRows[id];
      row.count.textContent = `×${game.seeds[id]}`;
      row.pick.classList.toggle('active', game.seedPick === id);
      row.buy.disabled = game.coins < CROPS[id].seed;
      row.row.classList.toggle('empty', game.seeds[id] === 0);
    }
    const toolName = game.tool === 'can' ? 'Watering Can' : game.tool === 'hand' ? 'Harvest Hand' : 'Shovel';
    const crop = CROPS[game.seedPick];
    tip.textContent = game.tool === 'can'
      ? `Holding the ${toolName} — click a bed to water it.`
      : game.tool === 'hand'
        ? `Holding the ${toolName} — click a ripe crop to pick it.`
        : `Holding the ${toolName} — click a bed to clear it.`;
    if (game.tool === 'can') tip.textContent += ` Selected seed: ${crop.name} (keys 1–6).`;
    calTitle.textContent = `Year 1 · Day ${game.day} of 28`;
    for (const cell of calGrid.querySelectorAll('.calday')) {
      const day = Number(cell.dataset.day);
      cell.classList.toggle('today', day === ((game.day - 1) % 28) + 1);
      cell.classList.toggle('past', day < ((game.day - 1) % 28) + 1);
    }
    for (const id of CROP_ORDER) {
      basketRows[id].textContent = `×${game.basket[id]}`;
    }
    const count = basketCount(game);
    const value = basketValue(game);
    sellBtn.disabled = count === 0;
    sellValue.textContent = count === 0 ? 'Basket is empty.' : `${count} crops · worth ${value}🪙`;
    for (const goal of GOALS) {
      const prog = goalProgress(game, goal);
      const done = game.goalsDone.has(goal.id);
      goalRows[goal.id].prog.textContent = done ? '✓ done' : `${Math.min(prog, goal.target)}/${goal.target}`;
      goalRows[goal.id].row.classList.toggle('done', done);
    }
    log.innerHTML = '';
    for (const entry of game.log) {
      log.append(el('div', 'logline', `Day ${entry.day}: ${entry.text}`));
    }
  }

  return { refresh, canvas };
}
