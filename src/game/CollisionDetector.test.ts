import { describe, it, expect, beforeEach } from 'vitest';
import { CollisionDetector } from './CollisionDetector';
import { Ball } from './Ball';
import { Paddle } from './Paddle';
import { PADDLE_MARGIN, PADDLE_WIDTH, CANVAS_WIDTH, CANVAS_HEIGHT } from '../utils/Constants';

describe('CollisionDetector', () => {
  let collision: CollisionDetector;
  let ball: Ball;
  let paddle: Paddle;

  beforeEach(() => {
    collision = new CollisionDetector();
    ball = new Ball();
    paddle = new Paddle(PADDLE_MARGIN, '#00ffff');
  });

  describe('checkPaddleCollision', () => {
    it('should detect collision when ball hits paddle', () => {
      // Position ball to hit paddle
      ball.x = PADDLE_MARGIN + PADDLE_WIDTH + ball.size / 2;
      ball.y = paddle.y + paddle.height / 2;
      ball.speedX = -5;
      ball.speedY = 0;

      const result = collision.checkPaddleCollision(ball, paddle);

      expect(result).toBe(true);
    });

    it('should not detect collision when ball misses paddle', () => {
      // Position ball far from paddle
      ball.x = CANVAS_WIDTH / 2;
      ball.y = CANVAS_HEIGHT / 2;
      ball.speedX = 5;
      ball.speedY = 0;

      const result = collision.checkPaddleCollision(ball, paddle);

      expect(result).toBe(false);
    });

    it('should reverse ball X direction on collision', () => {
      ball.x = PADDLE_MARGIN + PADDLE_WIDTH + ball.size / 2;
      ball.y = paddle.y + paddle.height / 2;
      ball.speedX = -5;
      ball.speedY = 0;

      collision.checkPaddleCollision(ball, paddle);

      expect(ball.speedX).toBeGreaterThan(0); // Direction reversed
    });

    it('should add spin when paddle is moving', () => {
      ball.x = PADDLE_MARGIN + PADDLE_WIDTH + ball.size / 2;
      ball.y = paddle.y + paddle.height / 2;
      ball.speedX = -5;
      ball.speedY = 0;
      paddle.velocityY = 8; // Paddle moving down

      collision.checkPaddleCollision(ball, paddle);

      expect(ball.speedY).toBeGreaterThan(0); // Ball should have downward spin
    });

    it('should increase speed on active hit', () => {
      ball.x = PADDLE_MARGIN + PADDLE_WIDTH + ball.size / 2;
      ball.y = paddle.y + paddle.height / 2;
      ball.speedX = -5;
      ball.speedY = 0;
      const initialSpeed = Math.sqrt(ball.speedX ** 2 + ball.speedY ** 2);

      paddle.velocityY = 8; // Active paddle movement
      collision.checkPaddleCollision(ball, paddle);

      const newSpeed = Math.sqrt(ball.speedX ** 2 + ball.speedY ** 2);
      expect(newSpeed).toBeGreaterThan(initialSpeed);
    });

    it('should spawn particles on collision', () => {
      ball.x = PADDLE_MARGIN + PADDLE_WIDTH + ball.size / 2;
      ball.y = paddle.y + paddle.height / 2;
      ball.speedX = -5;
      ball.speedY = 0;

      collision.checkPaddleCollision(ball, paddle);

      expect(ball.particles.length).toBeGreaterThan(0);
    });

    it('should push ball out of paddle on collision', () => {
      ball.x = PADDLE_MARGIN + PADDLE_WIDTH + ball.size / 2;
      ball.y = paddle.y + paddle.height / 2;
      ball.speedX = -5;

      collision.checkPaddleCollision(ball, paddle);

      // Ball should be pushed to right edge of paddle
      expect(ball.x).toBe(PADDLE_MARGIN + PADDLE_WIDTH + ball.size / 2);
    });
  });
});
