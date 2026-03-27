import { GameState, Frog, Car } from '../types/game';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  SAFE_ZONE_HEIGHT,
  LANE_HEIGHT,
  GRID_STEP,
  LANE_COUNT,
  COLOR_BG,
  COLOR_SAFE_ZONE,
  COLOR_FROG,
  COLOR_LANE_DIVIDER,
  COLOR_TEXT,
} from '../hooks/constants';

function drawSafeZones(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = COLOR_SAFE_ZONE;
  // Bottom safe zone
  ctx.fillRect(0, CANVAS_HEIGHT - SAFE_ZONE_HEIGHT, CANVAS_WIDTH, SAFE_ZONE_HEIGHT);
  // Top safe zone
  ctx.fillRect(0, 0, CANVAS_WIDTH, SAFE_ZONE_HEIGHT);
}

function drawRoad(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = COLOR_BG;
  ctx.fillRect(0, SAFE_ZONE_HEIGHT, CANVAS_WIDTH, LANE_HEIGHT * LANE_COUNT);

  // Dashed lane dividers
  ctx.strokeStyle = COLOR_LANE_DIVIDER;
  ctx.lineWidth = 2;
  ctx.setLineDash([20, 15]);

  for (let i = 1; i < LANE_COUNT; i++) {
    const y = SAFE_ZONE_HEIGHT + i * LANE_HEIGHT;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

function drawCar(ctx: CanvasRenderingContext2D, car: Car): void {
  // Car body
  ctx.fillStyle = car.color;
  ctx.fillRect(car.x, car.y + 8, car.width, car.height - 16);

  // Car roof (darker shade)
  ctx.fillStyle = darken(car.color);
  ctx.fillRect(car.x + 12, car.y + 16, car.width - 24, car.height - 32);

  // Wheels (dark)
  ctx.fillStyle = '#111';
  const wheelW = 10;
  const wheelH = 8;
  // front-left
  ctx.fillRect(car.x + 6, car.y + 8, wheelW, wheelH);
  // front-right
  ctx.fillRect(car.x + 6, car.y + car.height - 16, wheelW, wheelH);
  // back-left
  ctx.fillRect(car.x + car.width - 16, car.y + 8, wheelW, wheelH);
  // back-right
  ctx.fillRect(car.x + car.width - 16, car.y + car.height - 16, wheelW, wheelH);

  // Headlights / tail lights
  const isRight = car.direction === 1;
  ctx.fillStyle = isRight ? '#ffffaa' : '#ff3333';
  ctx.fillRect(isRight ? car.x + car.width - 6 : car.x, car.y + 12, 6, 8);
  ctx.fillRect(isRight ? car.x + car.width - 6 : car.x, car.y + car.height - 20, 6, 8);
}

function drawFrog(ctx: CanvasRenderingContext2D, frog: Frog, flash: boolean): void {
  if (flash) return;

  const x = frog.x;
  const y = frog.y;
  const w = frog.width;
  const h = frog.height;

  // Body
  ctx.fillStyle = COLOR_FROG;
  ctx.fillRect(x + 8, y + 10, w - 16, h - 20);

  // Head
  ctx.fillRect(x + 12, y + 4, w - 24, 12);

  // Eyes
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 10, y + 4, 8, 8);
  ctx.fillRect(x + w - 18, y + 4, 8, 8);
  ctx.fillStyle = '#000000';
  ctx.fillRect(x + 12, y + 6, 4, 4);
  ctx.fillRect(x + w - 16, y + 6, 4, 4);

  // Front legs
  ctx.fillStyle = COLOR_FROG;
  ctx.fillRect(x, y + 14, 10, 16);
  ctx.fillRect(x + w - 10, y + 14, 10, 16);

  // Back legs
  ctx.fillRect(x + 2, y + h - 18, 14, 12);
  ctx.fillRect(x + w - 16, y + h - 18, 14, 12);

  // Feet
  ctx.fillRect(x - 4, y + 22, 10, 6);
  ctx.fillRect(x + w - 6, y + 22, 10, 6);
  ctx.fillRect(x - 2, y + h - 14, 14, 6);
  ctx.fillRect(x + w - 12, y + h - 14, 14, 6);
}

function drawHUD(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.fillStyle = COLOR_TEXT;
  ctx.font = '12px "Press Start 2P", monospace';

  // Score
  ctx.fillText(`SCORE ${String(state.score).padStart(5, '0')}`, 16, 30);

  // Round
  const roundText = `ROUND ${state.round}`;
  ctx.fillText(roundText, CANVAS_WIDTH / 2 - (roundText.length * 7), 30);

  // Lives as frog icons
  const livesLabel = 'LIVES';
  ctx.fillText(livesLabel, CANVAS_WIDTH - 160, 30);
  for (let i = 0; i < state.lives; i++) {
    drawMiniFFrog(ctx, CANVAS_WIDTH - 60 + i * 22, 18);
  }
}

function drawMiniFFrog(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = COLOR_FROG;
  ctx.fillRect(x + 3, y + 4, 10, 10);
  ctx.fillRect(x + 4, y + 1, 8, 6);
  ctx.fillStyle = '#000';
  ctx.fillRect(x + 5, y + 2, 2, 2);
  ctx.fillRect(x + 9, y + 2, 2, 2);
}

function drawIdleScreen(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.fillStyle = COLOR_FROG;
  ctx.font = '24px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('KIKKER STEEKT OVER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 60);

  ctx.fillStyle = COLOR_TEXT;
  ctx.font = '12px "Press Start 2P", monospace';
  ctx.fillText('Help the frog cross the road!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);

  ctx.fillStyle = '#ffff00';
  ctx.font = '14px "Press Start 2P", monospace';
  const t = Math.floor(Date.now() / 500) % 2;
  if (t === 0) ctx.fillText('PRESS ENTER TO START', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30);

  ctx.textAlign = 'left';
}

function drawGameOverScreen(ctx: CanvasRenderingContext2D, score: number): void {
  ctx.fillStyle = 'rgba(0,0,0,0.80)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.fillStyle = '#ff4444';
  ctx.font = '28px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 50);

  ctx.fillStyle = COLOR_TEXT;
  ctx.font = '12px "Press Start 2P", monospace';
  ctx.fillText(`FINAL SCORE: ${score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);

  ctx.fillStyle = '#ffff00';
  const t = Math.floor(Date.now() / 500) % 2;
  if (t === 0) ctx.fillText('PRESS ENTER TO RESTART', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 50);

  ctx.textAlign = 'left';
}

function darken(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const factor = 0.6;
  const toHex = (n: number) => Math.round(n * factor).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  state: GameState
): void {
  // Clear
  ctx.fillStyle = COLOR_BG;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  drawSafeZones(ctx);
  drawRoad(ctx);

  // Cars
  for (const lane of state.lanes) {
    for (const car of lane.cars) {
      drawCar(ctx, car);
    }
  }

  // Frog (flash when DEAD)
  const flash = state.status === 'DEAD' && Math.floor(state.flashTimer / 4) % 2 === 0;
  drawFrog(ctx, state.frog, flash);

  drawHUD(ctx, state);

  if (state.status === 'IDLE') drawIdleScreen(ctx);
  if (state.status === 'GAME_OVER') drawGameOverScreen(ctx, state.score);

  // "ROUND X" splash when starting a new round (brief moment)
  if (state.status === 'PLAYING' && state.flashTimer > 0 && state.round > 1) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, CANVAS_HEIGHT / 2 - 40, CANVAS_WIDTH, 80);
    ctx.fillStyle = '#ffff00';
    ctx.font = '20px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`ROUND ${state.round}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 8);
    ctx.textAlign = 'left';
  }
}
