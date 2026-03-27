export type GameStatus = 'IDLE' | 'PLAYING' | 'DEAD' | 'GAME_OVER';

export interface Frog {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Car {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  direction: 1 | -1; // 1 = right, -1 = left
  color: string;
  kind: 'shark' | 'octopus';
}

export interface Lane {
  y: number;
  direction: 1 | -1;
  baseSpeed: number;
  cars: Car[];
}

export interface GameState {
  status: GameStatus;
  frog: Frog;
  lanes: Lane[];
  lives: number;
  score: number;
  round: number;
  flashTimer: number;
}
