/**
 * Question Bank Picker
 * Replaces AI-generated questions with a curated hardcoded database.
 * Handles deduplication, retry queues, and spaced repetition.
 *
 * SELECTION ALGORITHM:
 * 1. Query QUESTION_DB[zone][pattern][difficulty] for unseen or eligible questions
 * 2. Filter out questions the user got correct (unless pool is exhausted)
 * 3. If pool fully exhausted, re-serve correct questions (oldest-first)
 */

import { store } from '../state/store.js';
import { QUESTION_DB, getAllQuestions } from '../data/questions.js';

const CUSTOM_QUESTIONS_KEY = 'gale_custom_questions';

export function getCustomAIQuestions() {
  try {
    const raw = localStorage.getItem(CUSTOM_QUESTIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function saveCustomAIQuestion(challenge) {
  if (!challenge || !challenge.id) return;
  try {
    const existing = getCustomAIQuestions();
    if (!existing.some(q => q.id === challenge.id)) {
      existing.push(challenge);
      localStorage.setItem(CUSTOM_QUESTIONS_KEY, JSON.stringify(existing));
    }
  } catch (e) {
    console.warn('[questionBank] Failed to save custom question to localStorage:', e);
  }
}

/**
 * Pick a question from the hardcoded database.
 * Drop-in replacement for generateChallenge().
 *
 * @param {Object} zone - Current zone object (has .index, .domainFlavor, etc.)
 * @param {string} difficulty - 'easy' | 'medium' | 'hard'
 * @param {string} type - 'mcq' | 'bug_hunt' | 'approach_review' | 'cloze' | 'short_answer'
 * @param {string|null} targetPattern - Pattern to focus on (from adaptive engine)
 * @returns {Object} Challenge object matching ChallengeCard schema
 */
export async function pickQuestion(zone, difficulty, type, targetPattern, targetSubPattern = null, onAIGenerateStart = null) {
  const seenQuestions = store.state.freeplay.seenQuestions || {};

  let candidates = _getCandidates(zone.index, difficulty, type, targetPattern, targetSubPattern);

  // Try to find unseen questions with exact constraints
  let pool = _filterUnseen(candidates, seenQuestions);

  // Broaden search (relax type constraint)
  if (pool.length === 0) {
    candidates = _getCandidates(zone.index, difficulty, null, targetPattern, targetSubPattern);
    pool = _filterUnseen(candidates, seenQuestions);
  }

  // Broaden further (relax difficulty too)
  if (pool.length === 0) {
    candidates = _getCandidatesAnyDifficulty(zone.index, targetPattern, targetSubPattern);
    pool = _filterUnseen(candidates, seenQuestions);
  }

  // 1. If STILL empty and we are targeting a specific pattern/sub-pattern, try AI generation first!
  // This targets user weaknesses dynamically using AI if the database doesn't have it.
  if (pool.length === 0 && (targetPattern || targetSubPattern)) {
    try {
      if (typeof onAIGenerateStart === 'function') onAIGenerateStart();
      const { generateChallenge } = await import('./ai.js');
      const aiChallenge = await generateChallenge(difficulty, type, targetPattern, zone.domainFlavor || zone.name, targetSubPattern);
      saveCustomAIQuestion(aiChallenge);
      _markSeen(aiChallenge.id);
      return aiChallenge;
    } catch (e) {
      console.warn('[AI Generation] Failed to generate targeted challenge, falling back to other patterns in zone:', e);
    }
  }

  // 2. If AI failed (or no key), relax the pattern constraint but stay strictly within the current zone
  if (pool.length === 0 && (targetSubPattern || targetPattern)) {
    candidates = _getCandidates(zone.index, difficulty, type, null, null);
    pool = _filterUnseen(candidates, seenQuestions);

    if (pool.length === 0) {
      candidates = _getCandidates(zone.index, difficulty, null, null, null);
      pool = _filterUnseen(candidates, seenQuestions);
    }

    if (pool.length === 0) {
      candidates = _getCandidatesAnyDifficulty(zone.index, null, null);
      pool = _filterUnseen(candidates, seenQuestions);
    }
  }

  // 3. Broaden to ANY pattern in the zone if we were not explicitly targeting a pattern or sub-pattern originally
  if (pool.length === 0 && !targetSubPattern && !targetPattern) {
    candidates = _getCandidatesAnyDifficulty(zone.index, null, null);
    pool = _filterUnseen(candidates, seenQuestions);
  }

  // 4. Try AI generation for general zone flavor if we originally had no targetPattern but still have no questions (e.g. all seen)
  if (pool.length === 0) {
    try {
      if (typeof onAIGenerateStart === 'function') onAIGenerateStart();
      const { generateChallenge } = await import('./ai.js');
      const aiChallenge = await generateChallenge(difficulty, type, targetPattern, zone.domainFlavor || zone.name, targetSubPattern);
      saveCustomAIQuestion(aiChallenge);
      _markSeen(aiChallenge.id);
      return aiChallenge;
    } catch (e) {
      console.warn('[AI Fallback] Failed to generate challenge, falling back to repeats:', e);
    }
  }

  // 5. If AI fails, all questions are seen. Fall back to reusing oldest correct in the zone.
  if (pool.length === 0) {
    const zoneCandidates = _getCandidatesAnyDifficulty(zone.index, null, null);
    pool = _getOldestCorrect(zoneCandidates.length > 0 ? zoneCandidates : candidates, seenQuestions);
    
    // Prevent immediate back-to-back repeats if we have other options
    if (pool.length > 1) {
      const lastSeenId = _getLastSeenId(seenQuestions);
      pool = pool.filter(q => q.id !== lastSeenId);
    }
  }

  // 6. Absolute fallback: pick from ALL questions (fail-safe)
  if (pool.length === 0) {
    const all = getAllQuestions();
    pool = all.length > 0 ? all : [];
  }

  if (pool.length === 0) {
    throw new Error('Question database is empty. This should never happen.');
  }

  // Random pick from pool
  const question = pool[Math.floor(Math.random() * pool.length)];

  // Dynamic AI Twist on Repeat Wrong Questions (~35% chance if user previously got it wrong)
  const apiKey = store.state.settings.apiKey;
  const isWrongRepeat = seenQuestions[question.id]?.wrongCount > 0;
  if (apiKey && isWrongRepeat && Math.random() < 0.35) {
    try {
      if (typeof onAIGenerateStart === 'function') onAIGenerateStart();
      const { generateQuestionTwist } = await import('./ai.js');
      const twisted = await generateQuestionTwist(question, apiKey);
      if (twisted && twisted.narrative) {
        saveCustomAIQuestion(twisted);
        _markSeen(twisted.id);
        return twisted;
      }
    } catch (e) {
      console.warn('[questionBank] Dynamic twist generation failed, using original:', e);
    }
  }

  _markSeen(question.id);
  return question;
}

/**
 * Record a question result for the dedup/retry system.
 * Called after the user answers a question.
 *
 * @param {string} questionId
 * @param {boolean} correct
 */
export function recordQuestionResult(questionId, correct) {
  const freeplay = JSON.parse(JSON.stringify(store.state.freeplay));
  if (!freeplay.seenQuestions) freeplay.seenQuestions = {};

  const existing = freeplay.seenQuestions[questionId] || { wrongCount: 0 };

  freeplay.seenQuestions[questionId] = {
    correct,
    lastSeen: Date.now(),
    wrongCount: correct ? existing.wrongCount : (existing.wrongCount || 0) + 1,
  };

  store.update({ freeplay });
}

// === Private Helpers ===

/** Mark a question as seen (timestamp only, result recorded separately) */
function _markSeen(questionId) {
  const freeplay = JSON.parse(JSON.stringify(store.state.freeplay));
  if (!freeplay.seenQuestions) freeplay.seenQuestions = {};

  if (!freeplay.seenQuestions[questionId]) {
    freeplay.seenQuestions[questionId] = {
      correct: false,
      lastSeen: Date.now(),
      wrongCount: 0,
    };
  } else {
    freeplay.seenQuestions[questionId].lastSeen = Date.now();
  }

  store.update({ freeplay });
}

/** Filter to strictly unseen or safely retriable questions */
function _filterUnseen(candidates, seenQuestions) {
  return candidates.filter(q => {
    const record = seenQuestions[q.id];
    if (!record) return true; // Never seen
    if (record.correct) return false; // Got it right — skip

    // If it was answered wrong, only serve it if enough time has passed (2 mins) to avoid immediate repeats.
    const timeSince = Date.now() - (record.lastSeen || 0);
    if (timeSince < 120000) return false;

    return true;
  });
}

/** Get the ID of the most recently seen question */
function _getLastSeenId(seenQuestions) {
  let latestId = null;
  let maxTime = -1;
  for (const [id, record] of Object.entries(seenQuestions)) {
    if ((record.lastSeen || 0) > maxTime) {
      maxTime = record.lastSeen || 0;
      latestId = id;
    }
  }
  return latestId;
}



/** Get candidates from QUESTION_DB and localStorage matching zone, difficulty, type, pattern */
function _getCandidates(zoneIndex, difficulty, type, targetPattern, targetSubPattern = null) {
  let customCandidates = getCustomAIQuestions().filter(q => {
    if (q.zoneIndex !== undefined && q.zoneIndex !== zoneIndex) return false;
    if (difficulty && q.difficulty !== difficulty) return false;
    if (type && q.type !== type) return false;
    if (targetPattern && q.pattern && q.pattern.toLowerCase() !== targetPattern.toLowerCase()) return false;
    return true;
  });

  const zoneQuestions = QUESTION_DB[zoneIndex];
  if (!zoneQuestions) return [...customCandidates, ..._getCandidatesFromAllZones(difficulty, type, targetPattern, targetSubPattern)];

  let candidates = [...customCandidates];

  if (targetPattern && zoneQuestions[targetPattern]) {
    const patternData = zoneQuestions[targetPattern];
    if (patternData[difficulty]) {
      candidates = type
        ? patternData[difficulty].filter(q => q.type === type)
        : [...patternData[difficulty]];
      if (targetSubPattern) candidates = candidates.filter(q => q.subPattern === targetSubPattern);
    }
    // If specific difficulty has no matches, try adjacent difficulties
    if (candidates.length === 0 && !targetSubPattern) {
      const allDiffs = ['easy', 'medium', 'hard'];
      for (const d of allDiffs) {
        if (d !== difficulty && patternData[d]) {
          const filtered = type
            ? patternData[d].filter(q => q.type === type)
            : [...patternData[d]];
          candidates.push(...filtered);
        }
      }
    }
  }

  // If no pattern match or no candidates, broaden to all patterns in zone
  if (candidates.length === 0 && !targetSubPattern && !targetPattern) {
    for (const pattern of Object.keys(zoneQuestions)) {
      const patternData = zoneQuestions[pattern];
      if (patternData[difficulty]) {
        const filtered = type
          ? patternData[difficulty].filter(q => q.type === type)
          : [...patternData[difficulty]];
        candidates.push(...filtered);
      }
    }
  }

  return candidates;
}

/** Get candidates from any zone matching difficulty/type/pattern */
function _getCandidatesFromAllZones(difficulty, type, targetPattern, targetSubPattern = null) {
  let candidates = [];
  for (const zoneIdx of Object.keys(QUESTION_DB)) {
    const zoneQ = QUESTION_DB[zoneIdx];
    for (const pattern of Object.keys(zoneQ)) {
      if (targetPattern && pattern !== targetPattern) continue;
      const patternData = zoneQ[pattern];
      if (patternData[difficulty]) {
        let filtered = type
          ? patternData[difficulty].filter(q => q.type === type)
          : [...patternData[difficulty]];
        if (targetSubPattern) filtered = filtered.filter(q => q.subPattern === targetSubPattern);
        candidates.push(...filtered);
      }
    }
  }
  return candidates;
}

/** Get candidates from a zone at any difficulty */
function _getCandidatesAnyDifficulty(zoneIndex, targetPattern, targetSubPattern = null) {
  const zoneQuestions = QUESTION_DB[zoneIndex];
  if (!zoneQuestions) return getAllQuestions();

  let candidates = [];
  for (const pattern of Object.keys(zoneQuestions)) {
    if (targetPattern && pattern !== targetPattern) continue;
    const patternData = zoneQuestions[pattern];
    for (const diff of ['easy', 'medium', 'hard']) {
      if (patternData[diff]) {
        let qs = [...patternData[diff]];
        if (targetSubPattern) qs = qs.filter(q => q.subPattern === targetSubPattern);
        candidates.push(...qs);
      }
    }
  }
  return candidates;
}

/** Sort correctly-answered questions by oldest-seen-first for re-serving */
function _getOldestCorrect(candidates, seenQuestions) {
  return candidates
    .filter(q => seenQuestions[q.id]?.correct)
    .sort((a, b) => (seenQuestions[a.id]?.lastSeen || 0) - (seenQuestions[b.id]?.lastSeen || 0));
}

/** Find a question by ID across the entire database */
function _findQuestionById(questionId) {
  const all = getAllQuestions();
  return all.find(q => q.id === questionId) || null;
}


