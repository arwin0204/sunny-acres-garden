// Sunny Acres — mouse and keyboard. Clicking a bed applies the active
// tool; keys pick tools and seeds, Space ends the day.
import { CROP_ORDER } from './config.js';
import { TOOL_CAN, TOOL_HAND, TOOL_SHOVEL, plotAt } from './state.js';

export function createInput(canvas, renderer, game, actions) {
  function applyAt(row, col) {
    const plot = plotAt(game, row, col);
    let result;
    if (game.tool === TOOL_CAN) result = actions.water(plot);
    else if (game.tool === TOOL_HAND) result = actions.harvest(plot);
    else result = actions.clear(plot);
    return result;
  }

  canvas.addEventListener('mousemove', (event) => {
    const hit = renderer.pickPlot(event.clientX, event.clientY);
    renderer.setHover(hit);
  });
  canvas.addEventListener('mouseleave', () => {
    renderer.setHover(null);
    renderer.clearCursor();
  });
  canvas.addEventListener('click', (event) => {
    const hit = renderer.pickPlot(event.clientX, event.clientY);
    if (!hit) return;
    if (game.tool === TOOL_CAN && event.shiftKey) {
      // Shift-click with the can plants the selected seed instead.
      actions.plant(plotAt(game, hit.row, hit.col));
      return;
    }
    // With the can in hand, clicking an empty bed plants the picked seed;
    // clicking a planted bed waters it. That keeps one tool doing the two
    // most common jobs, exactly as the screenshots show.
    const plot = plotAt(game, hit.row, hit.col);
    if (game.tool === TOOL_CAN && !plot.crop && !plot.withered) {
      actions.plant(plot);
      return;
    }
    applyAt(hit.row, hit.col);
  });

  window.addEventListener('keydown', (event) => {
    if (event.target && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA')) return;
    const key = event.key.toLowerCase();
    if (key === 'q') actions.pickTool(TOOL_CAN);
    else if (key === 'e') actions.pickTool(TOOL_HAND);
    else if (key === 'r') actions.pickTool(TOOL_SHOVEL);
    else if (key === ' ') {
      event.preventDefault();
      actions.endDay();
    } else if (key >= '1' && key <= '6') {
      actions.pickSeed(CROP_ORDER[Number(key) - 1]);
    } else if (key === 'arrowleft' || key === 'arrowright' || key === 'arrowup' || key === 'arrowdown') {
      event.preventDefault();
      actions.nudgeCursor(key);
    }
  });
}
