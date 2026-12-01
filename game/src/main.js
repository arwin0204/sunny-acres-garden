// Sunny Acres — boot and the one loop. The game runs on requestAnimationFrame;
// the garden only repaints when something changed or the can is bobbing.
// ?seed=N fixes the weather dice. ?shot=start|play|harvest (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { CROP_ORDER } from './config.js';
import {
  TOOL_CAN, createGame, plant, water, harvest, clearPlot, buySeed,
  sellBasket, endDay, plotAt,
} from './state.js';
import { createGardenRenderer } from './render.js';
import { buildHud } from './hud.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';
import { createRandom } from './random.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : (Math.random() * 4294967296) >>> 0;
const random = createRandom(seed);

const audio = createAudio();
const status = document.getElementById('status');
let game;
let hover = null;

function announce(text) {
  status.textContent = text;
}

function runShot(name) {
  const staged = stageShot(name, random);
  game = staged.game;
  hover = staged.hover;
  const hud = buildHud(game, {});
  const renderer = createGardenRenderer(hud.canvas);
  renderer.setHover(hover);
  // Hold the watering can over the hovered bed, as a player would.
  const centre = renderer.plotCenter(hover.row, hover.col);
  renderer.setCursor({ x: centre.x, y: centre.y - 34 });
  let painted = 0;
  function paint(time) {
    renderer.draw(game, time);
    hud.refresh();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  game = createGame(random);
  let hud;
  let renderer;
  let dirty = true;

  function refresh() {
    hud.refresh();
    dirty = true;
  }

  function act(result) {
    if (!result) return;
    if (result.ok) {
      if (result.sound) audio.play(result.sound);
      if (result.amount) announce(`Harvested ${result.amount} crops.`);
      refresh();
    } else if (result.why) {
      audio.play('error');
      announce(result.why);
    }
  }

  const actions = {
    plant: (plot) => act(plant(game, plot)),
    water: (plot) => act(water(game, plot)),
    harvest: (plot) => act(harvest(game, plot)),
    clear: (plot) => act(clearPlot(game, plot)),
    pickTool: (tool) => {
      game.tool = tool;
      audio.play('plant');
      refresh();
    },
    pickSeed: (id) => {
      game.seedPick = id;
      game.tool = TOOL_CAN;
      refresh();
    },
    buySeed: (id) => act(buySeed(game, id)),
    sellBasket: () => act(sellBasket(game)),
    endDay: () => {
      const summary = endDay(game);
      audio.play('day');
      announce(`Day ${game.day}. ${summary.weather.name}.`);
      refresh();
    },
    toggleMute: (btn) => {
      const muted = audio.toggleMute();
      btn.textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
    },
    nudgeCursor: (key) => {
      const cur = hover || { row: 0, col: 0 };
      const next = { row: cur.row, col: cur.col };
      if (key === 'arrowleft') next.col = Math.max(0, cur.col - 1);
      if (key === 'arrowright') next.col = Math.min(5, cur.col + 1);
      if (key === 'arrowup') next.row = Math.max(0, cur.row - 1);
      if (key === 'arrowdown') next.row = Math.min(3, cur.row + 1);
      hover = next;
      renderer.setHover(next);
      dirty = true;
    },
  };

  hud = buildHud(game, actions);
  renderer = createGardenRenderer(hud.canvas);
  createInput(hud.canvas, renderer, game, actions);
  announce('Sunny Acres. Pick a seed, plant it, water it, harvest it.');

  function frame(time) {
    if (dirty || game.tool === TOOL_CAN) {
      renderer.draw(game, time);
      dirty = false;
    }
    requestAnimationFrame(frame);
  }
  refresh();
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
