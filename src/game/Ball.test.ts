import { describe, it, expect, beforeEach } from 'vitest';
import { Ball } from './Ball';
import { CANVAS_WIDTH, CANVAS_HEIGHT, BALL_SIZE, BALL_SPEED } from '../utils/Constants';

describe('Ball', () => {
  let ball: Ball;

  beforeEach(() => {
    ball = new Ball();
  });

  describe('constructor', () => {
    it('should initialize at center of canvas', () => {
      expect(ball.x).toBe(CANVAS_WIDTH / 2);
      expect(ball.y).toBe(CANVAS_HEIGHT / 2);
    });

    it('should have correct size', () => {
      expect(ball.size).toBe(BALL_SIZE);
    });

    it('should have base speed set', () => {
      expect(ball.baseSpeed).toBe(BALL_SPEED);
    });
  });

  describe('reset', () => {
    it('should reset ball to center', () => {
      ball.x = 100;
      ball.y = 100;
      ball.reset();
      expect(ball.x).toBe(CANVAS_WIDTH / 2);
      expect(ball.y).toBe(CANVAS_HEIGHT / 2);
    });

    it('should set random direction', () => {
      ball.reset();
      // Ball should be moving (speed not zero)
      expect(Math.abs(ball.speedX)).toBeGreaterThan(0);
    });
  });

  describe('update', () => {
    it('should move ball based on speed', () => {
      ball.speedX = 5;
      ball.speedY = 3;
      const initialX = ball.x;
      const initialY = ball.y;

      ball.update();

      expect(ball.x).toBe(initialX + 5);
      expect(ball.y).toBe(initialY + 3);
    });

    it('should bounce off top wall', () => {
      ball.y = 5;
      ball.speedY = -10;
      ball.update();

      expect(ball.speedY).toBeGreaterThan(0); // Direction reversed
    });

    it('should bounce off bottom wall', () => {
      ball.y = CANVAS_HEIGHT - 5;
      ball.speedY = 10;
      ball.update();

      expect(ball.speedY).toBeLessThan(0); // Direction reversed
    });

    it('should return scored left when ball exits right', () => {
      ball.x = CANVAS_WIDTH + 10;
      const result = ball.update();

      expect(result.scored).toBe('left');
    });

    it('should return scored right when ball exits left', () => {
      ball.x = -10;
      const result = ball.update();

      expect(result.scored).toBe('right');
    });

    it('should return null when no score', () => {
      ball.x = CANVAS_WIDTH / 2;
      ball.y = CANVAS_HEIGHT / 2;
      ball.speedX = 1;
      ball.speedY = 1;

      const result = ball.update();

      expect(result.scored).toBeNull();
    });
  });

  describe('setSpeed', () => {
    it('should adjust ball speed by multiplier', () => {
      ball.speedX = 4;
      ball.speedY = 3;

      ball.setSpeed(2);

      const newSpeed = Math.sqrt(ball.speedX ** 2 + ball.speedY ** 2);
      expect(newSpeed).toBeCloseTo(ball.baseSpeed * 2, 1);
    });
  });

  describe('particles', () => {
    it('should spawn particles', () => {
      expect(ball.particles.length).toBe(0);

      ball.spawnParticles(100, 100, '#ffffff');

      expect(ball.particles.length).toBeGreaterThan(0);
    });

    it('should update and remove particles over time', () => {
      ball.spawnParticles(100, 100, '#ffffff');
      const initialCount = ball.particles.length;

      // Simulate many updates to decay particles
      for (let i = 0; i < 50; i++) {
        ball.updateParticles();
      }

      expect(ball.particles.length).toBeLessThan(initialCount);
    });
  });
});
