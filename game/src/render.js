// Sunny Acres — the garden canvas. Every plant is drawn from its crop
// and growth stage, so a bed reads at a glance: seed, sprout, bush, ripe.
import { COLS, ROWS, PLOT, CROPS, PALETTE } from './config.js';

const CANVAS_W = COLS * PLOT.w + (COLS - 1) * PLOT.gap + 40;
const CANVAS_H = ROWS * PLOT.h + (ROWS - 1) * PLOT.gap + 40;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, size, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size * 0.55, size * 0.42, size * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function fruit(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
}

// One plant, drawn at (cx, baseY) with a size scale: stage 0 is two
// specks of seed, stage 3 is the full plant with its fruit showing.
function drawPlant(ctx, crop, stage, cx, baseY, scale) {
  const s = scale;
  if (stage === 0) {
    ctx.fillStyle = '#e8d9a0';
    ctx.beginPath();
    ctx.arc(cx - 5 * s, baseY - 4 * s, 2.6 * s, 0, Math.PI * 2);
    ctx.arc(cx + 5 * s, baseY - 3 * s, 2.6 * s, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (stage === 1) {
    ctx.strokeStyle = crop.sprout;
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx - 3 * s, baseY - 12 * s, cx - 8 * s, baseY - 16 * s);
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx + 3 * s, baseY - 12 * s, cx + 8 * s, baseY - 16 * s);
    ctx.stroke();
    leaf(ctx, cx - 8 * s, baseY - 15 * s, 7 * s, crop.sprout, -0.5);
    leaf(ctx, cx + 8 * s, baseY - 15 * s, 7 * s, crop.sprout, 0.5);
    return;
  }
  // Stages 2 and 3 share a bushy body; stage 3 adds the fruit.
  const tall = crop.name === 'Corn' ? 1.5 : crop.name === 'Pumpkin' ? 0.8 : 1;
  const h = 34 * s * tall;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 3.4 * s;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx - 4 * s, baseY - h * 0.6, cx - 2 * s, baseY - h);
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + 4 * s, baseY - h * 0.6, cx + 3 * s, baseY - h);
  ctx.stroke();
  leaf(ctx, cx - 14 * s, baseY - h * 0.45, 13 * s, crop.leaf, -0.9);
  leaf(ctx, cx + 14 * s, baseY - h * 0.45, 13 * s, crop.leaf, 0.9);
  leaf(ctx, cx - 8 * s, baseY - h * 0.8, 12 * s, crop.leaf, -0.4);
  leaf(ctx, cx + 9 * s, baseY - h * 0.85, 12 * s, crop.leaf, 0.4);
  leaf(ctx, cx, baseY - h * 0.95, 11 * s, crop.leaf, 0);
  if (stage === 3) {
    if (crop.name === 'Corn') {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(cx - 10 * s, baseY - h * 0.5, 5 * s, 11 * s, 0.25, 0, Math.PI * 2);
      ctx.ellipse(cx + 10 * s, baseY - h * 0.55, 5 * s, 11 * s, -0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.name === 'Pumpkin') {
      fruit(ctx, cx - 12 * s, baseY - 8 * s, 11 * s, crop.fruit);
      fruit(ctx, cx + 12 * s, baseY - 7 * s, 9 * s, crop.fruit);
    } else if (crop.name === 'Carrot') {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.moveTo(cx - 7 * s, baseY - 12 * s);
      ctx.lineTo(cx + 7 * s, baseY - 12 * s);
      ctx.lineTo(cx, baseY - 1 * s);
      ctx.closePath();
      ctx.fill();
    } else if (crop.name === 'Lettuce') {
      fruit(ctx, cx, baseY - h * 0.45, 12 * s, crop.fruit);
    } else if (crop.name === 'Strawberry') {
      fruit(ctx, cx - 11 * s, baseY - h * 0.4, 5.5 * s, crop.fruit);
      fruit(ctx, cx + 10 * s, baseY - h * 0.5, 5.5 * s, crop.fruit);
      fruit(ctx, cx, baseY - h * 0.25, 6 * s, crop.fruit);
    } else {
      // Tomato: a cluster of red rounds.
      fruit(ctx, cx - 11 * s, baseY - h * 0.45, 7 * s, crop.fruit);
      fruit(ctx, cx + 11 * s, baseY - h * 0.5, 7 * s, crop.fruit);
      fruit(ctx, cx, baseY - h * 0.3, 7.5 * s, crop.fruit);
    }
  }
}

function drawCan(ctx, x, y, s) {
  // The watering can, held at the cursor: body, spout, handle, drops.
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#3fa7d6';
  roundRect(ctx, -16 * s, -10 * s, 30 * s, 20 * s, 5 * s);
  ctx.fill();
  ctx.fillStyle = '#2b7ea6';
  ctx.beginPath();
  ctx.moveTo(13 * s, -6 * s);
  ctx.lineTo(26 * s, -14 * s);
  ctx.lineTo(28 * s, -9 * s);
  ctx.lineTo(14 * s, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2b7ea6';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.arc(-16 * s, 0, 9 * s, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#7cc9e8';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc((26 + i * 3) * s, (-2 + i * 7) * s, 2 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function createGardenRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let hover = null;
  let cursor = null;

  function plotRect(row, col) {
    return {
      x: 20 + col * (PLOT.w + PLOT.gap),
      y: 20 + row * (PLOT.h + PLOT.gap),
      w: PLOT.w,
      h: PLOT.h,
    };
  }

  function draw(game, time) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== CANVAS_W * dpr) {
      canvas.width = CANVAS_W * dpr;
      canvas.height = CANVAS_H * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Grass.
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = PALETTE.grassDark;
    for (let i = 0; i < 26; i += 1) {
      const gx = (i * 97) % CANVAS_W;
      const gy = (i * 61) % CANVAS_H;
      ctx.beginPath();
      ctx.arc(gx, gy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const plot of game.plots) {
      const r = plotRect(plot.row, plot.col);
      const wet = plot.moisture >= 70;
      ctx.fillStyle = plot.withered ? '#6b4a2a' : wet ? PALETTE.soilWet : PALETTE.soil;
      roundRect(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.fill();
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 3;
      for (let f = 1; f <= 3; f += 1) {
        const fy = r.y + (r.h * f) / 4;
        ctx.beginPath();
        ctx.moveTo(r.x + 10, fy);
        ctx.lineTo(r.x + r.w - 10, fy);
        ctx.stroke();
      }
      if (plot.crop) {
        const crop = CROPS[plot.crop];
        const cx = r.x + r.w / 2;
        const baseY = r.y + r.h - 16;
        if (plot.withered) {
          ctx.strokeStyle = '#c9a86a';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(cx - 10, baseY);
          ctx.lineTo(cx - 2, baseY - 22);
          ctx.moveTo(cx + 8, baseY);
          ctx.lineTo(cx + 2, baseY - 18);
          ctx.stroke();
        } else {
          const bob = plot.justWatered ? Math.sin(time / 130) * 1.5 : 0;
          drawPlant(ctx, crop, plot.stage, cx, baseY + bob, 1.05);
        }
        // Moisture bar + stage pips.
        const barW = r.w - 28;
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        roundRect(ctx, r.x + 14, r.y + 8, barW, 7, 3.5);
        ctx.fill();
        ctx.fillStyle = plot.moisture >= 70 ? '#5ec4ee' : plot.moisture >= 30 ? '#e8c25a' : '#e05a3a';
        roundRect(ctx, r.x + 14, r.y + 8, Math.max(7, barW * (plot.moisture / 100)), 7, 3.5);
        ctx.fill();
        ctx.fillStyle = '#fff8e7';
        ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'left';
        const label = plot.withered ? 'Withered!' : plot.stage === 3 ? 'RIPE!' : `${crop.name} ${plot.stage + 1}/4`;
        ctx.fillText(label, r.x + 14, r.y + r.h - 8);
        if (plot.stage === 3 && !plot.withered) {
          ctx.fillStyle = '#ffd94a';
          ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText('★ harvest', r.x + r.w - 10, r.y + r.h - 8);
          ctx.textAlign = 'left';
        }
      } else {
        ctx.fillStyle = 'rgba(255,248,231,0.5)';
        ctx.font = '12px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('empty bed', r.x + r.w / 2, r.y + r.h / 2 + 4);
        ctx.textAlign = 'left';
      }
      if (hover && hover.row === plot.row && hover.col === plot.col) {
        ctx.strokeStyle = '#fff8e7';
        ctx.lineWidth = 3;
        roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 14);
        ctx.stroke();
      }
    }
    // The watering can follows the cursor while it is the active tool.
    if (cursor && game.tool === 'can') drawCan(ctx, cursor.x, cursor.y - 18, 1.15);
  }

  function plotCenter(row, col) {
    const r = plotRect(row, col);
    return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
  }

  function pickPlot(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((clientY - rect.top) / rect.height) * CANVAS_H;
    cursor = { x, y };
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const r = plotRect(row, col);
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { row, col };
      }
    }
    return null;
  }

  return {
    draw,
    pickPlot,
    plotCenter,
    setHover(value) { hover = value; },
    setCursor(value) { cursor = value; },
    clearCursor() { cursor = null; },
    width: CANVAS_W,
    height: CANVAS_H,
  };
}
