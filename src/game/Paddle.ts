import { CANVAS_HEIGHT, PADDLE_WIDTH, PADDLE_HEIGHT, PADDLE_SPEED } from '../utils/Constants';

export class Paddle {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  color: string;
  baseHeight: number;
  velocityY: number = 0;

  constructor(x: number, color: string) {
    this.x = x;
    this.y = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2;
    this.width = PADDLE_WIDTH;
    this.height = PADDLE_HEIGHT;
    this.baseHeight = PADDLE_HEIGHT;
    this.speed = PADDLE_SPEED;
    this.color = color;
  }

  moveUp(): void {
    this.velocityY = -this.speed;
  }

  moveDown(): void {
    this.velocityY = this.speed;
  }

  stop(): void {
    this.velocityY = 0;
  }

  update(): void {
    this.y += this.velocityY;

    if (this.y < 0) {
      this.y = 0;
    }
    if (this.y + this.height > CANVAS_HEIGHT) {
      this.y = CANVAS_HEIGHT - this.height;
    }
  }

  setHeight(height: number): void {
    const centerY = this.y + this.height / 2;
    this.height = height;
    this.y = centerY - height / 2;

    if (this.y < 0) this.y = 0;
    if (this.y + this.height > CANVAS_HEIGHT) {
      this.y = CANVAS_HEIGHT - this.height;
    }
  }

  reset(): void {
    this.y = CANVAS_HEIGHT / 2 - this.height / 2;
    this.velocityY = 0;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 20;
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);

    ctx.shadowColor = this.color;
    ctx.shadowBlur = 40;
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x + 2, this.y + 2, this.width - 4, this.height - 4);

    ctx.shadowBlur = 0;
  }
}
