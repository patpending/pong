export interface HighScore {
  name: string;
  score: number;
  level: number;
  date: string;
}

const STORAGE_KEY = 'pong_highscores';
const MAX_SCORES = 10;

export function getHighScores(): HighScore[] {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export function saveHighScore(name: string, score: number, level: number): number {
  const scores = getHighScores();
  const newScore: HighScore = {
    name: name.toUpperCase().slice(0, 3),
    score,
    level,
    date: new Date().toISOString().split('T')[0],
  };

  scores.push(newScore);
  scores.sort((a, b) => b.score - a.score || b.level - a.level);
  const trimmed = scores.slice(0, MAX_SCORES);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));

  return trimmed.findIndex(s => s === newScore) + 1;
}

export function isHighScore(score: number): boolean {
  const scores = getHighScores();
  if (scores.length < MAX_SCORES) return true;
  return score > scores[scores.length - 1].score;
}
