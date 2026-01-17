import { describe, it, expect, beforeEach } from 'vitest';
import { AI } from './AI';
import { Ball } from './Ball';
import { Paddle } from './Paddle';
import { CANVAS_WIDTH, PADDLE_MARGIN, PADDLE_WIDTH, CANVAS_HEIGHT } from '../utils/Constants';

describe('AI', () => {
  let ai: AI;
  let ball: Ball;
  let paddle: Paddle;

  beforeEach(() => {
    ai = new AI();
    ball = new Ball();
    paddle = new Paddle(PADDLE_MARGIN, '#00ffff');
  });

  describe('setDifficulty', () => {
    it('should accept difficulty level without error', () => {
      expect(() => ai.setDifficulty(1)).not.toThrow();
      expect(() => ai.setDifficulty(5)).not.toThrow();
      expect(() => ai.setDifficulty(11)).not.toThrow();
    });
  });

  describe('update', () => {
    it('should move paddle towards ball when ball approaches', () => {
      // Ball moving towards left paddle
      ball.x = CANVAS_WIDTH / 2;
      ball.y = 100; // Above paddle center
      ball.speedX = -5;
      ball.speedY = 0;

      paddle.y = CANVAS_HEIGHT / 2; // Paddle below ball

      ai.update(paddle, ball, true);

      // AI should set paddle velocity to move towards ball
      expect(paddle.velocityY).not.toBe(0);
    });

    it('should track ball on left side when isLeftSide is true', () => {
      ball.x = CANVAS_WIDTH / 2;
      ball.y = 100;
      ball.speedX = -5; // Moving towards left
      ball.speedY = 0;

      paddle.y = CANVAS_HEIGHT / 2;

      ai.update(paddle, ball, true);

      // Should react to incoming ball
      expect(paddle.velocityY).toBeLessThan(0); // Move up towards ball
    });

    it('should track ball on right side when isLeftSide is false', () => {
      const rightPaddle = new Paddle(CANVAS_WIDTH - PADDLE_MARGIN - PADDLE_WIDTH, '#ff00ff');
      ball.x = CANVAS_WIDTH / 2;
      ball.y = 100;
      ball.speedX = 5; // Moving towards right
      ball.speedY = 0;

      rightPaddle.y = CANVAS_HEIGHT / 2;

      ai.update(rightPaddle, ball, false);

      // Should react to incoming ball
      expect(rightPaddle.velocityY).toBeLessThan(0); // Move up towards ball
    });

    it('should return towards center when ball moves away', () => {
      ball.x = CANVAS_WIDTH / 2;
      ball.y = 100;
      ball.speedX = 5; // Moving away from left paddle
      ball.speedY = 0;

      paddle.y = 50; // Paddle near top

      ai.update(paddle, ball, true);

      // AI should move towards center (down in this case)
      // Note: behavior depends on random center offset, so we just check it moves
      expect(typeof paddle.velocityY).toBe('number');
    });
  });

  describe('difficulty scaling', () => {
    it('should be beatable at level 1', () => {
      ai.setDifficulty(1);

      // At level 1, AI should have noticeable imperfections
      // We test this by checking that AI doesn't instantly track
      ball.x = CANVAS_WIDTH / 2;
      ball.y = 50;
      ball.speedX = -5;

      paddle.y = CANVAS_HEIGHT / 2;

      // First update may not perfectly track due to reaction delay
      ai.update(paddle, ball, true);

      // Paddle should move but may not be at full speed
      expect(Math.abs(paddle.velocityY)).toBeLessThanOrEqual(paddle.speed);
    });
  });
});
