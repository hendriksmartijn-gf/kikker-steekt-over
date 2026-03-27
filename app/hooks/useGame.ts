'use client';

import { useEffect, useRef, useCallback } from 'react';
import { GameState, Lane, Car, Frog } from '../types/game';
import { renderFrame } from '../utils/render';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  SAFE_ZONE_HEIGHT,
  LANE_COUNT,
  LANE_HEIGHT,
  FROG_SIZE,
  FROG_START_X,
  FROG_START_Y,
  CAR_WIDTH,
  CAR_HEIGHT,
  CARS_PER_LANE,
  BASE_SPEED,
  SPEED_INCREMENT_PER_ROUND,
  MAX_SPEED,
  DEAD_FLASH_DURATION,
  ROUND_SPLASH_DURATION,
  INITIAL_LIVES,
  SCORE_PER_CROSS,
} from './constants';

// --- Helpers ---

function makeFrog(): Frog {
  return {
    x: FROG_START_X,
    y: FROG_START_Y,
    width: FROG_SIZE,
    height: FROG_SIZE,
  };
}

function makeLanes(round: number): Lane[] {
  const speedMultiplier = Math.min(
    1 + (round - 1) * SPEED_INCREMENT_PER_ROUND,
    MAX_SPEED / BASE_SPEED
  );

  const lanes: Lane[] = [];
  for (let i = 0; i < LANE_COUNT; i++) {
    const direction: 1 | -1 = i % 2 === 0 ? 1 : -1;
    const laneY = SAFE_ZONE_HEIGHT + i * LANE_HEIGHT;
    const baseSpeed = (BASE_SPEED + i * 0.3) * speedMultiplier;
    const speed = Math.min(baseSpeed, MAX_SPEED) * direction;

    const carY = laneY + (LANE_HEIGHT - CAR_HEIGHT) / 2;
    const spacing = CANVAS_WIDTH / CARS_PER_LANE;

    const kind: 'shark' | 'octopus' = i % 2 === 0 ? 'shark' : 'octopus';
    const cars: Car[] = Array.from({ length: CARS_PER_LANE }, (_, j) => ({
      x: j * spacing + (direction === 1 ? 0 : spacing / 2),
      y: carY,
      width: CAR_WIDTH,
      height: CAR_HEIGHT,
      speed,
      direction,
      color: kind === 'shark' ? '#607d8b' : '#9c27b0',
      kind,
    }));

    lanes.push({ y: laneY, direction, baseSpeed, cars });
  }
  return lanes;
}

function makeInitialState(round = 1, lives = INITIAL_LIVES, score = 0): GameState {
  return {
    status: 'IDLE',
    frog: makeFrog(),
    lanes: makeLanes(round),
    lives,
    score,
    round,
    flashTimer: 0,
  };
}

function aabbCollides(a: Frog, b: Car): boolean {
  const margin = 8; // slight forgiveness
  return (
    a.x + margin < b.x + b.width &&
    a.x + a.width - margin > b.x &&
    a.y + margin < b.y + b.height &&
    a.y + a.height - margin > b.y
  );
}

function updateCars(lanes: Lane[]): Lane[] {
  return lanes.map((lane) => ({
    ...lane,
    cars: lane.cars.map((car) => {
      let nx = car.x + car.speed;
      // Wrap around
      if (car.direction === 1 && nx > CANVAS_WIDTH) nx = -CAR_WIDTH;
      if (car.direction === -1 && nx + CAR_WIDTH < 0) nx = CANVAS_WIDTH;
      return { ...car, x: nx };
    }),
  }));
}

// --- Hook ---

export function useGame(canvasRef: React.RefObject<HTMLCanvasElement | null>): void {
  const stateRef = useRef<GameState>(makeInitialState());
  const rafRef = useRef<number>(0);

  const startGame = useCallback((fromRound = 1, lives = INITIAL_LIVES, score = 0) => {
    stateRef.current = {
      ...makeInitialState(fromRound, lives, score),
      status: 'PLAYING',
      flashTimer: fromRound > 1 ? ROUND_SPLASH_DURATION : 0,
    };
  }, []);

  // Keyboard handler
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const state = stateRef.current;

      if (e.code === 'Enter') {
        if (state.status === 'IDLE' || state.status === 'GAME_OVER') {
          startGame(1, INITIAL_LIVES, 0);
        }
        return;
      }

      if (state.status !== 'PLAYING') return;
      if (state.flashTimer > 0 && state.round > 1) return; // during round splash

      const arrowKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
      if (arrowKeys.includes(e.code)) {
        e.preventDefault();
      } else {
        return;
      }

      const { frog } = state;
      let nx = frog.x;
      let ny = frog.y;

      if (e.code === 'ArrowUp') ny -= LANE_HEIGHT;
      if (e.code === 'ArrowDown') ny += LANE_HEIGHT;
      if (e.code === 'ArrowLeft') nx -= LANE_HEIGHT;
      if (e.code === 'ArrowRight') nx += LANE_HEIGHT;

      // Clamp horizontal
      nx = Math.max(0, Math.min(CANVAS_WIDTH - FROG_SIZE, nx));
      // Clamp vertical — can't go below canvas
      ny = Math.min(CANVAS_HEIGHT - FROG_SIZE, ny);

      stateRef.current = {
        ...state,
        frog: { ...frog, x: nx, y: ny },
      };
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [startGame]);

  // Game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const tick = () => {
      const state = stateRef.current;

      if (state.status === 'PLAYING') {
        // Decrement flash timer
        let flashTimer = state.flashTimer > 0 ? state.flashTimer - 1 : 0;

        // Move cars
        const lanes = updateCars(state.lanes);

        // Collision check
        const { frog } = state;
        let hit = false;
        for (const lane of lanes) {
          for (const car of lane.cars) {
            if (aabbCollides(frog, car)) {
              hit = true;
              break;
            }
          }
          if (hit) break;
        }

        if (hit) {
          const lives = state.lives - 1;
          if (lives <= 0) {
            stateRef.current = {
              ...state,
              lanes,
              status: 'DEAD',
              lives: 0,
              flashTimer: DEAD_FLASH_DURATION,
            };
          } else {
            stateRef.current = {
              ...state,
              lanes,
              status: 'DEAD',
              lives,
              flashTimer: DEAD_FLASH_DURATION,
            };
          }
        } else {
          // Check if frog reached the top safe zone
          const reachedTop = frog.y <= SAFE_ZONE_HEIGHT - FROG_SIZE / 2;

          if (reachedTop) {
            const newRound = state.round + 1;
            const newScore = state.score + SCORE_PER_CROSS;
            startGame(newRound, state.lives, newScore);
          } else {
            stateRef.current = { ...state, lanes, flashTimer };
          }
        }
      } else if (state.status === 'DEAD') {
        const flashTimer = state.flashTimer - 1;
        if (flashTimer <= 0) {
          // Transition: game over or respawn
          if (state.lives <= 0) {
            stateRef.current = { ...state, status: 'GAME_OVER', flashTimer: 0 };
          } else {
            // Respawn — reset frog position, keep cars
            stateRef.current = {
              ...state,
              status: 'PLAYING',
              frog: makeFrog(),
              flashTimer: 0,
            };
          }
        } else {
          stateRef.current = { ...state, flashTimer };
        }
      }

      renderFrame(ctx, stateRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };

    // Initial render
    renderFrame(ctx, stateRef.current);
    rafRef.current = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafRef.current);
  }, [canvasRef, startGame]);
}
