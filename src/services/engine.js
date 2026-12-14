import { store, clone } from "../state/store.js";
import {
  QUESTIONS,
  INTERVIEWS,
  LESSONS,
  lessonFor,
  shuffleQuestion,
  normalizePattern,
  validateQuestion,
} from "./content.js";
import {
  applyDailyDecay,
  gradeAnswer,
  overturnAnswer,
  completeSession,
  offerChance,
  reviewIsDue,
} from "./progression.js";
import { WORLDS } from "./worlds.js";
import { termHint } from "./glossary.js";
import { COMPANIES } from "./companies.js";

const pick = (items, random) => items[Math.floor(random() * items.length)];
const onboarding = [
  "z0_hm_e1",
  "z0_hm_e9",
  "z0_tp_e1",
  "z0_tp_e5",
  "z0_hm_e3",
  "z0_hm_e8",
  "z0_sq_e2",
  "z0_bs_e1",
];
const interactiveTypes = new Set([
  "short_answer",
  "ordering",
  "bug_hunt",
  "complexity",
]);

function numericOutputAnswer(q) {
  const expected = q.type === "predict_output" && q.options?.[q.correct_index];
  return /^-?\d+$/.test(expected) ? expected : null;
}
const tier = (company) =>
  ["google", "openai", "anthropic", "citadel", "janestreet"].includes(company)
    ? 3
    : [
          "meta",
          "amazon",
          "microsoft",
          "stripe",
          "netflix",
          "apple",
          "blackrock",
        ].includes(company)
      ? 2
      : 1;
export function chooseQuestion(state, random = Math.random) {
  const g = state.game;
  if (g.interview) {
    const pool = INTERVIEWS.filter(
      (q) =>
        q.companySurge === g.interview.company &&
        !g.interview.questionIds.includes(q.id),
    );
    return pick(
      pool.filter((q) => !g.seenInterview.includes(q.id)).length
        ? pool.filter((q) => !g.seenInterview.includes(q.id))
        : pool,
      random,
    );
  }
  const due = g.reviews.find(
    (r) =>
      reviewIsDue(r, state.freeplay.totalAnswered) &&
      r.questionId !== g.previousId &&
      r.snapshot &&
      validateQuestion(r.snapshot),
  );
  if (due) return { ...clone(due.snapshot), reviewSourceId: due.questionId };
  const pool = QUESTIONS[g.zoneIndex];
  const generated = (g.generatedQueue || []).find(
    (q) =>
      q.zoneIndex === g.zoneIndex &&
      validateQuestion(q) &&
      !g.seen.includes(q.id),
  );
  if (generated && !pool.some((q) => !g.seen.includes(q.id))) return generated;
  const unseen = pool.filter((q) => !g.seen.includes(q.id));
  const candidates = unseen.length
    ? unseen
    : pool.filter((q) => q.id !== g.previousId);
  if (g.zoneIndex === 0 && state.freeplay.totalAnswered < onboarding.length) {
    const first = onboarding
      .map((id) => candidates.find((q) => q.id === id))
      .find(Boolean);
    if (first) return first;
  }
  const reinforcement = candidates.filter((q) =>
    g.reinforcement.some(
      (p) => normalizePattern(p) === normalizePattern(q.pattern),
    ),
  );
  if (reinforcement.length) return pick(reinforcement, random);
  const weak = Object.entries(g.wrongByPattern)
    .filter(([, n]) => n > 0)
    .map(([p]) => normalizePattern(p));
  const targeted = candidates.filter((q) =>
    weak.includes(normalizePattern(q.pattern)),
  );
  const generalPool = candidates.length ? candidates : pool;
  const eligible = targeted.length && random() < 0.4 ? targeted : generalPool;
  const recent = state.freeplay.history.slice(-3);
  if (
    recent.length === 3 &&
    recent.every(
      (entry) =>
        entry.zoneIndex === g.zoneIndex &&
        !interactiveTypes.has(entry.type) &&
        entry.type !== "predict_output",
    )
  ) {
    const exercises = eligible.filter(
      (q) => interactiveTypes.has(q.type) || numericOutputAnswer(q),
    );
    if (exercises.length) return pick(exercises, random);
  }
  return pick(eligible, random);
}
function buildNextCard(state, random = Math.random) {
  let s = clone(state),
    g = s.game;
  if (g.current) return s;
  if (g.interview?.decision) {
    g.current = {
      kind: "interview_result",
      result: clone(g.interview.decision),
    };
    g.interview = null;
    return s;
  }
  if (!g.interview && g.pendingSummary) {
    g.current = g.pendingSummary;
    g.pendingSummary = null;
    return s;
  }
  if (!g.interview && g.session.total >= 10) return completeSession(s);
  if (!g.interview && !g.cooldown && random() < offerChance(g.interest)) {
    const companies = [...new Set(INTERVIEWS.map((q) => q.companySurge))];
    const floor = Math.min(3, 1 + g.declines);
    const inZone = companies.filter(
      (id) =>
        COMPANIES[id]?.allowedZones.includes(g.zoneIndex) &&
        tier(id) >= floor,
    );
    const eligible = companies.filter((id) => tier(id) >= floor);
    const company = pick(
      inZone.length ? inZone : eligible.length ? eligible : companies,
      random,
    );
    g.current = {
      kind: "offer",
      company,
      rounds: Math.min(
        3,
        INTERVIEWS.filter((q) => q.companySurge === company).length,
      ),
      early: g.interest < 100,
    };
    return s;
  }
  if (!g.interview && !g.primerSeen && s.freeplay.totalAnswered === 0) {
    g.primerSeen = true;
    g.current = {
      kind: "lesson",
      challenge: clone(LESSONS.find((l) => l.pattern === "Big-O")),
    };
    return s;
  }
  if (!g.interview && s.freeplay.totalAnswered - g.lastLessonAt >= 4) {
    const pattern = Object.keys(g.wrongByPattern).find(
      (p) => g.wrongByPattern[p] >= 2 && lessonFor(p),
    );
    if (pattern) {
      g.wrongByPattern[pattern] = 0;
      g.lastLessonAt = s.freeplay.totalAnswered;
      g.current = { kind: "lesson", challenge: clone(lessonFor(pattern)) };
      return s;
    }
  }
  const q = chooseQuestion(s, random);
  if (!q) throw new Error("No valid question is available.");
  g.generatedQueue = (g.generatedQueue || []).filter(
    (candidate) => candidate.id !== q.id,
  );
  const numericOutput = !q.reviewSourceId && numericOutputAnswer(q);
  const challenge = numericOutput
    ? {
        ...clone(q),
        options: undefined,
        correct_index: undefined,
        correct_answer: numericOutput,
      }
    : shuffleQuestion(q, random);
  challenge.zoneIndex = g.zoneIndex;
  if (!g.interview) {
    challenge.termHint = termHint(challenge, g.termCounts);
    if (challenge.termHint) {
      g.termCounts ||= {};
      g.termCounts[challenge.termHint.key] =
        (g.termCounts[challenge.termHint.key] || 0) + 1;
    }
  }
  g.current = { kind: "question", challenge, result: null, draft: {} };
  if (g.interview) {
    g.interview.questionIds.push(q.id);
    g.seenInterview = [...new Set([...g.seenInterview, q.id])];
  } else g.seen = [...new Set([...g.seen, q.id])];
  return s;
}
export function nextCard(state, random = Math.random) {
  const next = buildNextCard(state, random);
  if (next.game.current && !next.game.current.token)
    next.game.current.token = crypto.randomUUID();
  return next;
}
export class GameEngine {
  constructor(storage = store, random = Math.random) {
    this.store = storage;
    this.random = random;
  }
  start() {
    this.store.commit((s) => nextCard(applyDailyDecay(s), this.random));
  }
  answer(result, token = this.store.state.game.current?.token) {
    this.store.commit((s) =>
      s.game.current?.token === token ? gradeAnswer(s, result) : s,
    );
  }
  draft(draft, token = this.store.state.game.current?.token) {
    this.store.commit((s) => {
      if (
        s.game.current?.token === token &&
        s.game.current?.kind === "question" &&
        !s.game.current.result
      )
        s.game.current.draft = clone(draft);
      return s;
    });
  }
  advance(token = this.store.state.game.current?.token) {
    this.store.commit((s) => {
      const c = s.game.current;
      if (c?.token !== token) return s;
      if (c?.kind === "question" && !c.result) return s;
      if (c?.kind === "offer") return s;
      if (c?.kind === "question")
        s.game.previousId = c.challenge.reviewSourceId || c.challenge.id;
      if (c?.kind === "lesson")
        s.game.reinforcement = [
          ...new Set([...s.game.reinforcement, c.challenge.pattern]),
        ];
      s.game.current = null;
      s.game.notice = "";
      return nextCard(applyDailyDecay(s), this.random);
    });
  }
  acceptOffer(token = this.store.state.game.current?.token) {
    this.store.commit((s) => {
      const c = s.game.current;
      if (c?.token !== token || c?.kind !== "offer") return s;
      s.game.interview = {
        company: c.company,
        rounds: c.rounds,
        results: [],
        questionIds: [],
      };
      s.game.declines = 0;
      s.game.current = null;
      return nextCard(s, this.random);
    });
  }
  declineOffer(token = this.store.state.game.current?.token) {
    this.store.commit((s) => {
      if (s.game.current?.token !== token || s.game.current?.kind !== "offer")
        return s;
      s.game.declines = Math.min(2, s.game.declines + 1);
      s.game.cooldown = 3;
      s.game.current = null;
      return nextCard(s, this.random);
    });
  }
  appeal(token = this.store.state.game.current?.token) {
    this.store.commit((s) =>
      s.game.current?.token === token ? overturnAnswer(s) : s,
    );
  }
  stop() {
    this.controller?.abort();
  }
  async warm() {
    const s = this.store.state,
      zone = s.game.zoneIndex;
    if (
      this.warming ||
      Date.now() - (this.lastWarmAt || 0) < 60000 ||
      !s.settings.apiKey ||
      s.game.interview ||
      (s.game.generatedQueue || []).some((q) => q.zoneIndex === zone)
    )
      return;
    const remaining = QUESTIONS[zone].filter(
      (q) => !s.game.seen.includes(q.id),
    ).length;
    if (remaining > 2) return;
    this.warming = true;
    this.lastWarmAt = Date.now();
    this.controller = new AbortController();
    try {
      const { generateChallenge } = await import("./ai.js");
      const difficulty = zone < 2 ? "easy" : zone < 4 ? "medium" : "hard";
      const q = await generateChallenge(
        difficulty,
        "mcq",
        null,
        WORLDS[zone].topics,
        { signal: this.controller.signal },
      );
      if (this.controller.signal.aborted || !validateQuestion(q)) return;
      this.store.commit((next) => {
        next.game.generatedQueue = [
          ...(next.game.generatedQueue || []),
          { ...q, zoneIndex: zone },
        ].slice(-6);
        return next;
      });
    } catch {
      /* Curated questions always remain available offline. */
    } finally {
      this.warming = false;
    }
  }
  audit(text, token = this.store.state.game.current?.token) {
    this.store.commit((s) => {
      if (s.game.current?.token === token) s.game.current.audit = text;
      return s;
    });
  }
}
