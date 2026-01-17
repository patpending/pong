export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

export const PADDLE_WIDTH = 15;
export const PADDLE_HEIGHT = 100;
export const PADDLE_SPEED = 8;
export const PADDLE_MARGIN = 20;

export const BALL_SIZE = 15;
export const BALL_SPEED = 6;

export const WINNING_SCORE = 5;

export const COLORS = {
  background: '#0a0a0a',
  paddle1: '#00ffff',
  paddle2: '#ff00ff',
  ball: '#ffffff',
  text: '#ffffff',
  accent: '#00ffff',
  accent2: '#ff00ff',
  dimmed: 'rgba(255, 255, 255, 0.3)',
};

export const DIFFICULTY_SPEED_MULTIPLIER = 1.1;
export const DIFFICULTY_PADDLE_SHRINK = 0.95;
export const MIN_PADDLE_HEIGHT_RATIO = 0.6;

export type GameState = 'menu' | 'modeSelect' | 'playing' | 'paused' | 'gameOver' | 'highScores' | 'enterName';

export type GameMode = '2player' | 'cpu1' | 'cpu2'; // cpu1 = CPU is P1, cpu2 = CPU is P2
