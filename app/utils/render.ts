import { GameState, Frog, Car } from '../types/game';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  SAFE_ZONE_HEIGHT,
  LANE_HEIGHT,
  LANE_COUNT,
  COLOR_BG,
  COLOR_SAFE_ZONE,
  COLOR_FISH,
  COLOR_LANE_DIVIDER,
  COLOR_TEXT,
  COLOR_SHARK,
  COLOR_OCTOPUS,
} from '../hooks/constants';

function drawSafeZones(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = COLOR_SAFE_ZONE;
  ctx.fillRect(0, CANVAS_HEIGHT - SAFE_ZONE_HEIGHT, CANVAS_WIDTH, SAFE_ZONE_HEIGHT);
  ctx.fillRect(0, 0, CANVAS_WIDTH, SAFE_ZONE_HEIGHT);

  // Subtle texture dots in slightly lighter purple
  ctx.fillStyle = '#280a60';
  for (let gx = 8; gx < CANVAS_WIDTH; gx += 24) {
    ctx.fillRect(gx, 10, 4, 8);
    ctx.fillRect(gx + 10, 18, 4, 6);
    ctx.fillRect(gx, CANVAS_HEIGHT - SAFE_ZONE_HEIGHT + 10, 4, 8);
    ctx.fillRect(gx + 10, CANVAS_HEIGHT - SAFE_ZONE_HEIGHT + 18, 4, 6);
  }

  // Brand accent line along safe zone edges
  ctx.fillStyle = COLOR_LANE_DIVIDER;
  ctx.fillRect(0, SAFE_ZONE_HEIGHT - 3, CANVAS_WIDTH, 3);
  ctx.fillRect(0, CANVAS_HEIGHT - SAFE_ZONE_HEIGHT, CANVAS_WIDTH, 3);
}

function drawRiver(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = COLOR_BG;
  ctx.fillRect(0, SAFE_ZONE_HEIGHT, CANVAS_WIDTH, LANE_HEIGHT * LANE_COUNT);

  // Lane dividers in brand purple
  ctx.strokeStyle = COLOR_LANE_DIVIDER;
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 20]);
  for (let i = 1; i < LANE_COUNT; i++) {
    const y = SAFE_ZONE_HEIGHT + i * LANE_HEIGHT;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Water shimmer — subtle lighter purple streaks
  ctx.strokeStyle = '#6331F422';
  ctx.lineWidth = 2;
  for (let i = 0; i < LANE_COUNT; i++) {
    const laneTop = SAFE_ZONE_HEIGHT + i * LANE_HEIGHT;
    for (let wy = laneTop + 18; wy < laneTop + LANE_HEIGHT - 8; wy += 16) {
      ctx.beginPath();
      for (let wx = 0; wx < CANVAS_WIDTH; wx += 44) {
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + 22, wy);
      }
      ctx.stroke();
    }
  }
}

// Top-down shark facing direction of travel
function drawShark(ctx: CanvasRenderingContext2D, car: Car): void {
  const { x, y, width: w, height: h, direction } = car;

  // Shadow
  ctx.fillStyle = '#05000f';
  ctx.fillRect(x + 4, y + 4, w, h);

  // Body
  ctx.fillStyle = COLOR_SHARK;
  ctx.fillRect(x + 8, y + 10, w - 16, h - 20);
  ctx.fillRect(x + 16, y + 6, w - 32, h - 12);

  // Belly — coral tint
  ctx.fillStyle = '#ff6d6533';
  ctx.fillRect(x + 20, y + 14, w - 40, h - 28);

  // Tail
  ctx.fillStyle = '#2a0f70';
  if (direction === 1) {
    ctx.fillRect(x, y + 6, 14, 14);
    ctx.fillRect(x, y + h - 20, 14, 14);
    ctx.fillRect(x + 4, y + 16, 8, h - 32);
  } else {
    ctx.fillRect(x + w - 14, y + 6, 14, 14);
    ctx.fillRect(x + w - 14, y + h - 20, 14, 14);
    ctx.fillRect(x + w - 12, y + 16, 8, h - 32);
  }

  // Dorsal fin stripe
  ctx.fillStyle = '#1e0860';
  ctx.fillRect(x + w / 2 - 8, y + 8, 16, 6);

  // Eye
  ctx.fillStyle = '#000000';
  const eyeX = direction === 1 ? x + w - 18 : x + 10;
  ctx.fillRect(eyeX, y + h / 2 - 4, 6, 6);
  ctx.fillStyle = '#FF6D65';
  ctx.fillRect(eyeX + 1, y + h / 2 - 3, 2, 2);

  // Teeth
  ctx.fillStyle = '#ffffff';
  const mouthX = direction === 1 ? x + w - 6 : x;
  ctx.fillRect(mouthX, y + 14, 6, 4);
  ctx.fillRect(mouthX, y + h - 18, 6, 4);
}

// Top-down octopus
function drawOctopus(ctx: CanvasRenderingContext2D, car: Car): void {
  const { x, y, width: w, height: h } = car;
  const cx = Math.floor(x + w / 2);
  const cy = Math.floor(y + h / 2);

  // Shadow
  ctx.fillStyle = '#05000f';
  ctx.fillRect(x + 4, y + 4, w, h);

  // Tentacles
  ctx.fillStyle = '#4a3acc';
  ctx.fillRect(x, cy - 4, 22, 8);
  ctx.fillRect(x + w - 22, cy - 4, 22, 8);
  ctx.fillRect(cx - 4, y, 8, 20);
  ctx.fillRect(cx - 4, y + h - 20, 8, 20);
  ctx.fillRect(x + 6, y + 4, 18, 7);
  ctx.fillRect(x + w - 24, y + 4, 18, 7);
  ctx.fillRect(x + 6, y + h - 11, 18, 7);
  ctx.fillRect(x + w - 24, y + h - 11, 18, 7);

  // Suckers — coral accent
  ctx.fillStyle = '#FF6D65';
  ctx.fillRect(x + 4, cy - 2, 4, 4);
  ctx.fillRect(x + w - 8, cy - 2, 4, 4);
  ctx.fillRect(cx - 2, y + 4, 4, 4);
  ctx.fillRect(cx - 2, y + h - 8, 4, 4);

  // Mantle
  ctx.fillStyle = COLOR_OCTOPUS;
  ctx.fillRect(cx - 16, cy - 16, 32, 32);
  ctx.fillRect(cx - 12, cy - 20, 24, 40);

  // Mantle highlight
  ctx.fillStyle = '#9b8fff';
  ctx.fillRect(cx - 8, cy - 14, 10, 10);

  // Eyes — coral
  ctx.fillStyle = '#FF6D65';
  ctx.fillRect(cx - 10, cy - 4, 7, 7);
  ctx.fillRect(cx + 3, cy - 4, 7, 7);
  ctx.fillStyle = '#000000';
  ctx.fillRect(cx - 8, cy - 2, 3, 3);
  ctx.fillRect(cx + 5, cy - 2, 3, 3);
}

// Top-down goldfish, nose pointing up
function drawGoldfish(ctx: CanvasRenderingContext2D, frog: Frog, flash: boolean): void {
  if (flash) return;

  const x = frog.x;
  const y = frog.y;
  const w = frog.width;
  const h = frog.height;
  const cx = x + w / 2;

  // Tail fan
  ctx.fillStyle = '#ff9e99';
  ctx.fillRect(x + 2, y + h - 14, 12, 12);
  ctx.fillRect(x + w - 14, y + h - 14, 12, 12);
  ctx.fillRect(cx - 6, y + h - 10, 12, 8);

  // Body
  ctx.fillStyle = COLOR_FISH;
  ctx.fillRect(x + 10, y + 8, w - 20, h - 22);

  // Wider midsection
  ctx.fillStyle = '#ff5550';
  ctx.fillRect(x + 6, y + 18, w - 12, h - 36);

  // Head
  ctx.fillStyle = '#e05050';
  ctx.fillRect(x + 14, y + 4, w - 28, 14);

  // Eyes
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 8, y + 6, 8, 8);
  ctx.fillRect(x + w - 16, y + 6, 8, 8);
  ctx.fillStyle = '#000000';
  ctx.fillRect(x + 10, y + 8, 4, 4);
  ctx.fillRect(x + w - 14, y + 8, 4, 4);

  // Mouth
  ctx.fillStyle = '#cc2200';
  ctx.fillRect(cx - 3, y, 6, 5);

  // Pectoral fins
  ctx.fillStyle = '#ff9e99';
  ctx.fillRect(x - 6, y + 20, 8, 14);
  ctx.fillRect(x + w - 2, y + 20, 8, 14);

  // Scale shine — brand purple tint
  ctx.fillStyle = '#6331F455';
  ctx.fillRect(x + 14, y + 22, 5, 5);
  ctx.fillRect(x + w - 19, y + 22, 5, 5);
  ctx.fillRect(cx - 3, y + 30, 5, 5);
}

function drawMiniFish(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = COLOR_FISH;
  ctx.fillRect(x + 3, y + 3, 10, 12);
  ctx.fillStyle = '#ff9e99';
  ctx.fillRect(x + 1, y + 13, 5, 5);
  ctx.fillRect(x + 10, y + 13, 5, 5);
  ctx.fillStyle = '#000';
  ctx.fillRect(x + 4, y + 5, 3, 3);
  ctx.fillRect(x + 9, y + 5, 3, 3);
}

function drawCreature(ctx: CanvasRenderingContext2D, car: Car): void {
  if (car.kind === 'shark') {
    drawShark(ctx, car);
  } else {
    drawOctopus(ctx, car);
  }
}

function drawHUD(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.fillStyle = COLOR_TEXT;
  ctx.font = '12px "Press Start 2P", monospace';

  ctx.fillText(`SCORE ${String(state.score).padStart(5, '0')}`, 16, 30);

  const roundText = `ROUND ${state.round}`;
  ctx.fillText(roundText, CANVAS_WIDTH / 2 - (roundText.length * 7), 30);

  ctx.fillText('LIVES', CANVAS_WIDTH - 160, 30);
  for (let i = 0; i < state.lives; i++) {
    drawMiniFish(ctx, CANVAS_WIDTH - 60 + i * 22, 14);
  }
}

function drawIdleScreen(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(0,0,0,0.80)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Title in brand purple
  ctx.fillStyle = COLOR_LANE_DIVIDER;
  ctx.font = '24px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('KIKKER STEEKT OVER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 60);

  ctx.fillStyle = COLOR_TEXT;
  ctx.font = '11px "Press Start 2P", monospace';
  ctx.fillText('Swim past the sharks & octopuses!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 16);

  // Blinking prompt in coral
  ctx.fillStyle = '#FF6D65';
  ctx.font = '14px "Press Start 2P", monospace';
  const t = Math.floor(Date.now() / 500) % 2;
  if (t === 0) ctx.fillText('PRESS ENTER TO START', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30);

  ctx.textAlign = 'left';
}

function drawGameOverScreen(ctx: CanvasRenderingContext2D, score: number): void {
  ctx.fillStyle = 'rgba(0,0,0,0.85)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.fillStyle = '#FF6D65';
  ctx.font = '28px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 50);

  ctx.fillStyle = COLOR_TEXT;
  ctx.font = '12px "Press Start 2P", monospace';
  ctx.fillText(`FINAL SCORE: ${score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);

  ctx.fillStyle = '#FF6D65';
  const t = Math.floor(Date.now() / 500) % 2;
  if (t === 0) ctx.fillText('PRESS ENTER TO RESTART', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 50);

  ctx.textAlign = 'left';
}

export function renderFrame(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.fillStyle = COLOR_BG;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  drawSafeZones(ctx);
  drawRiver(ctx);

  for (const lane of state.lanes) {
    for (const car of lane.cars) {
      drawCreature(ctx, car);
    }
  }

  const flash = state.status === 'DEAD' && Math.floor(state.flashTimer / 4) % 2 === 0;
  drawGoldfish(ctx, state.frog, flash);

  drawHUD(ctx, state);

  if (state.status === 'IDLE') drawIdleScreen(ctx);
  if (state.status === 'GAME_OVER') drawGameOverScreen(ctx, state.score);

  if (state.status === 'PLAYING' && state.flashTimer > 0 && state.round > 1) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, CANVAS_HEIGHT / 2 - 40, CANVAS_WIDTH, 80);
    ctx.fillStyle = COLOR_LANE_DIVIDER;
    ctx.font = '20px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`ROUND ${state.round}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 8);
    ctx.textAlign = 'left';
  }
}
