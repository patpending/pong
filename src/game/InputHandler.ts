import { Paddle } from './Paddle';
import { CANVAS_HEIGHT } from '../utils/Constants';

export class InputHandler {
  private keys: Set<string> = new Set();
  private onPauseCallback: (() => void) | null = null;
  private onEnterCallback: (() => void) | null = null;
  private onKeyCallback: ((key: string) => void) | null = null;

  // Mouse control
  private mouseY: number = CANVAS_HEIGHT / 2;
  private mouseActive: boolean = false;

  constructor() {
    window.addEventListener('keydown', this.handleKeyDown.bind(this));
    window.addEventListener('keyup', this.handleKeyUp.bind(this));
  }

  setupMouseControl(canvas: HTMLCanvasElement): void {
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const scaleY = canvas.height / rect.height;
      this.mouseY = (e.clientY - rect.top) * scaleY;
      this.mouseActive = true;
    });

    canvas.addEventListener('mouseleave', () => {
      this.mouseActive = false;
    });

    canvas.addEventListener('mouseenter', () => {
      this.mouseActive = true;
    });
  }

  private handleKeyDown(e: KeyboardEvent): void {
    this.keys.add(e.key);

    // Disable mouse when keyboard is used
    if (['w', 'W', 's', 'S', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      this.mouseActive = false;
    }

    if (e.key === ' ' || e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      this.onPauseCallback?.();
    }

    if (e.key === 'Enter') {
      this.onEnterCallback?.();
    }

    this.onKeyCallback?.(e.key);
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.keys.delete(e.key);
  }

  onPause(callback: () => void): void {
    this.onPauseCallback = callback;
  }

  onEnter(callback: () => void): void {
    this.onEnterCallback = callback;
  }

  onKey(callback: (key: string) => void): void {
    this.onKeyCallback = callback;
  }

  clearKeyCallback(): void {
    this.onKeyCallback = null;
  }

  private updatePaddleWithMouse(paddle: Paddle): void {
    const targetY = this.mouseY - paddle.height / 2;
    const diff = targetY - paddle.y;
    const deadZone = 3;

    if (Math.abs(diff) > deadZone) {
      // Move towards mouse position with paddle speed
      // Use a higher multiplier for more responsive mouse control
      const moveSpeed = Math.min(Math.abs(diff), paddle.speed * 1.5);
      if (diff > 0) {
        paddle.velocityY = moveSpeed;
      } else {
        paddle.velocityY = -moveSpeed;
      }
    } else {
      paddle.velocityY = 0;
    }
  }

  updatePaddles(paddle1: Paddle, paddle2: Paddle): void {
    // Player 1: W/S or Mouse
    const p1KeyPressed = this.keys.has('w') || this.keys.has('W') || this.keys.has('s') || this.keys.has('S');

    if (p1KeyPressed) {
      if (this.keys.has('w') || this.keys.has('W')) {
        paddle1.moveUp();
      } else if (this.keys.has('s') || this.keys.has('S')) {
        paddle1.moveDown();
      }
    } else if (this.mouseActive) {
      this.updatePaddleWithMouse(paddle1);
    } else {
      paddle1.stop();
    }

    // Player 2: Arrow Up/Down
    if (this.keys.has('ArrowUp')) {
      paddle2.moveUp();
    } else if (this.keys.has('ArrowDown')) {
      paddle2.moveDown();
    } else {
      paddle2.stop();
    }
  }

  isKeyPressed(key: string): boolean {
    return this.keys.has(key);
  }

  updatePaddle1Only(paddle1: Paddle): void {
    // Player 1: W/S or Mouse
    const p1KeyPressed = this.keys.has('w') || this.keys.has('W') || this.keys.has('s') || this.keys.has('S');

    if (p1KeyPressed) {
      if (this.keys.has('w') || this.keys.has('W')) {
        paddle1.moveUp();
      } else if (this.keys.has('s') || this.keys.has('S')) {
        paddle1.moveDown();
      }
    } else if (this.mouseActive) {
      this.updatePaddleWithMouse(paddle1);
    } else {
      paddle1.stop();
    }
  }

  updatePaddle2Only(paddle2: Paddle): void {
    // Player 2: Arrow Up/Down or Mouse
    const p2KeyPressed = this.keys.has('ArrowUp') || this.keys.has('ArrowDown');

    if (p2KeyPressed) {
      if (this.keys.has('ArrowUp')) {
        paddle2.moveUp();
      } else if (this.keys.has('ArrowDown')) {
        paddle2.moveDown();
      }
    } else if (this.mouseActive) {
      this.updatePaddleWithMouse(paddle2);
    } else {
      paddle2.stop();
    }
  }
}
