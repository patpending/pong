import { Ball } from './Ball';
import { Paddle } from './Paddle';
import { InputHandler } from './InputHandler';
import { CollisionDetector } from './CollisionDetector';
import { AI } from './AI';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  PADDLE_MARGIN,
  PADDLE_WIDTH,
  COLORS,
  WINNING_SCORE,
  DIFFICULTY_SPEED_MULTIPLIER,
  DIFFICULTY_PADDLE_SHRINK,
  MIN_PADDLE_HEIGHT_RATIO,
  PADDLE_HEIGHT,
} from '../utils/Constants';
import type { GameState, GameMode } from '../utils/Constants';
import { getHighScores, saveHighScore, isHighScore } from '../utils/Storage';
import type { HighScore } from '../utils/Storage';

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private ball: Ball;
  private paddle1: Paddle;
  private paddle2: Paddle;
  private input: InputHandler;
  private collision: CollisionDetector;
  private ai: AI;

  private state: GameState = 'menu';
  private gameMode: GameMode = '2player';
  private menuSelection: number = 0; // 0 = 2P, 1 = vs CPU (you P1), 2 = vs CPU (you P2)
  private score1: number = 0;
  private score2: number = 0;
  private level: number = 1;
  private winner: 1 | 2 | null = null;

  private screenShake: number = 0;
  private speedMultiplier: number = 1;

  // High score entry
  private playerName: string = '';
  private newHighScoreRank: number = 0;

  // Animation
  private animationTime: number = 0;
  private highScoreDisplayIndex: number = 0;
  private highScores: HighScore[] = [];

  // CRT effect
  private scanlineOffset: number = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.canvas.width = CANVAS_WIDTH;
    this.canvas.height = CANVAS_HEIGHT;

    this.ball = new Ball();
    this.paddle1 = new Paddle(PADDLE_MARGIN, COLORS.paddle1);
    this.paddle2 = new Paddle(CANVAS_WIDTH - PADDLE_MARGIN - PADDLE_WIDTH, COLORS.paddle2);
    this.input = new InputHandler();
    this.collision = new CollisionDetector();
    this.ai = new AI();

    this.setupInputHandlers();
    this.setupPauseButton();
    this.input.setupMouseControl(canvas);
  }

  private setupInputHandlers(): void {
    this.input.onPause(() => {
      if (this.state === 'playing') {
        this.state = 'paused';
      } else if (this.state === 'paused') {
        this.state = 'playing';
      }
    });

    this.input.onEnter(() => {
      if (this.state === 'menu') {
        this.state = 'modeSelect';
        this.menuSelection = 0;
      } else if (this.state === 'modeSelect') {
        this.selectGameMode();
      } else if (this.state === 'gameOver') {
        const humanWon = this.didHumanWin();
        if (humanWon && isHighScore(this.getHumanScore())) {
          this.state = 'enterName';
          this.playerName = '';
          this.setupNameEntry();
        } else {
          this.showHighScores();
        }
      } else if (this.state === 'highScores') {
        this.state = 'menu';
      } else if (this.state === 'paused') {
        this.state = 'playing';
      }
    });

    // Arrow key navigation for menu
    this.input.onKey((key: string) => {
      if (this.state === 'modeSelect') {
        if (key === 'ArrowUp' || key === 'w' || key === 'W') {
          this.menuSelection = (this.menuSelection - 1 + 3) % 3;
        } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
          this.menuSelection = (this.menuSelection + 1) % 3;
        }
      }
    });
  }

  private selectGameMode(): void {
    switch (this.menuSelection) {
      case 0:
        this.gameMode = '2player';
        break;
      case 1:
        this.gameMode = 'cpu2'; // CPU is P2, human is P1
        break;
      case 2:
        this.gameMode = 'cpu1'; // CPU is P1, human is P2
        break;
    }
    this.startGame();
  }

  private didHumanWin(): boolean {
    if (this.gameMode === '2player') return true; // Both are human
    if (this.gameMode === 'cpu1') return this.winner === 2; // Human is P2
    if (this.gameMode === 'cpu2') return this.winner === 1; // Human is P1
    return false;
  }

  private getHumanScore(): number {
    if (this.gameMode === 'cpu1') return this.score2;
    return this.score1; // 2player or cpu2
  }

  private setupNameEntry(): void {
    this.input.onKey((key: string) => {
      if (this.state !== 'enterName') return;

      if (key === 'Enter' && this.playerName.length > 0) {
        const score = this.getHumanScore();
        this.newHighScoreRank = saveHighScore(this.playerName, score, this.level);
        this.input.clearKeyCallback();
        this.showHighScores();
      } else if (key === 'Backspace') {
        this.playerName = this.playerName.slice(0, -1);
      } else if (key.length === 1 && /[a-zA-Z]/.test(key) && this.playerName.length < 3) {
        this.playerName += key.toUpperCase();
      }
    });
  }

  private setupPauseButton(): void {
    const pauseBtn = document.getElementById('pauseBtn');
    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        if (this.state === 'playing') {
          this.state = 'paused';
        } else if (this.state === 'paused') {
          this.state = 'playing';
        }
      });
    }
  }

  private startGame(): void {
    this.state = 'playing';
    this.score1 = 0;
    this.score2 = 0;
    this.level = 1;
    this.speedMultiplier = 1;
    this.winner = null;
    this.ai.setDifficulty(this.level);
    this.resetRound();
    this.paddle1.setHeight(PADDLE_HEIGHT);
    this.paddle2.setHeight(PADDLE_HEIGHT);
  }

  private resetRound(): void {
    this.ball.reset();
    this.ball.setSpeed(this.speedMultiplier);
    this.paddle1.reset();
    this.paddle2.reset();
  }

  private nextLevel(): void {
    this.level++;
    this.speedMultiplier *= DIFFICULTY_SPEED_MULTIPLIER;
    this.ai.setDifficulty(this.level);

    const newHeight = Math.max(
      PADDLE_HEIGHT * MIN_PADDLE_HEIGHT_RATIO,
      this.paddle1.height * DIFFICULTY_PADDLE_SHRINK
    );
    this.paddle1.setHeight(newHeight);
    this.paddle2.setHeight(newHeight);

    this.score1 = 0;
    this.score2 = 0;
    this.resetRound();
  }

  private showHighScores(): void {
    this.state = 'highScores';
    this.highScores = getHighScores();
    this.highScoreDisplayIndex = 0;
    this.animationTime = 0;
  }

  update(): void {
    this.animationTime += 1 / 60;
    this.scanlineOffset = (this.scanlineOffset + 0.5) % 4;

    if (this.screenShake > 0) {
      this.screenShake -= 0.5;
    }

    if (this.state !== 'playing') return;

    // Update paddles based on game mode
    if (this.gameMode === '2player') {
      this.input.updatePaddles(this.paddle1, this.paddle2);
    } else if (this.gameMode === 'cpu1') {
      // CPU controls P1, human controls P2
      this.ai.update(this.paddle1, this.ball, true);
      this.input.updatePaddle2Only(this.paddle2);
    } else if (this.gameMode === 'cpu2') {
      // Human controls P1, CPU controls P2
      this.input.updatePaddle1Only(this.paddle1);
      this.ai.update(this.paddle2, this.ball, false);
    }

    this.paddle1.update();
    this.paddle2.update();

    const result = this.ball.update();

    this.collision.checkPaddleCollision(this.ball, this.paddle1);
    this.collision.checkPaddleCollision(this.ball, this.paddle2);

    if (result.scored) {
      this.screenShake = 10;

      if (result.scored === 'left') {
        this.score1++;
      } else {
        this.score2++;
      }

      if (this.score1 >= WINNING_SCORE) {
        this.winner = 1;
        // In vs CPU mode: human winning advances level, CPU winning ends game
        if (this.gameMode === '2player' || this.gameMode === 'cpu2') {
          this.nextLevel();
        } else {
          // CPU (P1) won against human (P2)
          this.state = 'gameOver';
        }
      } else if (this.score2 >= WINNING_SCORE) {
        this.winner = 2;
        if (this.gameMode === '2player' || this.gameMode === 'cpu1') {
          // In 2player: P2 wins ends game. In cpu1 mode: human (P2) wins advances
          if (this.gameMode === 'cpu1') {
            this.nextLevel();
          } else {
            this.state = 'gameOver';
          }
        } else {
          // CPU (P2) won against human (P1)
          this.state = 'gameOver';
        }
      } else {
        this.ball.reset();
        this.ball.setSpeed(this.speedMultiplier);
      }
    }
  }

  draw(): void {
    const shakeX = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;
    const shakeY = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;

    this.ctx.save();
    this.ctx.translate(shakeX, shakeY);

    // Background
    this.ctx.fillStyle = COLORS.background;
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Center line
    this.ctx.setLineDash([20, 15]);
    this.ctx.strokeStyle = COLORS.dimmed;
    this.ctx.lineWidth = 4;
    this.ctx.beginPath();
    this.ctx.moveTo(CANVAS_WIDTH / 2, 0);
    this.ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT);
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    if (this.state === 'menu') {
      this.drawMenu();
    } else if (this.state === 'modeSelect') {
      this.drawModeSelect();
    } else if (this.state === 'playing' || this.state === 'paused') {
      this.drawGame();
      if (this.state === 'paused') {
        this.drawPauseOverlay();
      }
    } else if (this.state === 'gameOver') {
      this.drawGameOver();
    } else if (this.state === 'enterName') {
      this.drawNameEntry();
    } else if (this.state === 'highScores') {
      this.drawHighScores();
    }

    this.ctx.restore();

    // CRT scanlines
    this.drawScanlines();
  }

  private drawMenu(): void {
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    // Title with glow
    const glowIntensity = 0.5 + Math.sin(this.animationTime * 3) * 0.3;
    this.ctx.shadowColor = COLORS.accent;
    this.ctx.shadowBlur = 30 * glowIntensity;
    this.ctx.fillStyle = COLORS.text;
    this.ctx.font = '64px "Press Start 2P"';
    this.ctx.fillText('PONG', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 3);

    this.ctx.shadowBlur = 0;

    // Subtitle
    this.ctx.font = '16px "Press Start 2P"';
    this.ctx.fillStyle = COLORS.accent;
    this.ctx.fillText('RETRO ARCADE', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 3 + 60);

    // Instructions
    const blink = Math.floor(this.animationTime * 2) % 2 === 0;
    if (blink) {
      this.ctx.fillStyle = COLORS.text;
      this.ctx.font = '14px "Press Start 2P"';
      this.ctx.fillText('PRESS ENTER TO START', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 50);
    }

    // Controls
    this.ctx.font = '10px "Press Start 2P"';
    this.ctx.fillStyle = COLORS.dimmed;
    this.ctx.fillText('P1: W/S OR MOUSE    P2: UP/DOWN', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 100);
    this.ctx.fillText('SPACE OR P TO PAUSE', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 70);
  }

  private drawModeSelect(): void {
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    // Title
    this.ctx.shadowColor = COLORS.accent;
    this.ctx.shadowBlur = 20;
    this.ctx.fillStyle = COLORS.text;
    this.ctx.font = '32px "Press Start 2P"';
    this.ctx.fillText('SELECT MODE', CANVAS_WIDTH / 2, 120);

    this.ctx.shadowBlur = 0;

    const options = [
      { label: '2 PLAYERS', desc: 'Play against a friend' },
      { label: 'VS CPU (YOU: LEFT)', desc: 'You control the left paddle' },
      { label: 'VS CPU (YOU: RIGHT)', desc: 'You control the right paddle' },
    ];

    const startY = 220;
    const lineHeight = 80;

    for (let i = 0; i < options.length; i++) {
      const y = startY + i * lineHeight;
      const isSelected = i === this.menuSelection;

      if (isSelected) {
        // Draw selection indicator
        const pulse = 0.7 + Math.sin(this.animationTime * 6) * 0.3;
        this.ctx.shadowColor = COLORS.accent;
        this.ctx.shadowBlur = 15 * pulse;
        this.ctx.fillStyle = COLORS.accent;

        // Arrow indicators
        this.ctx.font = '16px "Press Start 2P"';
        this.ctx.fillText('>', CANVAS_WIDTH / 2 - 180, y);
        this.ctx.fillText('<', CANVAS_WIDTH / 2 + 180, y);
      } else {
        this.ctx.shadowBlur = 0;
        this.ctx.fillStyle = COLORS.dimmed;
      }

      this.ctx.font = '16px "Press Start 2P"';
      this.ctx.fillText(options[i].label, CANVAS_WIDTH / 2, y);

      this.ctx.shadowBlur = 0;
      this.ctx.font = '10px "Press Start 2P"';
      this.ctx.fillStyle = isSelected ? COLORS.text : COLORS.dimmed;
      this.ctx.fillText(options[i].desc, CANVAS_WIDTH / 2, y + 28);
    }

    // Instructions
    const blink = Math.floor(this.animationTime * 2) % 2 === 0;
    if (blink) {
      this.ctx.fillStyle = COLORS.dimmed;
      this.ctx.font = '10px "Press Start 2P"';
      this.ctx.fillText('USE W/S OR ARROWS TO SELECT', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 80);
      this.ctx.fillText('PRESS ENTER TO CONFIRM', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 55);
    }
  }

  private drawGame(): void {
    // Score
    this.ctx.textAlign = 'center';
    this.ctx.font = '48px "Press Start 2P"';
    this.ctx.fillStyle = COLORS.paddle1;
    this.ctx.shadowColor = COLORS.paddle1;
    this.ctx.shadowBlur = 10;
    this.ctx.fillText(this.score1.toString(), CANVAS_WIDTH / 4, 70);

    this.ctx.fillStyle = COLORS.paddle2;
    this.ctx.shadowColor = COLORS.paddle2;
    this.ctx.fillText(this.score2.toString(), (CANVAS_WIDTH * 3) / 4, 70);

    this.ctx.shadowBlur = 0;

    // Level
    this.ctx.font = '12px "Press Start 2P"';
    this.ctx.fillStyle = COLORS.dimmed;
    this.ctx.fillText(`LEVEL ${this.level}`, CANVAS_WIDTH / 2, 30);

    // Show CPU indicator if applicable
    if (this.gameMode === 'cpu1') {
      this.ctx.font = '8px "Press Start 2P"';
      this.ctx.fillStyle = COLORS.paddle1;
      this.ctx.fillText('CPU', CANVAS_WIDTH / 4, 100);
    } else if (this.gameMode === 'cpu2') {
      this.ctx.font = '8px "Press Start 2P"';
      this.ctx.fillStyle = COLORS.paddle2;
      this.ctx.fillText('CPU', (CANVAS_WIDTH * 3) / 4, 100);
    }

    // Game objects
    this.paddle1.draw(this.ctx);
    this.paddle2.draw(this.ctx);
    this.ball.draw(this.ctx);
  }

  private drawPauseOverlay(): void {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    const glowIntensity = 0.5 + Math.sin(this.animationTime * 5) * 0.5;
    this.ctx.shadowColor = COLORS.accent2;
    this.ctx.shadowBlur = 20 * glowIntensity;
    this.ctx.fillStyle = COLORS.text;
    this.ctx.font = '48px "Press Start 2P"';
    this.ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 30);

    this.ctx.shadowBlur = 0;
    this.ctx.font = '14px "Press Start 2P"';
    this.ctx.fillStyle = COLORS.dimmed;
    this.ctx.fillText('PRESS ENTER OR SPACE TO RESUME', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 40);
  }

  private drawGameOver(): void {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    const winnerColor = this.winner === 1 ? COLORS.paddle1 : COLORS.paddle2;
    this.ctx.shadowColor = winnerColor;
    this.ctx.shadowBlur = 30;
    this.ctx.fillStyle = COLORS.text;
    this.ctx.font = '32px "Press Start 2P"';

    // Customize message based on game mode
    let message = `PLAYER ${this.winner} WINS!`;
    if (this.gameMode !== '2player') {
      const humanWon = this.didHumanWin();
      message = humanWon ? 'YOU WIN!' : 'CPU WINS!';
    }
    this.ctx.fillText(message, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 60);

    this.ctx.shadowBlur = 0;
    this.ctx.font = '16px "Press Start 2P"';
    this.ctx.fillStyle = winnerColor;
    this.ctx.fillText(`LEVEL ${this.level} REACHED`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);

    const blink = Math.floor(this.animationTime * 2) % 2 === 0;
    if (blink) {
      this.ctx.font = '12px "Press Start 2P"';
      this.ctx.fillStyle = COLORS.text;
      this.ctx.fillText('PRESS ENTER TO CONTINUE', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 80);
    }
  }

  private drawNameEntry(): void {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    this.ctx.shadowColor = COLORS.accent;
    this.ctx.shadowBlur = 20;
    this.ctx.fillStyle = COLORS.accent;
    this.ctx.font = '24px "Press Start 2P"';
    this.ctx.fillText('NEW HIGH SCORE!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 3);

    this.ctx.shadowBlur = 0;
    this.ctx.fillStyle = COLORS.text;
    this.ctx.font = '16px "Press Start 2P"';
    this.ctx.fillText('ENTER YOUR INITIALS', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 40);

    // Name display with cursor
    const displayName = this.playerName.padEnd(3, '_');
    const cursorBlink = Math.floor(this.animationTime * 3) % 2 === 0;

    this.ctx.font = '48px "Press Start 2P"';
    this.ctx.shadowColor = COLORS.accent2;
    this.ctx.shadowBlur = 15;

    for (let i = 0; i < 3; i++) {
      const char = displayName[i];
      const x = CANVAS_WIDTH / 2 - 80 + i * 80;
      const isCurrentPos = i === this.playerName.length;

      if (char === '_' && isCurrentPos && cursorBlink) {
        this.ctx.fillStyle = COLORS.accent2;
      } else if (char === '_') {
        this.ctx.fillStyle = COLORS.dimmed;
      } else {
        this.ctx.fillStyle = COLORS.text;
      }

      this.ctx.fillText(char, x, CANVAS_HEIGHT / 2 + 30);
    }

    this.ctx.shadowBlur = 0;
    this.ctx.font = '10px "Press Start 2P"';
    this.ctx.fillStyle = COLORS.dimmed;
    this.ctx.fillText('PRESS ENTER WHEN DONE', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 100);
  }

  private drawHighScores(): void {
    this.ctx.fillStyle = COLORS.background;
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Starfield background
    for (let i = 0; i < 50; i++) {
      const x = (i * 73 + this.animationTime * 20) % CANVAS_WIDTH;
      const y = (i * 47) % CANVAS_HEIGHT;
      const brightness = 0.3 + Math.sin(this.animationTime * 2 + i) * 0.2;
      this.ctx.fillStyle = `rgba(255, 255, 255, ${brightness})`;
      this.ctx.fillRect(x, y, 2, 2);
    }

    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    // Title
    const titleGlow = 0.5 + Math.sin(this.animationTime * 4) * 0.5;
    this.ctx.shadowColor = COLORS.accent;
    this.ctx.shadowBlur = 25 * titleGlow;
    this.ctx.fillStyle = COLORS.accent;
    this.ctx.font = '28px "Press Start 2P"';
    this.ctx.fillText('HIGH SCORES', CANVAS_WIDTH / 2, 60);

    this.ctx.shadowBlur = 0;

    // Update display index for typing effect
    const charsPerSecond = 20;
    const maxChars = this.highScores.reduce((acc, s, i) => {
      return acc + `${i + 1}. ${s.name} ${s.score} LV${s.level}`.length;
    }, 0);
    this.highScoreDisplayIndex = Math.min(
      Math.floor(this.animationTime * charsPerSecond),
      maxChars
    );

    // Draw scores with typing effect
    let charCount = 0;
    const startY = 130;
    const lineHeight = 45;

    for (let i = 0; i < this.highScores.length; i++) {
      const score = this.highScores[i];
      const line = `${(i + 1).toString().padStart(2, ' ')}. ${score.name}  ${score.score.toString().padStart(5, ' ')}  LV${score.level}`;

      const visibleChars = Math.max(0, this.highScoreDisplayIndex - charCount);
      const displayLine = line.slice(0, visibleChars);
      charCount += line.length;

      const y = startY + i * lineHeight;
      const isNewScore = this.newHighScoreRank === i + 1;

      if (isNewScore) {
        const flash = Math.floor(this.animationTime * 6) % 2 === 0;
        this.ctx.fillStyle = flash ? COLORS.accent2 : COLORS.accent;
        this.ctx.shadowColor = COLORS.accent2;
        this.ctx.shadowBlur = 15;
      } else {
        this.ctx.fillStyle = i < 3 ? COLORS.accent : COLORS.text;
        this.ctx.shadowBlur = 0;
      }

      this.ctx.font = '14px "Press Start 2P"';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(displayLine, CANVAS_WIDTH / 2, y);
    }

    if (this.highScores.length === 0) {
      this.ctx.fillStyle = COLORS.dimmed;
      this.ctx.font = '14px "Press Start 2P"';
      this.ctx.fillText('NO SCORES YET', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    }

    this.ctx.shadowBlur = 0;

    // Continue prompt
    const blink = Math.floor(this.animationTime * 2) % 2 === 0;
    if (blink) {
      this.ctx.fillStyle = COLORS.dimmed;
      this.ctx.font = '10px "Press Start 2P"';
      this.ctx.fillText('PRESS ENTER TO CONTINUE', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 50);
    }
  }

  private drawScanlines(): void {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    for (let y = this.scanlineOffset; y < CANVAS_HEIGHT; y += 4) {
      this.ctx.fillRect(0, y, CANVAS_WIDTH, 2);
    }

    // Vignette
    const gradient = this.ctx.createRadialGradient(
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT / 2,
      CANVAS_HEIGHT / 3,
      CANVAS_WIDTH / 2,
      CANVAS_HEIGHT / 2,
      CANVAS_HEIGHT
    );
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.4)');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  gameLoop = (): void => {
    this.update();
    this.draw();
    requestAnimationFrame(this.gameLoop);
  };

  start(): void {
    this.gameLoop();
  }
}
