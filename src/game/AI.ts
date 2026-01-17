import { Ball } from './Ball';
import { Paddle } from './Paddle';
import { CANVAS_HEIGHT } from '../utils/Constants';

export class AI {
  private targetY: number = 0;
  private lastUpdateTime: number = 0;
  private errorMargin: number = 0;
  private predictionError: number = 0;

  // Base difficulty settings (level 1)
  private baseReactionTime: number = 150; // ms before reacting
  private baseErrorRange: number = 40; // pixels of inaccuracy
  private basePredictionError: number = 30; // error in ball prediction
  private baseSpeedFactor: number = 0.7; // how fast AI moves (0-1)

  // Current difficulty (modified by level)
  private reactionTime: number = 150;
  private errorRange: number = 40;
  private predictionErrorRange: number = 30;
  private speedFactor: number = 0.7;

  setDifficulty(level: number): void {
    // Gradually improve AI with each level, but keep it beatable
    const difficultyScale = Math.min(level - 1, 10) / 10; // Cap at level 11

    // Reaction time: 150ms -> 50ms
    this.reactionTime = this.baseReactionTime - difficultyScale * 100;

    // Error range: 40px -> 10px
    this.errorRange = this.baseErrorRange - difficultyScale * 30;

    // Prediction error: 30px -> 5px
    this.predictionErrorRange = this.basePredictionError - difficultyScale * 25;

    // Speed factor: 0.7 -> 0.95
    this.speedFactor = this.baseSpeedFactor + difficultyScale * 0.25;
  }

  update(paddle: Paddle, ball: Ball, isLeftSide: boolean): void {
    const now = Date.now();

    // Only update target periodically (simulates reaction time)
    if (now - this.lastUpdateTime > this.reactionTime) {
      this.lastUpdateTime = now;
      this.targetY = this.predictBallY(ball, paddle, isLeftSide);

      // Add random error to make AI imperfect
      this.errorMargin = (Math.random() - 0.5) * this.errorRange;
      this.predictionError = (Math.random() - 0.5) * this.predictionErrorRange;
    }

    const targetWithError = this.targetY + this.errorMargin + this.predictionError;
    const paddleCenter = paddle.y + paddle.height / 2;
    const deadZone = paddle.height * 0.15; // Don't move if close enough

    // Move towards target with limited speed
    const diff = targetWithError - paddleCenter;

    if (Math.abs(diff) > deadZone) {
      if (diff > 0) {
        paddle.velocityY = paddle.speed * this.speedFactor;
      } else {
        paddle.velocityY = -paddle.speed * this.speedFactor;
      }
    } else {
      // Add slight wobble when "waiting" to seem more human
      if (Math.random() < 0.02) {
        paddle.velocityY = (Math.random() - 0.5) * paddle.speed * 0.3;
      } else {
        paddle.velocityY = 0;
      }
    }
  }

  private predictBallY(ball: Ball, paddle: Paddle, isLeftSide: boolean): number {
    // Don't track ball if it's moving away
    const ballMovingTowards = isLeftSide ? ball.speedX < 0 : ball.speedX > 0;

    if (!ballMovingTowards) {
      // Return to center-ish position with some randomness
      return CANVAS_HEIGHT / 2 + (Math.random() - 0.5) * 100;
    }

    // Predict where ball will be when it reaches paddle
    const targetX = isLeftSide ? paddle.x + paddle.width : paddle.x;
    const distanceX = Math.abs(targetX - ball.x);
    const timeToReach = distanceX / Math.abs(ball.speedX);

    let predictedY = ball.y + ball.speedY * timeToReach;

    // Account for bounces off top/bottom walls
    let bounces = 0;
    const maxBounces = 3; // Limit calculation complexity

    while ((predictedY < 0 || predictedY > CANVAS_HEIGHT) && bounces < maxBounces) {
      if (predictedY < 0) {
        predictedY = -predictedY;
      } else if (predictedY > CANVAS_HEIGHT) {
        predictedY = 2 * CANVAS_HEIGHT - predictedY;
      }
      bounces++;
    }

    // Clamp to valid range
    predictedY = Math.max(ball.size, Math.min(CANVAS_HEIGHT - ball.size, predictedY));

    return predictedY;
  }
}
