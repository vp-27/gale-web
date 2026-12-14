import challengeData from './challenges.json';

/**
 * Deterministic daily challenge selector.
 * Uses the current date as a seed to pick 5 challenges from the pool,
 * ensuring the same set for everyone on the same day.
 */

function hashDate(dateStr) {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    const char = dateStr.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

function seededRandom(seed) {
  // Simple LCG (Linear Congruential Generator)
  let state = seed;
  return function () {
    state = (state * 1664525 + 1013904223) & 0xffffffff;
    return (state >>> 0) / 0xffffffff;
  };
}

/**
 * Get today's date string in YYYY-MM-DD format (local time).
 */
export function getTodayString() {
  const now = new Date();
  return now.getFullYear() + '-' +
    String(now.getMonth() + 1).padStart(2, '0') + '-' +
    String(now.getDate()).padStart(2, '0');
}

/**
 * Get the day number (useful for "Day X" display).
 * Counts days since a fixed epoch (2025-01-01).
 */
export function getDayNumber(dateStr) {
  const epoch = new Date('2025-01-01').getTime();
  const current = new Date(dateStr).getTime();
  return Math.floor((current - epoch) / (1000 * 60 * 60 * 24)) + 1;
}

/**
 * Select 5 challenges for a given date.
 * Ensures a mix of question types:
 * - 2 MCQ
 * - 2 Classify
 * - 1 Complexity
 */
export function getDailyChallenges(dateStr = getTodayString()) {
  const challenges = challengeData.challenges;
  const seed = hashDate(dateStr);
  const rng = seededRandom(seed);

  // Group by type
  const mcqs = challenges.filter(c => c.type === 'mcq');
  const classifies = challenges.filter(c => c.type === 'classify');
  const complexities = challenges.filter(c => c.type === 'complexity');

  // Shuffle each group with seeded RNG
  const shuffle = (arr) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const shuffledMcqs = shuffle(mcqs);
  const shuffledClassifies = shuffle(classifies);
  const shuffledComplexities = shuffle(complexities);

  // Pick 2 MCQ, 2 classify, 1 complexity
  const selected = [
    shuffledMcqs[0],
    shuffledClassifies[0],
    shuffledMcqs[1],
    shuffledClassifies[1],
    shuffledComplexities[0],
  ];

  return selected;
}

/**
 * Get time remaining until midnight (local time).
 * Returns { hours, minutes, seconds }.
 */
export function getTimeUntilMidnight() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diff = midnight - now;

  return {
    hours: Math.floor(diff / (1000 * 60 * 60)),
    minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((diff % (1000 * 60)) / 1000),
    totalMs: diff,
  };
}
