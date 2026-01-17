import { describe, it, expect, beforeEach } from 'vitest';
import { Paddle } from './Paddle';
import { CANVAS_HEIGHT, PADDLE_WIDTH, PADDLE_HEIGHT, PADDLE_SPEED } from '../utils/Constants';

describe('Paddle', () => {
  let paddle: Paddle;

  beforeEach(() => {
    paddle = new Paddle(20, '#00ffff');
  });

  describe('constructor', () => {
    it('should initialize at correct x position', () => {
      expect(paddle.x).toBe(20);
    });

    it('should initialize at vertical center', () => {
      expect(paddle.y).toBe(CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2);
    });

    it('should have correct dimensions', () => {
      expect(paddle.width).toBe(PADDLE_WIDTH);
      expect(paddle.height).toBe(PADDLE_HEIGHT);
    });

    it('should have correct color', () => {
      expect(paddle.color).toBe('#00ffff');
    });

    it('should have correct speed', () => {
      expect(paddle.speed).toBe(PADDLE_SPEED);
    });

    it('should start with zero velocity', () => {
      expect(paddle.velocityY).toBe(0);
    });
  });

  describe('movement', () => {
    it('should set negative velocity when moving up', () => {
      paddle.moveUp();
      expect(paddle.velocityY).toBe(-PADDLE_SPEED);
    });

    it('should set positive velocity when moving down', () => {
      paddle.moveDown();
      expect(paddle.velocityY).toBe(PADDLE_SPEED);
    });

    it('should set zero velocity when stopped', () => {
      paddle.moveDown();
      paddle.stop();
      expect(paddle.velocityY).toBe(0);
    });
  });

  describe('update', () => {
    it('should move paddle based on velocity', () => {
      const initialY = paddle.y;
      paddle.velocityY = 5;
      paddle.update();

      expect(paddle.y).toBe(initialY + 5);
    });

    it('should not go above canvas top', () => {
      paddle.y = 5;
      paddle.velocityY = -10;
      paddle.update();

      expect(paddle.y).toBe(0);
    });

    it('should not go below canvas bottom', () => {
      paddle.y = CANVAS_HEIGHT - paddle.height - 5;
      paddle.velocityY = 10;
      paddle.update();

      expect(paddle.y).toBe(CANVAS_HEIGHT - paddle.height);
    });
  });

  describe('reset', () => {
    it('should reset paddle to center', () => {
      paddle.y = 100;
      paddle.velocityY = 5;
      paddle.reset();

      expect(paddle.y).toBe(CANVAS_HEIGHT / 2 - paddle.height / 2);
      expect(paddle.velocityY).toBe(0);
    });
  });

  describe('setHeight', () => {
    it('should change paddle height', () => {
      paddle.setHeight(50);
      expect(paddle.height).toBe(50);
    });

    it('should maintain center position when height changes', () => {
      const centerBefore = paddle.y + paddle.height / 2;
      paddle.setHeight(50);
      const centerAfter = paddle.y + paddle.height / 2;

      expect(centerAfter).toBeCloseTo(centerBefore, 1);
    });

    it('should clamp to canvas bounds after height change', () => {
      paddle.y = 10;
      paddle.setHeight(200);

      expect(paddle.y).toBeGreaterThanOrEqual(0);
      expect(paddle.y + paddle.height).toBeLessThanOrEqual(CANVAS_HEIGHT);
    });
  });
});
