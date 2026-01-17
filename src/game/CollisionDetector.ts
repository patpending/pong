import { Ball } from './Ball';
import { Paddle } from './Paddle';

export class CollisionDetector {
  checkPaddleCollision(ball: Ball, paddle: Paddle): boolean {
    const ballLeft = ball.x - ball.size / 2;
    const ballRight = ball.x + ball.size / 2;
    const ballTop = ball.y - ball.size / 2;
    const ballBottom = ball.y + ball.size / 2;

    const paddleLeft = paddle.x;
    const paddleRight = paddle.x + paddle.width;
    const paddleTop = paddle.y;
    const paddleBottom = paddle.y + paddle.height;

    if (
      ballRight >= paddleLeft &&
      ballLeft <= paddleRight &&
      ballBottom >= paddleTop &&
      ballTop <= paddleBottom
    ) {
      // Calculate hit position on paddle (-1 to 1)
      const hitPosition = (ball.y - (paddle.y + paddle.height / 2)) / (paddle.height / 2);

      // Bounce angle based on hit position
      const maxAngle = Math.PI / 3; // 60 degrees max for more control
      const angle = hitPosition * maxAngle;

      // Base speed
      let speed = Math.sqrt(ball.speedX ** 2 + ball.speedY ** 2);
      const direction = ball.speedX > 0 ? -1 : 1;

      // === SPIN/SLICE MECHANICS ===
      // Paddle velocity adds spin and speed boost
      const paddleVelocity = paddle.velocityY;
      const spinInfluence = 0.4; // How much paddle movement affects ball
      const speedBoostFactor = 0.15; // Speed boost from active paddle movement

      // Add spin: moving paddle adds to Y velocity
      const spinAmount = paddleVelocity * spinInfluence;

      // Speed boost when actively hitting (moving paddle)
      const isActiveHit = Math.abs(paddleVelocity) > 2;
      if (isActiveHit) {
        speed *= (1 + speedBoostFactor * (Math.abs(paddleVelocity) / paddle.speed));
      }

      // Calculate new velocity with spin
      ball.speedX = Math.cos(angle) * speed * direction;
      ball.speedY = Math.sin(angle) * speed + spinAmount;

      // Clamp max speed to prevent ball going too fast
      const maxSpeed = ball.baseSpeed * 2.5;
      const currentSpeed = Math.sqrt(ball.speedX ** 2 + ball.speedY ** 2);
      if (currentSpeed > maxSpeed) {
        const ratio = maxSpeed / currentSpeed;
        ball.speedX *= ratio;
        ball.speedY *= ratio;
      }

      // Push ball out of paddle
      if (direction === -1) {
        ball.x = paddleLeft - ball.size / 2;
      } else {
        ball.x = paddleRight + ball.size / 2;
      }

      // More particles for power shots
      const particleCount = isActiveHit ? 2 : 1;
      for (let i = 0; i < particleCount; i++) {
        ball.spawnParticles(ball.x, ball.y, paddle.color);
      }

      return true;
    }

    return false;
  }
}
