import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getHighScores, saveHighScore, isHighScore } from './Storage';

const STORAGE_KEY = 'pong_highscores';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

describe('Storage', () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  afterEach(() => {
    localStorageMock.clear();
  });

  describe('getHighScores', () => {
    it('should return empty array when no scores exist', () => {
      const scores = getHighScores();
      expect(scores).toEqual([]);
    });

    it('should return saved scores', () => {
      const testScores = [
        { name: 'AAA', score: 100, level: 5, date: '2024-01-01' },
      ];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(testScores));

      const scores = getHighScores();
      expect(scores).toEqual(testScores);
    });

    it('should handle invalid JSON gracefully', () => {
      localStorage.setItem(STORAGE_KEY, 'invalid json');

      const scores = getHighScores();
      expect(scores).toEqual([]);
    });
  });

  describe('saveHighScore', () => {
    it('should save a new high score', () => {
      saveHighScore('ABC', 100, 3);

      const scores = getHighScores();
      expect(scores.length).toBe(1);
      expect(scores[0].name).toBe('ABC');
      expect(scores[0].score).toBe(100);
      expect(scores[0].level).toBe(3);
    });

    it('should convert name to uppercase', () => {
      saveHighScore('abc', 100, 1);

      const scores = getHighScores();
      expect(scores[0].name).toBe('ABC');
    });

    it('should truncate name to 3 characters', () => {
      saveHighScore('ABCDEF', 100, 1);

      const scores = getHighScores();
      expect(scores[0].name).toBe('ABC');
    });

    it('should sort scores by score descending', () => {
      saveHighScore('AAA', 50, 1);
      saveHighScore('BBB', 100, 2);
      saveHighScore('CCC', 75, 1);

      const scores = getHighScores();
      expect(scores[0].score).toBe(100);
      expect(scores[1].score).toBe(75);
      expect(scores[2].score).toBe(50);
    });

    it('should limit to 10 scores', () => {
      for (let i = 0; i < 15; i++) {
        saveHighScore('TST', i * 10, 1);
      }

      const scores = getHighScores();
      expect(scores.length).toBe(10);
    });

    it('should return rank of new score', () => {
      saveHighScore('AAA', 100, 1);
      saveHighScore('BBB', 50, 1);

      const rank = saveHighScore('CCC', 75, 1);

      expect(rank).toBe(2); // Second place
    });
  });

  describe('isHighScore', () => {
    it('should return true when no scores exist', () => {
      expect(isHighScore(10)).toBe(true);
    });

    it('should return true when less than 10 scores exist', () => {
      for (let i = 0; i < 5; i++) {
        saveHighScore('TST', 100, 1);
      }

      expect(isHighScore(1)).toBe(true);
    });

    it('should return true when score beats lowest', () => {
      for (let i = 0; i < 10; i++) {
        saveHighScore('TST', (i + 1) * 10, 1);
      }

      expect(isHighScore(15)).toBe(true); // Beats lowest (10)
    });

    it('should return false when score does not beat lowest', () => {
      for (let i = 0; i < 10; i++) {
        saveHighScore('TST', (i + 1) * 10, 1);
      }

      expect(isHighScore(5)).toBe(false); // Does not beat lowest (10)
    });
  });
});
