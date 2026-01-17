import { CANVAS_WIDTH, CANVAS_HEIGHT, BALL_SIZE, BALL_SPEED, COLORS } from '../utils/Constants';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export class Ball {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  baseSpeed: number;
  particles: Particle[] = [];

  constructor() {
    this.x = CANVAS_WIDTH / 2;
    this.y = CANVAS_HEIGHT / 2;
    this.size = BALL_SIZE;
    this.baseSpeed = BALL_SPEED;
    this.speedX = BALL_SPEED;
    this.speedY = BALL_SPEED;
    this.reset();
  }

  reset(): void {
    this.x = CANVAS_WIDTH / 2;
    this.y = CANVAS_HEIGHT / 2;

    const angle = (Math.random() * Math.PI / 4) - Math.PI / 8;
    const direction = Math.random() > 0.5 ? 1 : -1;

    this.speedX = Math.cos(angle) * this.baseSpeed * direction;
    this.speedY = Math.sin(angle) * this.baseSpeed;
  }

  setSpeed(multiplier: number): void {
    const currentSpeed = Math.sqrt(this.speedX ** 2 + this.speedY ** 2);
    const newSpeed = this.baseSpeed * multiplier;
    const ratio = newSpeed / currentSpeed;

    this.speedX *= ratio;
    this.speedY *= ratio;
  }

  update(): { scored: 'left' | 'right' | null } {
    this.x += this.speedX;
    this.y += this.speedY;

    if (this.y - this.size / 2 <= 0 || this.y + this.size / 2 >= CANVAS_HEIGHT) {
      this.speedY = -this.speedY;
      this.y = this.y - this.size / 2 <= 0 ? this.size / 2 : CANVAS_HEIGHT - this.size / 2;
      this.spawnParticles(this.x, this.y, COLORS.ball);
    }

    if (this.x < 0) {
      return { scored: 'right' };
    }
    if (this.x > CANVAS_WIDTH) {
      return { scored: 'left' };
    }

    this.updateParticles();

    return { scored: null };
  }

  spawnParticles(x: number, y: number, color: string): void {
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * (2 + Math.random() * 2),
        vy: Math.sin(angle) * (2 + Math.random() * 2),
        life: 1,
        color,
      });
    }
  }

  updateParticles(): void {
    this.particles = this.particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.03;
      return p.life > 0;
    });
  }

  draw(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.shadowColor = COLORS.ball;
    ctx.shadowBlur = 25;
    ctx.fillStyle = COLORS.ball;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;

    const gradient = ctx.createRadialGradient(
      this.x - this.size / 4,
      this.y - this.size / 4,
      0,
      this.x,
      this.y,
      this.size / 2
    );
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0.2)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size / 2, 0, Math.PI * 2);
    ctx.fill();
  }
}
