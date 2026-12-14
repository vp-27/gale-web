/**
 * Adaptive Engine
 * Hidden spaced-repetition + pattern-targeting system for Freeplay.
 * 
 * STRATEGY:
 * - ~60% of questions are truly random (keeps it feeling unpredictable)
 * - ~40% are targeted at weak patterns detected from analytics
 * - Difficulty escalation: if user gets 2+ easy right on a pattern → test medium,
 *   then medium → hard, verifying genuine understanding
 * - Question type varies: MCQ for initial exposure, short_answer for mastery probing
 * - The user never knows which questions are targeted vs random
 */

import { store } from '../state/store.js';

// All algorithm patterns we track
export const PATTERNS = [
  'Two Pointers',
  'Sliding Window',
  'Binary Search',
  'Hash Map',
  'Stack/Queue',
  'Linked List',
  'Tree Traversal',
  'Trie',
  'Graph BFS/DFS',
  'Union Find',
  'Topological Sort',
  'Dynamic Programming',
  'Greedy',
  'Sorting',
  'Heap/Priority Queue',
  'Backtracking',
  'Divide and Conquer',
  'Bit Manipulation',
  'Intervals',
  'Math & Geometry',
];

/**
 * Sanitize challenge and options to prevent accidental complexity and spoiler leaks.
 */
export function sanitizeForAntiLeak(challenge) {
  if (!challenge) return challenge;
  const c = { ...challenge };

  // 1. Sanitize title: remove prefix leaks like [TWIST], [BUG], etc.
  if (c.title) {
    c.title = c.title.replace(/^\[(TWIST|BUG|MUTATED)\]\s*/i, '').trim();
  }

  // 2. Sanitize options: strip trailing complexity annotations like " — O(1) time", " (O(n) space)"
  if (c.options && Array.isArray(c.options)) {
    c.options = c.options.map(opt => sanitizeOptionText(opt));
  }

  // 3. Sanitize parts if multi-part
  if (c.parts && Array.isArray(c.parts)) {
    c.parts = c.parts.map(p => {
      const part = { ...p };
      if (part.options && Array.isArray(part.options)) {
        part.options = part.options.map(opt => sanitizeOptionText(opt));
      }
      return part;
    });
  }

  return c;
}

export function sanitizeOptionText(text) {
  if (typeof text !== 'string') return text;
  // Remove " — O(...)" or " (O(...))" or similar giveaway suffixes
  return text
    .replace(/\s*[-—–]\s*O\([^)]+\)\s*(time|space)?/gi, '')
    .replace(/\s*\(O\([^)]+\)\s*(time|space)?\)/gi, '')
    .trim();
}


/**
 * Returns a semi-random question type based on difficulty.
 */
function _getRandomType(difficulty) {
  const r = Math.random();
  if (difficulty === 'easy') {
    // 50% mcq, 25% cloze, 25% bug_hunt
    return r < 0.5 ? 'mcq' : r < 0.75 ? 'cloze' : 'bug_hunt';
  } else if (difficulty === 'medium') {
    // 30% mcq, 30% bug_hunt, 20% approach_review, 20% short_answer
    return r < 0.3 ? 'mcq' : r < 0.6 ? 'bug_hunt' : r < 0.8 ? 'approach_review' : 'short_answer';
  } else {
    // 20% mcq, 30% approach_review, 30% short_answer, 20% bug_hunt
    return r < 0.2 ? 'mcq' : r < 0.5 ? 'approach_review' : r < 0.8 ? 'short_answer' : 'bug_hunt';
  }
}

/**
 * Get analytics specifically by question type (mcq, bug_hunt, etc)
 */
export function getTypeAnalytics() {
  const history = store.state.freeplay.history || [];
  const typeMap = {};

  history.forEach(entry => {
    const t = entry.type || 'mcq';
    if (!typeMap[t]) {
      typeMap[t] = { type: t, total: 0, correct: 0, accuracy: 0 };
    }
    typeMap[t].total++;
    if (entry.correct) typeMap[t].correct++;
  });

  Object.values(typeMap).forEach(t => {
    t.accuracy = t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0;
  });

  return Object.values(typeMap).sort((a, b) => b.total - a.total);
}

/**
 * Intelligently select the next question type, interleaving weaknesses and strengths.
 */
function _getSmartType(difficulty, isTargeted, history) {
  const typeStats = getTypeAnalytics();
  const MIN_ATTEMPTS_BEFORE_INTERLEAVE = 10; // Need proper number of data before its a real problem
  
  const totalAnswers = typeStats.reduce((sum, t) => sum + t.total, 0);

  if (!isTargeted || totalAnswers < MIN_ATTEMPTS_BEFORE_INTERLEAVE) {
    return _getRandomType(difficulty);
  }

  // Filter types with at least a few attempts so we don't falsely target single misses
  const weakTypes = typeStats.filter(t => t.total >= 3 && t.accuracy < 50).sort((a,b) => a.accuracy - b.accuracy);
  const strongTypes = typeStats.filter(t => t.total >= 3 && t.accuracy >= 70).sort((a,b) => b.accuracy - a.accuracy);

  if (weakTypes.length === 0) {
    return _getRandomType(difficulty);
  }

  // If the last 2 questions were weak types, inject a palate cleanser (strong type)
  const recentTypes = history.slice(-2).map(h => h.type);
  const isRecentWeak = recentTypes.every(rt => weakTypes.some(wt => wt.type === rt));

  if (isRecentWeak && recentTypes.length === 2 && strongTypes.length > 0) {
    // Palate cleanser! 1 strong type after 2 weak types
    return strongTypes[0].type;
  }

  // Otherwise, target their weakest type (70% probability) or fall back to random (30%)
  if (Math.random() < 0.7) {
    return weakTypes[0].type;
  }

  return _getRandomType(difficulty);
}

/**
 * Decide the next question parameters based on user history.
 * @param {string} [zoneDifficulty] - If provided by zone engine, forces this difficulty
 * @param {string} [maxZoneDifficulty] - Maximum difficulty allowed in the current zone
 * @returns { difficulty, type, targetPattern, isTargeted }
 */
export function getNextQuestionParams(zoneDifficulty = null, maxZoneDifficulty = 'hard') {
  const analytics = getPatternAnalytics();
  const history = store.state.freeplay.history || [];
  const totalAnswered = store.state.freeplay.totalAnswered || 0;

  // First 3 questions are always random easy MCQs to warm up
  if (totalAnswered < 3 && !zoneDifficulty) {
    return {
      difficulty: zoneDifficulty || 'easy',
      type: 'mcq',
      targetPattern: null,
      targetSubPattern: null,
      isTargeted: false,
    };
  }

  // 60% random, 40% targeted
  const roll = Math.random();
  const isTargeted = roll < 0.4;

  let params;
  if (isTargeted) {
    params = _getTargetedParams(analytics, history, maxZoneDifficulty);
  } else {
    params = _getRandomParams(analytics);
  }

  // Zone engine overrides difficulty if provided
  if (zoneDifficulty) {
    params.difficulty = zoneDifficulty;
    params.type = _getRandomType(zoneDifficulty);
  }

  return params;
}

/**
 * Get targeted question parameters based on weaknesses.
 */
function _getTargetedParams(analytics, history, maxZoneDifficulty = 'hard') {
  // First, check for weak sub-patterns to target specifically
  const weakSubPatterns = {};
  history.forEach(entry => {
    if (entry.subPattern) {
      if (!weakSubPatterns[entry.subPattern]) {
        weakSubPatterns[entry.subPattern] = { pattern: entry.pattern, subPattern: entry.subPattern, total: 0, correct: 0 };
      }
      weakSubPatterns[entry.subPattern].total++;
      if (entry.correct) weakSubPatterns[entry.subPattern].correct++;
    }
  });

  const weakSubCandidates = Object.values(weakSubPatterns)
    .map(sp => ({ ...sp, accuracy: Math.round((sp.correct / sp.total) * 100) }))
    .filter(sp => sp.total >= 2 && sp.accuracy < 50)
    .sort((a, b) => a.accuracy - b.accuracy);

  // Priority 0: Target a specific failing sub-pattern
  if (weakSubCandidates.length > 0) {
    const target = weakSubCandidates[0];
    return {
      difficulty: 'medium', // Fallback to medium for sub-patterns
      type: _getSmartType('medium', true, history),
      targetPattern: target.pattern,
      targetSubPattern: target.subPattern,
      isTargeted: true,
    };
  }

  // Find weak patterns (accuracy < 60% with at least 2 attempts)
  const weakPatterns = analytics
    .filter(p => p.total >= 2 && p.accuracy < 60)
    .sort((a, b) => a.accuracy - b.accuracy);

  // Find patterns that were easy-correct but never tested at medium+ (only if zone allows medium/hard)
  const escalationCandidates = maxZoneDifficulty === 'easy' ? [] : analytics
    .filter(p => {
      const easyCorrect = p.byDifficulty.easy.correct;
      const mediumAttempts = p.byDifficulty.medium.total;
      const hardAttempts = p.byDifficulty.hard.total;
      return easyCorrect >= 2 && mediumAttempts === 0;
    });

  // Find patterns that were medium-correct but never tested at hard (only if zone allows hard)
  const mediumToHardCandidates = (maxZoneDifficulty === 'easy' || maxZoneDifficulty === 'medium') ? [] : analytics
    .filter(p => {
      const mediumCorrect = p.byDifficulty.medium.correct;
      const hardAttempts = p.byDifficulty.hard.total;
      return mediumCorrect >= 2 && hardAttempts === 0;
    });

  // Priority 1: Escalate from easy→medium or medium→hard
  if (escalationCandidates.length > 0) {
    const target = escalationCandidates[Math.floor(Math.random() * escalationCandidates.length)];
    return {
      difficulty: 'medium',
      type: _getSmartType('medium', true, history),
      targetPattern: target.pattern,
      targetSubPattern: null,
      isTargeted: true,
    };
  }

  if (mediumToHardCandidates.length > 0) {
    const target = mediumToHardCandidates[Math.floor(Math.random() * mediumToHardCandidates.length)];
    return {
      difficulty: 'hard',
      type: _getSmartType('hard', true, history),
      targetPattern: target.pattern,
      targetSubPattern: null,
      isTargeted: true,
    };
  }

  // Priority 2: Re-test weak patterns at their weakest difficulty
  if (weakPatterns.length > 0) {
    const target = weakPatterns[0]; // Weakest pattern
    // Test at the difficulty where they struggle most, capped at maxZoneDifficulty
    let difficulty = 'easy';
    if (target.byDifficulty.easy.accuracy >= 70 && maxZoneDifficulty !== 'easy') difficulty = 'medium';
    if (target.byDifficulty.medium.accuracy >= 70 && maxZoneDifficulty === 'hard') difficulty = 'hard';
    
    return {
      difficulty,
      type: _getSmartType(difficulty, true, history),
      targetPattern: target.pattern,
      targetSubPattern: null,
      isTargeted: true,
    };
  }

  // Priority 3: Target "Declining" patterns (even if they were once strong)
  const decliningPatterns = analytics
    .filter(p => p.recentTrend < 0 && p.total >= 3)
    .sort((a, b) => a.accuracy - b.accuracy);
  
  if (decliningPatterns.length > 0) {
    const target = decliningPatterns[0];
    const diff = (target.accuracy > 70 && maxZoneDifficulty === 'hard') ? 'hard' : (maxZoneDifficulty !== 'easy' ? 'medium' : 'easy');
    return {
      difficulty: diff,
      type: _getSmartType(diff, true, history),
      targetPattern: target.pattern,
      targetSubPattern: null,
      isTargeted: true,
    };
  }

  // Priority 4: Explore untested patterns
  const untestedPatterns = analytics.filter(p => p.total === 0);
  if (untestedPatterns.length > 0) {
    const target = untestedPatterns[Math.floor(Math.random() * untestedPatterns.length)];
    return {
      difficulty: 'easy',
      type: _getSmartType('easy', true, history),
      targetPattern: target.pattern,
      targetSubPattern: null,
      isTargeted: true,
    };
  }

  // Fallback to random
  return _getRandomParams(analytics);
}

/**
 * Get random question parameters (biased toward variety).
 */
function _getRandomParams(analytics) {
  const difficulties = ['easy', 'medium', 'hard'];
  const totalAnswered = store.state.freeplay.totalAnswered || 0;
  const overallAccuracy = totalAnswered > 0 
    ? (store.state.freeplay.correctCount / totalAnswered) * 100 
    : 50;

  // Bias difficulty based on overall performance
  let difficulty;
  if (overallAccuracy >= 80) {
    // Strong player: more hard questions
    const r = Math.random();
    difficulty = r < 0.15 ? 'easy' : r < 0.50 ? 'medium' : 'hard';
  } else if (overallAccuracy >= 50) {
    // Average: balanced
    const r = Math.random();
    difficulty = r < 0.30 ? 'easy' : r < 0.75 ? 'medium' : 'hard';
  } else {
    // Struggling: more easy
    const r = Math.random();
    difficulty = r < 0.50 ? 'easy' : r < 0.85 ? 'medium' : 'hard';
  }

  return {
    difficulty,
    type: _getRandomType(difficulty),
    targetPattern: null,
    targetSubPattern: null,
    isTargeted: false,
  };
}

/**
 * Get comprehensive pattern analytics from stored history.
 */
export function getPatternAnalytics() {
  const history = store.state.freeplay.history || [];

  const patternMap = {};
  PATTERNS.forEach(p => {
    patternMap[p] = {
      pattern: p,
      total: 0,
      correct: 0,
      accuracy: 0,
      byDifficulty: {
        easy: { total: 0, correct: 0, accuracy: 0 },
        medium: { total: 0, correct: 0, accuracy: 0 },
        hard: { total: 0, correct: 0, accuracy: 0 },
      },
      recentTrend: 0, // +1 improving, -1 declining, 0 stable
      lastSeen: null,
    };
  });

  // Process history
  history.forEach(entry => {
    const pattern = _normalizePattern(entry.pattern);
    if (!patternMap[pattern]) {
      // Ignore unknown patterns from AI to prevent polluting the analytics
      return;
    }

    const p = patternMap[pattern];
    p.total++;
    if (entry.correct) p.correct++;
    p.lastSeen = entry.timestamp;

    const diff = (entry.difficulty || 'medium').toLowerCase();
    if (p.byDifficulty[diff]) {
      p.byDifficulty[diff].total++;
      if (entry.correct) p.byDifficulty[diff].correct++;
    }
  });

  // Calculate accuracies and trends
  Object.values(patternMap).forEach(p => {
    p.accuracy = p.total > 0 ? Math.round((p.correct / p.total) * 100) : 0;
    
    Object.values(p.byDifficulty).forEach(d => {
      d.accuracy = d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0;
    });

    // Trend: compare last 3 attempts to previous 3
    const entries = history
      .filter(e => _normalizePattern(e.pattern) === p.pattern)
      .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    
    if (entries.length >= 4) {
      const recent = entries.slice(0, 3);
      const older = entries.slice(3, 6);
      const recentAcc = recent.filter(e => e.correct).length / recent.length;
      const olderAcc = older.length > 0 ? older.filter(e => e.correct).length / older.length : recentAcc;
      p.recentTrend = recentAcc > olderAcc ? 1 : recentAcc < olderAcc ? -1 : 0;
    }
  });

  return Object.values(patternMap).sort((a, b) => b.total - a.total);
}

/**
 * Record a freeplay answer with pattern tracking.
 */
export function recordAdaptiveAnswer(challenge, correct, eloMultiplier = 1, zoneIndex = 0) {
  const pattern = challenge.pattern || 'Unknown';
  const difficulty = challenge.difficulty || 'medium';
  const questionType = challenge.type || 'mcq';

  // Save to detailed history
  const history = [...(store.state.freeplay.history || [])];
  const normalizedPattern = _normalizePattern(pattern);
  const newEntry = {
    id: challenge.id,
    pattern: normalizedPattern,
    subPattern: challenge.subPattern || null,
    difficulty,
    correct,
    type: questionType,
    timestamp: Date.now(),
  };
  history.push(newEntry);

  // Keep last 500 entries
  if (history.length > 500) {
    history.splice(0, history.length - 500);
  }

  // Update store with pattern-level data
  const freeplay = JSON.parse(JSON.stringify(store.state.freeplay));
  freeplay.history = history;
  if (typeof freeplay.elo === 'undefined') freeplay.elo = 1000;
  
  freeplay.totalAnswered = (freeplay.totalAnswered || 0) + 1;
  if (correct) freeplay.correctCount = (freeplay.correctCount || 0) + 1;

  const diff = difficulty.toLowerCase();
  if (freeplay.byDifficulty[diff]) {
    freeplay.byDifficulty[diff].answered++;
    if (correct) freeplay.byDifficulty[diff].correct++;
  }

  // True Elo Calculation
  // Determine question's baseline Elo based on difficulty
  let questionElo = 1000;
  if (diff === 'medium') questionElo = 1400;
  if (diff === 'hard') questionElo = 1800;

  // Scale question Elo by the zone index (+150 Elo per zone depth)
  // Zone 0 (+0), Zone 1 (+150), Zone 2 (+300), Zone 3 (+450), Zone 4 (+600), Zone 5 (+750)
  questionElo += zoneIndex * 150;

  // Calculate expected win probability (Standard Elo Formula)
  const expectedScore = 1 / (1 + Math.pow(10, (questionElo - freeplay.elo) / 400));
  const actualScore = correct ? 1 : 0;

  // K-factor determines max Elo swing. Scale it by zone multiplier so harder zones have bigger swings.
  const K = 32 * Math.max(1, eloMultiplier);

  let eloChange = Math.round(K * (actualScore - expectedScore));

  // Scale down the penalty when losing to lower-level questions in warm-up zones
  if (!correct && questionElo < freeplay.elo) {
    const diffRatio = Math.max(0.1, questionElo / freeplay.elo);
    eloChange = Math.round(eloChange * diffRatio);
  }

  // Enforce a minimum Elo loss for incorrect answers in standard runs, so survival carries some stake
  if (!correct && eloMultiplier > 0) {
    const minLoss = -Math.round(8 * eloMultiplier);
    if (eloChange > minLoss) {
      eloChange = minLoss;
    }
  }

  // Special Case: Risk-free follow-up questions pass eloMultiplier = 0 on incorrect answers.
  if (eloMultiplier === 0) {
    eloChange = 0;
  }

  freeplay.elo = Math.max(0, freeplay.elo + eloChange);
  newEntry.eloChange = eloChange;

  store.update({ freeplay });
  store.updateStreakForFreeplay();

  // If the pattern is not in our known list, run async cleanup with Gemma to classify it
  if (!PATTERNS.includes(normalizedPattern)) {
    import('./ai.js').then(async ({ sanitizeUnknownPattern }) => {
      const result = await sanitizeUnknownPattern(normalizedPattern);
      const currentFreeplay = JSON.parse(JSON.stringify(store.state.freeplay));
      let updatedHistory = currentFreeplay.history;
      
      if (result === 'DELETE') {
        updatedHistory = updatedHistory.filter(e => e.timestamp !== newEntry.timestamp);
      } else {
        const found = updatedHistory.find(e => e.timestamp === newEntry.timestamp);
        if (found) found.pattern = result;
      }
      
      currentFreeplay.history = updatedHistory;
      store.update({ freeplay: currentFreeplay });
    });
  }

  // Async background sub-pattern tagging
  if (!correct && !newEntry.subPattern && normalizedPattern !== 'Unknown') {
    import('./ai.js').then(async ({ extractSubPattern }) => {
      const subPattern = await extractSubPattern(challenge);
      if (subPattern) {
        const currentFreeplay = JSON.parse(JSON.stringify(store.state.freeplay));
        let updatedHistory = currentFreeplay.history;
        const found = updatedHistory.find(e => e.timestamp === newEntry.timestamp && e.pattern === newEntry.pattern);
        if (found) found.subPattern = subPattern;
        store.update({ freeplay: currentFreeplay });
      }
    });
  }

  return eloChange;
}

/**
 * Get a summary for displaying adaptive stats.
 */
export function getAdaptiveSummary() {
  const analytics = getPatternAnalytics();
  const tested = analytics.filter(p => p.total > 0);
  const weak = analytics.filter(p => p.total >= 2 && p.accuracy < 60);
  // Strong patterns must have high accuracy AND not be declining
  const strong = analytics.filter(p => p.total >= 3 && p.accuracy >= 80 && p.recentTrend >= 0);
  const improving = analytics.filter(p => p.recentTrend > 0);
  const declining = analytics.filter(p => p.recentTrend < 0);

  return {
    totalPatternsTested: tested.length,
    totalPatternsKnown: PATTERNS.length,
    weakPatterns: weak.map(p => p.pattern),
    strongPatterns: strong.map(p => p.pattern),
    improvingPatterns: improving.map(p => p.pattern),
    decliningPatterns: declining.map(p => p.pattern),
    analytics,
  };
}

/**
 * Returns formatted rank based on Elo score
 */
export function getRankFromElo(elo) {
  if (typeof elo === 'undefined' || elo < 1100) return 'L1 / Student';
  if (elo < 1300) return 'L2 / Intern';
  if (elo < 1600) return 'L3 / Junior';
  if (elo < 2000) return 'L4 / Mid-Level';
  if (elo < 2400) return 'L5 / Senior';
  if (elo < 2800) return 'L6 / Staff';
  return 'L7 / Principal';
}

/**
 * Normalize pattern names to our canonical list.
 */
function _normalizePattern(raw) {
  if (!raw) return 'Unknown';
  const lower = raw.toLowerCase().trim();
  
  const mappings = {
    'two pointer': 'Two Pointers',
    'two pointers': 'Two Pointers',
    'sliding window': 'Sliding Window',
    'binary search': 'Binary Search',
    'hash map': 'Hash Map',
    'hash table': 'Hash Map',
    'hashmap': 'Hash Map',
    'hashtable': 'Hash Map',
    'hashing': 'Hash Map',
    'stack': 'Stack/Queue',
    'queue': 'Stack/Queue',
    'stack/queue': 'Stack/Queue',
    'linked list': 'Linked List',
    'tree': 'Tree Traversal',
    'tree traversal': 'Tree Traversal',
    'bst': 'Tree Traversal',
    'binary tree': 'Tree Traversal',
    'graph': 'Graph BFS/DFS',
    'graph bfs/dfs': 'Graph BFS/DFS',
    'bfs': 'Graph BFS/DFS',
    'dfs': 'Graph BFS/DFS',
    'breadth-first': 'Graph BFS/DFS',
    'depth-first': 'Graph BFS/DFS',
    'dynamic programming': 'Dynamic Programming',
    'dp': 'Dynamic Programming',
    'memoization': 'Dynamic Programming',
    'greedy': 'Greedy',
    'sorting': 'Sorting',
    'sort': 'Sorting',
    'heap': 'Heap/Priority Queue',
    'priority queue': 'Heap/Priority Queue',
    'heap/priority queue': 'Heap/Priority Queue',
    'backtracking': 'Backtracking',
    'recursion': 'Backtracking',
    'divide and conquer': 'Divide and Conquer',
    'merge sort': 'Divide and Conquer',
    'bit manipulation': 'Bit Manipulation',
    'bitwise': 'Bit Manipulation',
    'bit': 'Bit Manipulation',
  };

  for (const [key, value] of Object.entries(mappings)) {
    if (lower.includes(key)) return value;
  }

  // If the raw value matches a known pattern closely, use it
  for (const p of PATTERNS) {
    if (lower === p.toLowerCase()) return p;
  }

  return raw; // Keep original if no match
}

/**
 * Override the last incorrect answer to correct.
 * Reverts the ELO penalty and awards correct ELO credit instead.
 * UpdatesseenQuestions status and decrements wrongCount.
 * 
 * @param {object} challenge
 * @param {number} eloMultiplier
 * @returns {number} The new positive Elo change from correct answer
 */
export function overrideLastAnswerToCorrect(challenge, eloMultiplier = 1, zoneIndex = 0) {
  const freeplay = JSON.parse(JSON.stringify(store.state.freeplay));
  if (!freeplay.history || freeplay.history.length === 0) return 0;

  const lastEntry = freeplay.history[freeplay.history.length - 1];
  if (lastEntry && lastEntry.id === challenge.id && !lastEntry.correct) {
    // Revert the previous incorrect ELO change (usually a negative change)
    const oldEloChange = lastEntry.eloChange || 0;
    freeplay.elo = Math.max(0, freeplay.elo - oldEloChange);

    // Update history entry to correct
    lastEntry.correct = true;
    
    // Update counts
    freeplay.correctCount = (freeplay.correctCount || 0) + 1;
    const diff = lastEntry.difficulty.toLowerCase();
    if (freeplay.byDifficulty[diff]) {
      freeplay.byDifficulty[diff].correct++;
    }

    // Calculate new ELO change for a correct answer
    let questionElo = 1000;
    if (diff === 'medium') questionElo = 1400;
    if (diff === 'hard') questionElo = 1800;

    // Scale question Elo by the zone index (+150 Elo per zone depth)
    questionElo += zoneIndex * 150;

    const expectedScore = 1 / (1 + Math.pow(10, (questionElo - freeplay.elo) / 400));
    const K = 32 * Math.max(1, eloMultiplier);
    const newEloChange = Math.round(K * (1 - expectedScore));

    // Update ELO with the correct answer gain
    freeplay.elo = Math.max(0, freeplay.elo + newEloChange);
    lastEntry.eloChange = newEloChange;

    // Update seenQuestions
    if (freeplay.seenQuestions && freeplay.seenQuestions[challenge.id]) {
      freeplay.seenQuestions[challenge.id].correct = true;
      if (freeplay.seenQuestions[challenge.id].wrongCount > 0) {
        freeplay.seenQuestions[challenge.id].wrongCount--;
      }
    }

    store.update({ freeplay });
    return newEloChange;
  }
  return 0;
}
