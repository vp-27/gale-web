import { validateQuestion, LESSONS, INTERVIEWS } from "../services/content.js";
/** Versioned local save. One write commits an entire game transition. */
export const STORAGE_KEY = "gale_state";
const BACKUP_KEY = "gale_state_backup";
export const clone = (value) => structuredClone(value);
export const localDay = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export function dayGap(from, to) {
  const utc = (s) => {
    const [y, m, d] = s.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((utc(to) - utc(from)) / 86400000);
}
export function defaultState() {
  return {
    schemaVersion: 3,
    revision: 0,
    daily: { date: null, answers: [], score: 0, completed: false },
    streak: { current: 0, max: 0, lastPlayedDate: null, completedDates: [] },
    freeplay: {
      totalAnswered: 0,
      correctCount: 0,
      elo: 1000,
      history: [],
      seenQuestions: {},
      retryQueue: [],
      bestZone: 0,
      byDifficulty: Object.fromEntries(
        ["easy", "medium", "hard"].map((d) => [d, { answered: 0, correct: 0 }]),
      ),
    },
    settings: {
      apiKey: "",
      themePreference: "system",
      soundEnabled: true,
      hideApiKeyPrompt: true,
      reducedMotion: false,
    },
    game: {
      termCounts: {},
      generatedQueue: [],
      zoneIndex: 0,
      interest: 0,
      zoneResults: [],
      reviews: [],
      seen: [],
      seenInterview: [],
      current: null,
      session: {
        total: 0,
        correct: 0,
        patterns: {},
        startInterest: 0,
        startZone: 0,
      },
      interview: null,
      pendingSummary: null,
      bestOffer: null,
      offerHistory: [],
      interviewsPassed: 0,
      declines: 0,
      cooldown: 0,
      wrongByPattern: {},
      reinforcement: [],
      lastLessonAt: -10,
      primerSeen: false,
      lastActiveDate: null,
      rusty: false,
      rustCorrect: 0,
      notice: "",
    },
  };
}
const object = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);
export function merge(target, source) {
  const result = { ...target };
  if (!object(source)) return result;
  for (const [key, value] of Object.entries(source)) {
    if (["__proto__", "prototype", "constructor"].includes(key)) continue;
    result[key] = object(value)
      ? merge(object(target?.[key]) ? target[key] : {}, value)
      : value;
  }
  return result;
}
export function migrateState(raw) {
  if (!object(raw)) throw new Error("Save must contain an object.");
  if (raw.schemaVersion > 3)
    throw new Error("This save is from a newer version of GALE.");
  const state = merge(defaultState(), raw);
  if (
    !object(state.freeplay) ||
    !object(state.game) ||
    !object(state.settings) ||
    !object(state.streak)
  )
    throw new Error("Invalid save sections.");
  const f = state.freeplay,
    g = state.game;
  const count = (n, max = 1e8) => Number.isFinite(n) && n >= 0 && n <= max;
  if (
    ![
      f.totalAnswered,
      f.correctCount,
      f.elo,
      state.streak.current,
      state.streak.max,
    ].every((n) => count(n)) ||
    f.correctCount > f.totalAnswered
  )
    throw new Error("Invalid progress counters.");
  const validTally = (value) =>
    object(value) &&
    Number.isInteger(value.total) &&
    count(value.total) &&
    Number.isInteger(value.correct) &&
    count(value.correct, value.total);
  const validPatterns = (value) =>
    object(value) && Object.values(value).every(validTally);
  if (
    ![g.cooldown, g.declines, g.interviewsPassed, g.rustCorrect].every(
      (value) => Number.isInteger(value) && count(value),
    ) ||
    g.cooldown > 3 ||
    g.declines > 2 ||
    !Number.isFinite(g.lastLessonAt)
  )
    throw new Error("Invalid progression counters.");
  if (
    !object(g.termCounts) ||
    !Object.values(g.termCounts).every(
      (value) => Number.isInteger(value) && count(value),
    )
  )
    throw new Error("Invalid term history.");
  if (!object(f.seenQuestions)) f.seenQuestions = {};
  if (typeof g.notice !== "string") g.notice = "";
  if (
    g.current?.token !== undefined &&
    (typeof g.current.token !== "string" || g.current.token.length > 100)
  )
    throw new Error("Invalid answer token.");
  if (
    !count(g.zoneIndex, 5) ||
    !Number.isInteger(g.zoneIndex) ||
    !count(g.interest, 100)
  )
    throw new Error("Invalid zone or interest.");
  if (
    !Array.isArray(f.history) ||
    !Array.isArray(g.reviews) ||
    !Array.isArray(g.seen) ||
    !Array.isArray(g.zoneResults) ||
    !object(g.session)
  )
    throw new Error("Invalid game history.");
  if (
    !count(g.session.total, 12) ||
    !count(g.session.correct, g.session.total) ||
    !validPatterns(g.session.patterns)
  )
    throw new Error("Invalid session.");
  if (
    !Array.isArray(state.streak.completedDates) ||
    !Array.isArray(g.offerHistory) ||
    !Array.isArray(g.seenInterview) ||
    !Array.isArray(g.reinforcement) ||
    !object(g.wrongByPattern) ||
    !Object.values(g.wrongByPattern).every(
      (value) => Number.isInteger(value) && count(value),
    )
  )
    throw new Error("Invalid progression data.");
  if (!["system", "light", "dark"].includes(state.settings.themePreference))
    state.settings.themePreference = "system";
  state.settings.apiKey =
    typeof state.settings.apiKey === "string" ? state.settings.apiKey : "";
  for (const d of ["easy", "medium", "hard"]) {
    const stat = f.byDifficulty?.[d];
    if (
      !object(stat) ||
      !count(stat.answered) ||
      !count(stat.correct, stat.answered)
    )
      throw new Error("Invalid difficulty statistics.");
  }
  g.reviews = g.reviews
    .filter(
      (r) =>
        object(r) &&
        typeof r.questionId === "string" &&
        Number.isInteger(r.stage) &&
        count(r.stage, 2) &&
        count(r.dueAfterAnswerCount) &&
        (r.stage === 0 || Number.isFinite(r.dueDate)) &&
        (!r.snapshot || validateQuestion(r.snapshot)),
    )
    .slice(-500);
  g.zoneResults = g.zoneResults
    .filter((v) => typeof v === "boolean")
    .slice(-10);
  g.seen = g.seen.filter((v) => typeof v === "string").slice(-2000);
  g.seenInterview = g.seenInterview
    .filter((v) => typeof v === "string")
    .slice(-1000);
  f.history = f.history
    .filter((h) => object(h) && typeof h.correct === "boolean")
    .slice(-2000);
  if (!Array.isArray(g.generatedQueue)) g.generatedQueue = [];
  g.generatedQueue = g.generatedQueue
    .filter(
      (q) =>
        validateQuestion(q) &&
        Number.isInteger(q.zoneIndex) &&
        q.zoneIndex >= 0 &&
        q.zoneIndex <= 5,
    )
    .slice(-6);
  if (
    g.current &&
    (!object(g.current) ||
      !["question", "lesson", "offer", "interview_result", "summary"].includes(
        g.current.kind,
      ))
  )
    g.current = null;
  if (g.current?.kind === "question") {
    if (!validateQuestion(g.current.challenge))
      throw new Error("Invalid saved question.");
    const c = g.current,
      maxParts = 1 + (c.challenge.parts?.length || 0);
    if (
      c.result &&
      (typeof c.result.correct !== "boolean" ||
        (c.result.parts &&
          (!Array.isArray(c.result.parts) ||
            c.result.parts.length !== maxParts)))
    )
      throw new Error("Invalid saved answer.");
    if (
      c.draft &&
      (!object(c.draft) ||
        (c.draft.partIndex !== undefined &&
          (!Number.isInteger(c.draft.partIndex) ||
            c.draft.partIndex < 0 ||
            c.draft.partIndex >= maxParts)) ||
        (c.draft.partResults && !Array.isArray(c.draft.partResults)))
    )
      throw new Error("Invalid answer draft.");
    const draft = c.draft || {};
    if (
      draft.partResults &&
      (!draft.partResults.every(
        (part) => object(part) && typeof part.correct === "boolean",
      ) ||
        draft.partResults.length > maxParts)
    )
      throw new Error("Invalid multipart draft.");
    if (
      draft.order &&
      (!Array.isArray(draft.order) ||
        !draft.order.every(
          (i) =>
            Number.isInteger(i) &&
            i >= 0 &&
            i <
              (
                c.challenge.parts?.[Math.max(0, (draft.partIndex || 0) - 1)]
                  ?.options ||
                c.challenge.options ||
                []
              ).length,
        ) ||
        new Set(draft.order).size !== draft.order.length)
    )
      throw new Error("Invalid ordering draft.");
    if (
      c.result?.parts &&
      !c.result.parts.every(
        (part) => object(part) && typeof part.correct === "boolean",
      )
    )
      throw new Error("Invalid multipart result.");
    // Undo journals from imported files must not smuggle a second unvalidated state tree.
    if (c.before) {
      const before = c.before;
      delete c.before;
      const validated = migrateState({
        game: { ...before.game, current: null },
        freeplay: before.freeplay,
        streak: before.streak,
      });
      c.before = {
        game: validated.game,
        freeplay: validated.freeplay,
        streak: validated.streak,
      };
    }
  }
  if (g.current?.kind === "lesson") {
    const lesson = LESSONS.find((l) => l.id === g.current.challenge?.id);
    if (!lesson) throw new Error("Unknown saved lesson.");
    g.current.challenge = clone(lesson);
  }
  const companyIds = new Set([
    "meta",
    "google",
    "citadel",
    "netflix",
    "openai",
    "anthropic",
    "apple",
    "stripe",
    "uber",
    "databricks",
    "snowflake",
    "cloudflare",
    "bloomberg",
    "robinhood",
    "amazon",
    "microsoft",
    "airbnb",
    "spotify",
    "notion",
    "scale",
    "blackrock",
    "janestreet",
  ]);
  const validCompany = (value) => companyIds.has(value);
  const companyQuestionIds = (company) =>
    INTERVIEWS.filter((q) => q.companySurge === company).map((q) => q.id);
  const validLoop = (loop) =>
    object(loop) &&
    validCompany(loop.company) &&
    Number.isInteger(loop.rounds) &&
    loop.rounds >= 1 &&
    loop.rounds <= Math.min(3, companyQuestionIds(loop.company).length);
  const validOffer = (value) =>
    object(value) &&
    validCompany(value.company) &&
    [3, 4, 5, 6].includes(value.level) &&
    count(value.totalCompK, 10000);
  if (g.bestOffer && !validOffer(g.bestOffer))
    throw new Error("Invalid career offer.");
  g.offerHistory = g.offerHistory.filter(validOffer).slice(-100);
  if (g.current?.kind === "offer" && !validLoop(g.current))
    throw new Error("Invalid interview invitation.");
  if (
    g.current?.kind === "interview_result" &&
    (!object(g.current.result) ||
      !validCompany(g.current.result.company) ||
      typeof g.current.result.passed !== "boolean" ||
      !Array.isArray(g.current.result.results))
  )
    throw new Error("Invalid interview result.");
  if (
    g.current?.kind === "summary" &&
    (!object(g.current.summary) ||
      !count(g.current.summary.total, 12) ||
      !count(g.current.summary.correct, g.current.summary.total) ||
      !validPatterns(g.current.summary.patterns))
  )
    throw new Error("Invalid session summary.");
  if (
    g.pendingSummary &&
    (!object(g.pendingSummary) ||
      g.pendingSummary.kind !== "summary" ||
      !object(g.pendingSummary.summary) ||
      !count(g.pendingSummary.summary.total, 12) ||
      !count(
        g.pendingSummary.summary.correct,
        g.pendingSummary.summary.total,
      ) ||
      !validPatterns(g.pendingSummary.summary.patterns))
  )
    throw new Error("Invalid pending summary.");
  if (
    g.interview &&
    (!object(g.interview) ||
      !Array.isArray(g.interview.results) ||
      !g.interview.results.every((result) => typeof result === "boolean") ||
      g.interview.results.length > g.interview.rounds ||
      !count(g.interview.rounds, 3) ||
      g.interview.rounds < 1 ||
      !Array.isArray(g.interview.questionIds) ||
      !validLoop(g.interview) ||
      new Set(g.interview.questionIds).size !==
        g.interview.questionIds.length ||
      g.interview.questionIds.length > g.interview.rounds ||
      !g.interview.questionIds.every((id) =>
        companyQuestionIds(g.interview.company).includes(id),
      ))
  )
    throw new Error("Invalid interview.");
  state.schemaVersion = 3;
  state.revision = Number.isSafeInteger(state.revision) ? state.revision : 0;
  return state;
}
export class Store {
  constructor(storage = globalThis.localStorage) {
    this.storage = storage;
    this._listeners = new Set();
    this.persistenceError = "";
    this._state = this._load();
  }
  get state() {
    return clone(this._state);
  }
  update(partial) {
    this.commit((state) => merge(state, partial));
  }
  commit(transform) {
    // Rebase on a newer disk snapshot before applying a transition from this tab.
    try {
      const disk = JSON.parse(this.storage?.getItem(STORAGE_KEY) || "null");
      if (disk?.revision > this._state.revision)
        this._state = migrateState(disk);
    } catch {
      /* Use last valid state. */
    }
    const next = transform(clone(this._state));
    next.revision = this._state.revision + 1;
    this._state = next;
    this._save();
    this._notify();
    return this.state;
  }
  replace(raw) {
    const next = migrateState(raw);
    this.commit(() => next);
  }
  subscribe(listener) {
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }
  reset() {
    const settings = this.state.settings;
    this.commit(() => ({ ...defaultState(), settings }));
  }
  exportSave() {
    const state = this.state;
    state.settings.apiKey = "";
    if (state.game.current?.before)
      state.game.current.before.settings = undefined;
    const bytes = new TextEncoder().encode(
      JSON.stringify({ format: "gale-save", version: 3, state }),
    );
    return btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""));
  }
  importSave(text) {
    if (text.length > 5e6) throw new Error("Save file is too large.");
    const decoded = text.trim().startsWith("{")
      ? text
      : new TextDecoder().decode(
          Uint8Array.from(atob(text.trim()), (c) => c.charCodeAt(0)),
        );
    const parsed = JSON.parse(decoded);
    const raw = parsed.format === "gale-save" ? parsed.state : parsed;
    if (!object(raw) || (!raw.freeplay && !raw.game))
      throw new Error("Not a GALE save.");
    const next = migrateState(raw);
    next.settings.apiKey = this._state.settings.apiKey;
    this.replace(next);
  }
  refreshFromStorage() {
    try {
      const next = migrateState(JSON.parse(this.storage.getItem(STORAGE_KEY)));
      if (next.revision >= this._state.revision) {
        this._state = next;
        this._notify();
      }
    } catch {
      /* Keep valid memory state. */
    }
  }
  _load() {
    for (const key of [STORAGE_KEY, BACKUP_KEY, "algopulse_state"]) {
      try {
        const raw = this.storage?.getItem(key);
        if (raw) return migrateState(JSON.parse(raw));
      } catch {
        this.persistenceError =
          "A damaged save was found. Recovered the last valid save where available.";
      }
    }
    return defaultState();
  }
  _save() {
    try {
      const previous = this.storage?.getItem(STORAGE_KEY);
      if (previous) {
        try {
          migrateState(JSON.parse(previous));
          this.storage.setItem(BACKUP_KEY, previous);
        } catch {
          /* Never back up corrupt data. */
        }
      }
      this.storage.setItem(STORAGE_KEY, JSON.stringify(this._state));
      this.persistenceError = "";
    } catch {
      this.persistenceError =
        "Device storage is unavailable or full. Keep this tab open and export your save in Settings.";
    }
  }
  _notify() {
    for (const listener of this._listeners) {
      try {
        listener(this.state);
      } catch (e) {
        console.error("GALE listener failed", e);
      }
    }
  }
  // Legacy daily/adaptive helpers, kept for existing integrations.
  checkNewDay(today) {
    if (this._state.daily.date !== today)
      this.update({
        daily: { date: today, answers: [], score: 0, completed: false },
      });
  }
  hasPlayedToday(today) {
    return this._state.daily.date === today && this._state.daily.completed;
  }
  recordFreeplayAnswer(difficulty, correct, pattern, type) {
    this.commit((s) => {
      const f = s.freeplay;
      f.totalAnswered++;
      f.correctCount += Number(correct);
      f.history.push({
        difficulty,
        correct,
        pattern,
        type,
        timestamp: Date.now(),
      });
      return s;
    });
  }
}
export const store = new Store();
