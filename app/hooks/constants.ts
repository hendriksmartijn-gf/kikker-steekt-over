// Canvas dimensions
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

// Layout
export const SAFE_ZONE_HEIGHT = 80;
export const LANE_COUNT = 5;
export const LANE_HEIGHT = (CANVAS_HEIGHT - SAFE_ZONE_HEIGHT * 2) / LANE_COUNT; // 88px
export const GRID_STEP = LANE_HEIGHT;

// Frog dimensions (slightly smaller than grid step)
export const FROG_SIZE = 56;

// Frog start position (centered in bottom safe zone)
export const FROG_START_X = CANVAS_WIDTH / 2 - FROG_SIZE / 2;
export const FROG_START_Y = CANVAS_HEIGHT - SAFE_ZONE_HEIGHT + (SAFE_ZONE_HEIGHT - FROG_SIZE) / 2;

// Car dimensions
export const CAR_WIDTH = 100;
export const CAR_HEIGHT = 54;

// Cars per lane
export const CARS_PER_LANE = 3;

// Speed constants
export const BASE_SPEED = 2;
export const SPEED_INCREMENT_PER_ROUND = 0.4;
export const MAX_SPEED = 6;

// Game timings (in frames at 60fps)
export const DEAD_FLASH_DURATION = 90; // ~1.5s
export const ROUND_SPLASH_DURATION = 90;

// Lives
export const INITIAL_LIVES = 3;

// Score
export const SCORE_PER_CROSS = 100;

// Colors
export const COLOR_BG = '#1a1a2e';
export const COLOR_SAFE_ZONE = '#0d3b0d';
export const COLOR_LANE_DIVIDER = '#ffff00';
export const COLOR_FROG = '#00ff41';
export const COLOR_TEXT = '#00ff41';

export const CAR_COLORS = ['#ff3333', '#ffff00', '#00ffff', '#ff8800', '#ff44ff'];
