/**
 * Hardcoded Question Database
 * Assembles zone-specific question files into the unified QUESTION_DB structure.
 *
 * Structure: QUESTION_DB[zoneIndex][pattern][difficulty] = Array<Question>
 *
 * Each question matches the ChallengeCard schema:
 * { id, type, difficulty, narrative, options?, correct_index?, code_snippet?,
 *   correct_answer?, explanation, pro_tip, pattern, complexity }
 */

import { ZONE_0_QUESTIONS } from './questions/zone0_product.js';
import { ZONE_1_QUESTIONS } from './questions/zone1_data.js';
import { ZONE_2_QUESTIONS } from './questions/zone2_cloud.js';
import { ZONE_3_QUESTIONS } from './questions/zone3_ml.js';
import { ZONE_4_QUESTIONS } from './questions/zone4_quant.js';
import { ZONE_5_QUESTIONS } from './questions/zone5_terminal.js';
import { ZONE_99_QUESTIONS } from './questions/zone99_corrupted.js';
import { FAANG_TWISTS } from './questions/faang_twists.js';

const BASE_DB = {
  0: ZONE_0_QUESTIONS,
  1: ZONE_1_QUESTIONS,
  2: ZONE_2_QUESTIONS,
  3: ZONE_3_QUESTIONS,
  4: ZONE_4_QUESTIONS,
  5: ZONE_5_QUESTIONS,
  99: ZONE_99_QUESTIONS,
};

// Deep merge FAANG_TWISTS into the database
for (const zone of Object.keys(FAANG_TWISTS)) {
  for (const pattern of Object.keys(FAANG_TWISTS[zone])) {
    for (const difficulty of Object.keys(FAANG_TWISTS[zone][pattern])) {
      if (!BASE_DB[zone]) BASE_DB[zone] = {};
      if (!BASE_DB[zone][pattern]) BASE_DB[zone][pattern] = {};
      if (!BASE_DB[zone][pattern][difficulty]) BASE_DB[zone][pattern][difficulty] = [];
      BASE_DB[zone][pattern][difficulty].push(...FAANG_TWISTS[zone][pattern][difficulty]);
    }
  }
}

export const QUESTION_DB = BASE_DB;

/** Flat list of all questions across all zones (cached) */
let _allQuestionsCache = null;

export function getAllQuestions() {
  if (_allQuestionsCache) return _allQuestionsCache;

  const all = [];
  for (const zoneIdx of Object.keys(QUESTION_DB)) {
    const zone = QUESTION_DB[zoneIdx];
    for (const pattern of Object.keys(zone)) {
      for (const difficulty of Object.keys(zone[pattern])) {
        all.push(...zone[pattern][difficulty]);
      }
    }
  }
  _allQuestionsCache = all;
  return all;
}

/** Get count statistics for the question database */
export function getQuestionDBStats() {
  const all = getAllQuestions();
  const byZone = {};
  const byPattern = {};
  const byDifficulty = { easy: 0, medium: 0, hard: 0 };
  const byType = {};

  for (const q of all) {
    // Zone (extract from ID prefix)
    const zoneMatch = q.id.match(/^z(\d+)_/);
    const zone = zoneMatch ? zoneMatch[1] : 'unknown';
    byZone[zone] = (byZone[zone] || 0) + 1;

    // Pattern
    byPattern[q.pattern] = (byPattern[q.pattern] || 0) + 1;

    // Difficulty
    if (byDifficulty[q.difficulty] !== undefined) byDifficulty[q.difficulty]++;

    // Type
    byType[q.type] = (byType[q.type] || 0) + 1;
  }

  return { total: all.length, byZone, byPattern, byDifficulty, byType };
}
