import test from "node:test";
import assert from "node:assert/strict";
import {
  defaultState,
  Store,
  migrateState,
  dayGap,
  localDay,
} from "../src/state/store.js";
import {
  QUESTIONS,
  INTERVIEWS,
  LESSONS,
  ALL_QUESTIONS,
  shuffleQuestion,
  validateQuestion,
  lessonFor,
} from "../src/services/content.js";
import {
  GameEngine,
  nextCard,
  chooseQuestion,
} from "../src/services/engine.js";
import {
  gradeAnswer,
  overturnAnswer,
  completeSession,
  shouldAdvance,
  shouldDemote,
  offerChance,
  interviewDecision,
  eloDelta,
  reviewIsDue,
  countDueReviews,
  applyDailyDecay,
  startOfDayIn,
  compensation,
} from "../src/services/progression.js";
const memory = () => {
  const values = new Map();
  return {
    getItem: (k) => values.get(k) || null,
    setItem: (k, v) => values.set(k, v),
    removeItem: (k) => values.delete(k),
  };
};
const questionState = (q = QUESTIONS[0][0]) => {
  const s = defaultState();
  s.game.primerSeen = true;
  s.game.current = {
    kind: "question",
    token: "one",
    challenge: structuredClone(q),
    result: null,
    draft: {},
  };
  return s;
};
const answer = (s, correct, now = Date.now()) =>
  gradeAnswer(s, { correct, selectedIndex: 0, timeMs: 1000 }, now);

test("every native question and multipart follow-up is renderable, uniquely identified, and has a valid key", () => {
  assert.equal(Object.values(QUESTIONS).flat().length, 179);
  assert.equal(INTERVIEWS.length, 51);
  assert.equal(LESSONS.length, 11);
  assert.equal(
    new Set(ALL_QUESTIONS.map((q) => q.id)).size,
    ALL_QUESTIONS.length,
  );
  for (const q of ALL_QUESTIONS) {
    assert.ok(validateQuestion(q), q.id);
    for (const part of q.parts || [])
      assert.ok(validateQuestion(part), part.id);
  }
});
test("answer shuffling preserves the answer and semantic order for every bank entry", () => {
  for (const q of ALL_QUESTIONS) {
    const original = structuredClone(q),
      shuffled = shuffleQuestion(q, () => 0);
    assert.deepEqual(q, original, "bank mutation: " + q.id);
    if (q.options && Number.isInteger(q.correct_index))
      assert.equal(
        shuffled.options[shuffled.correct_index],
        q.options[q.correct_index],
      );
    if (["complexity", "ordering"].includes(q.type))
      assert.deepEqual(q.options, shuffled.options);
  }
});
test("Product onboarding interleaves choices with four hands-on formats", () => {
  let state = defaultState();
  state.game.primerSeen = true;
  const formats = [];
  for (let i = 0; i < 6; i++) {
    state = nextCard(state, () => 0.99);
    const { challenge } = state.game.current;
    formats.push(challenge.type);
    if (challenge.type === "predict_output") {
      assert.equal(challenge.options, undefined);
      assert.equal(challenge.correct_answer, "3");
      assert.ok(validateQuestion(challenge));
    }
    state = answer(state, true);
    state.game.current = null;
  }
  assert.deepEqual(formats, [
    "mcq", "predict_output", "mcq", "ordering",
    "bug_hunt", "complexity",
  ]);
});

test("later practice breaks a run of three choice questions when exercises are available", () => {
  const s = defaultState();
  s.game.zoneIndex = 1;
  s.freeplay.totalAnswered = 11;
  s.freeplay.history = ["mcq", "cloze", "mcq"].map((type) => ({ type, zoneIndex: 1 }));
  assert.equal(chooseQuestion(s, () => 0).type, "bug_hunt");
});

test("lessons match concepts, never substituting two pointers for unrelated subjects", () => {
  assert.equal(lessonFor("Hash Map").pattern, "Hash Map");
  assert.equal(lessonFor("Graph BFS/DFS").pattern, "Graph BFS / DFS");
  assert.equal(lessonFor("Trie"), null);
  assert.equal(lessonFor("System Design"), null);
  assert.equal(lessonFor("Union Find"), null);
});
test("zone mastery is six correct within eight and clear struggle is one of five", () => {
  assert.ok(shouldAdvance([true, true, false, true, true, true, false, true]));
  assert.ok(
    !shouldAdvance([true, true, true, true, true, false, false, false]),
  );
  assert.ok(shouldDemote([true, false, false, false, false]));
  assert.ok(!shouldDemote([false, false, false, false]));
  assert.ok(!shouldDemote([true, true, false, false, false]));
});
test("zone promotion, demotion and ELO use mastery, not answer count or lives", () => {
  let s = questionState();
  s.game.zoneResults = [true, true, true, true, true];
  s = answer(s, true);
  assert.equal(s.game.zoneIndex, 1);
  assert.deepEqual(s.game.zoneResults, []);
  assert.equal(s.game.interest, 5);
  s = questionState();
  s.game.zoneIndex = 2;
  s.game.zoneResults = [false, false, false, false];
  s = answer(s, false);
  assert.equal(s.game.zoneIndex, 1);
  assert.equal(s.freeplay.elo, 992);
  assert.equal(eloDelta(1000, "easy", 0, true), 16);
  assert.ok(eloDelta(1000, "easy", 0, false, true) <= -32);
});
test("double submissions, repeated advancement and stale tab answers cannot score twice", () => {
  const storage = new Store(memory()),
    engine = new GameEngine(storage, () => 0.99);
  engine.start();
  engine.advance();
  const token = storage.state.game.current.token;
  engine.answer({ correct: true }, token);
  engine.answer({ correct: false }, token);
  assert.equal(storage.state.freeplay.totalAnswered, 1);
  engine.advance();
  const nextToken = storage.state.game.current.token;
  assert.notEqual(nextToken, token);
  engine.answer({ correct: true }, token);
  assert.equal(storage.state.freeplay.totalAnswered, 1);
  engine.advance();
  assert.equal(storage.state.game.current.token, nextToken);
});
test("missed questions return after five answers, tomorrow, three days, and graduate", () => {
  const now = new Date(2026, 9, 25, 12).getTime();
  let s = answer(questionState(), false, now);
  let r = s.game.reviews[0];
  assert.equal(r.dueAfterAnswerCount, 6);
  assert.ok(!reviewIsDue(r, 5, now));
  assert.ok(reviewIsDue(r, 6, now));
  assert.ok(r.snapshot);
  s.game.current = {
    kind: "question",
    challenge: { ...QUESTIONS[0][0], reviewSourceId: r.questionId },
  };
  s = answer(s, true, now);
  r = s.game.reviews[0];
  assert.equal(r.stage, 1);
  assert.equal(r.dueDate, startOfDayIn(1, now));
  s.game.current = {
    kind: "question",
    challenge: { ...QUESTIONS[0][0], reviewSourceId: r.questionId },
  };
  s = answer(s, true, r.dueDate);
  r = s.game.reviews[0];
  assert.equal(r.stage, 2);
  s.game.current = {
    kind: "question",
    challenge: { ...QUESTIONS[0][0], reviewSourceId: r.questionId },
  };
  s = answer(s, true, r.dueDate);
  assert.equal(s.game.reviews.length, 0);
});
test("the review badge counts due questions with a playable snapshot", () => {
  const s = defaultState();
  s.freeplay.totalAnswered = 10;
  const snapshot = QUESTIONS[0][0];
  s.game.reviews = [
    { stage: 0, snapshot, dueAfterAnswerCount: 10 },
    { stage: 0, snapshot, dueAfterAnswerCount: 11 },
    { stage: 0, dueAfterAnswerCount: 8 },
    { stage: 1, snapshot, dueDate: 100 },
  ];
  assert.equal(countDueReviews(s, 99), 1);
  assert.equal(countDueReviews(s, 100), 2);
});

test("a failed review resets to the five-card schedule", () => {
  let s = questionState();
  s.game.reviews = [
    {
      questionId: s.game.current.challenge.id,
      stage: 2,
      dueDate: 0,
      dueAfterAnswerCount: 0,
    },
  ];
  s.game.current.challenge.reviewSourceId = s.game.current.challenge.id;
  s = answer(s, false);
  assert.equal(s.game.reviews[0].stage, 0);
  assert.equal(s.game.reviews[0].dueAfterAnswerCount, 6);
});
test("only finished sessions extend streaks, once per local calendar day", () => {
  let s = questionState(),
    today = new Date(2026, 9, 25, 12).getTime();
  s = answer(s, true, today);
  assert.equal(s.streak.current, 0);
  s.game.session.total = 10;
  s.game.session.correct = 8;
  s = completeSession(s, today);
  assert.equal(s.streak.current, 1);
  assert.equal(s.game.current.kind, "summary");
  assert.equal(s.game.current.summary.correct, 8);
  s.game.session.total = 10;
  s = completeSession(s, today);
  assert.equal(s.streak.current, 1);
  s.game.session.total = 10;
  s = completeSession(s, new Date(2026, 9, 26, 12).getTime());
  assert.equal(s.streak.current, 2);
  s.game.session.total = 10;
  s = completeSession(s, new Date(2026, 9, 28, 12).getTime());
  assert.equal(s.streak.current, 1);
  assert.equal(s.streak.max, 2);
});
test("DST calendar boundaries do not break day streaks", () => {
  assert.equal(dayGap("2026-03-08", "2026-03-09"), 1);
  assert.equal(dayGap("2026-11-01", "2026-11-02"), 1);
});
test("interviews require all rounds for a two-round loop, two of three for three", () => {
  assert.equal(interviewDecision([true], 2), null);
  assert.equal(interviewDecision([false], 2), false);
  assert.equal(interviewDecision([true, true], 2), true);
  assert.equal(interviewDecision([false, true], 3), null);
  assert.equal(interviewDecision([false, false], 3), false);
  assert.equal(interviewDecision([true, false, true], 3), true);
});
test("interview scoring freezes zone mastery and interest mid-loop and grants offers only on passing", () => {
  let s = questionState(INTERVIEWS.find((q) => q.companySurge === "google"));
  s.game.zoneIndex = 2;
  s.game.interest = 90;
  s.game.zoneResults = [true, true];
  s.game.interview = {
    company: "google",
    rounds: 2,
    results: [],
    questionIds: [],
  };
  s = answer(s, true);
  assert.equal(s.game.interest, 90);
  assert.equal(s.game.zoneIndex, 2);
  assert.deepEqual(s.game.zoneResults, [true, true]);
  assert.equal(s.game.bestOffer, null);
  s.game.current = {
    kind: "question",
    challenge: INTERVIEWS.find((q) => q.companySurge === "google"),
  };
  s = answer(s, true);
  assert.equal(s.game.bestOffer.level, 4);
  assert.equal(s.game.bestOffer.totalCompK, 270);
  assert.equal(s.game.interest, 0);
  assert.equal(s.game.interviewsPassed, 1);
});
test("an appeal rolls back and reapplies every affected system, including failed interviews", () => {
  let s = questionState();
  s.game.interest = 90;
  s.game.zoneResults = [true, true, true, true, true];
  s = answer(s, false);
  const corrected = overturnAnswer(s);
  assert.equal(corrected.freeplay.totalAnswered, 1);
  assert.equal(corrected.freeplay.correctCount, 1);
  assert.equal(corrected.game.reviews.length, 0);
  assert.equal(corrected.game.zoneIndex, 1);
  assert.equal(corrected.game.interest, 95);
  assert.deepEqual(overturnAnswer(corrected), corrected);
  s = questionState();
  s.game.interest = 90;
  s.game.interview = {
    company: "google",
    rounds: 1,
    results: [],
    questionIds: [],
  };
  s = answer(s, false);
  assert.equal(s.game.interview.decision.passed, false);
  s = overturnAnswer(s);
  assert.equal(s.game.interview.decision.passed, true);
  assert.equal(s.game.interviewsPassed, 1);
});
test("offers are guaranteed at full interest and declining holds interest with cooldown", () => {
  assert.equal(offerChance(50), 0);
  assert.equal(offerChance(100), 1);
  assert.equal(offerChance(75), 0.1);
  const storage = new Store(memory());
  storage.commit((s) => {
    s.game.primerSeen = true;
    s.game.interest = 100;
    return s;
  });
  const engine = new GameEngine(storage, () => 0.1);
  engine.start();
  assert.equal(storage.state.game.current.kind, "offer");
  engine.declineOffer();
  assert.equal(storage.state.game.interest, 100);
  assert.equal(storage.state.game.cooldown, 3);
  assert.equal(storage.state.game.current.kind, "question");
});
test("interview rounds never repeat within a loop and survive a reload", () => {
  const storage = memory(),
    first = new Store(storage);
  first.commit((s) => {
    s.game.interest = 100;
    return s;
  });
  let engine = new GameEngine(first, () => 0.1);
  engine.start();
  engine.acceptOffer();
  const id = first.state.game.current.challenge.id,
    token = first.state.game.current.token;
  assert.ok(first.state.game.interview.rounds >= 2);
  const restored = new Store(storage);
  engine = new GameEngine(restored, () => 0.1);
  engine.start();
  assert.equal(restored.state.game.current.token, token);
  engine.answer({ correct: true });
  engine.advance();
  assert.notEqual(restored.state.game.current.challenge.id, id);
});
test("inactivity decays interest and higher ELO once, never increases low ELO", () => {
  let s = defaultState();
  s.game.lastActiveDate = "2026-10-20";
  s.game.zoneIndex = 4;
  s.game.interest = 100;
  s.freeplay.elo = 1100;
  s = applyDailyDecay(s, new Date(2026, 9, 25, 12).getTime());
  assert.equal(s.game.zoneIndex, 2);
  assert.equal(s.freeplay.elo, 1000);
  assert.equal(s.game.interest, 0);
  assert.ok(s.game.rusty);
  assert.deepEqual(applyDailyDecay(s, new Date(2026, 9, 25, 15).getTime()), s);
  s.freeplay.elo = 850;
  s.game.lastActiveDate = "2026-10-20";
  assert.equal(
    applyDailyDecay(s, new Date(2026, 9, 25).getTime()).freeplay.elo,
    850,
  );
});
test("old web saves retain statistics, new saves restore exact drafts and exports omit API keys", () => {
  const old = {
    freeplay: { totalAnswered: 12, correctCount: 8, elo: 1200 },
    settings: { apiKey: "secret" },
  };
  const migrated = migrateState(old);
  assert.equal(migrated.freeplay.totalAnswered, 12);
  assert.equal(migrated.game.zoneIndex, 0);
  const storage = memory(),
    first = new Store(storage);
  first.replace(migrated);
  const engine = new GameEngine(first, () => 0.8);
  engine.start();
  engine.draft({ text: "Unicode: λ 🌱", partIndex: 0 });
  const exported = first.exportSave();
  assert.ok(!Buffer.from(exported, "base64").toString().includes("secret"));
  const second = new Store(memory());
  second.importSave(exported);
  assert.equal(second.state.game.current.draft.text, "Unicode: λ 🌱");
  assert.equal(second.state.settings.apiKey, "");
});
test("corrupt primary saves recover the backup and invalid imports are rejected without changing progress", () => {
  const storage = memory(),
    s = new Store(storage);
  s.update({ freeplay: { elo: 1200 } });
  s.update({ freeplay: { elo: 1300 } });
  storage.setItem("gale_state", "{broken");
  assert.equal(new Store(storage).state.freeplay.elo, 1200);
  const before = s.state;
  assert.throws(() => s.importSave('{"freeplay":{"totalAnswered":-1}}'));
  assert.deepEqual(s.state, before);
  assert.throws(() => migrateState({ game: { zoneIndex: 99 } }));
  assert.throws(() => migrateState({ schemaVersion: 100 }));
  assert.throws(() =>
    migrateState({ game: { session: { total: 2, correct: 3 } } }),
  );
  const safe = migrateState(
    JSON.parse('{"settings":{"__proto__":{"polluted":true}}}'),
  );
  assert.equal({}.polluted, undefined);
});
test("rebase on a newer tab snapshot prevents overwriting progress", () => {
  const disk = memory(),
    a = new Store(disk),
    b = new Store(disk);
  a.update({ freeplay: { elo: 1250 } });
  b.update({ settings: { reducedMotion: true } });
  assert.equal(b.state.freeplay.elo, 1250);
});
test("storage quota failures remain playable and surface an export warning", () => {
  const s = new Store({
    getItem: () => null,
    setItem: () => {
      throw new Error("quota");
    },
  });
  s.update({ freeplay: { elo: 1200 } });
  assert.equal(s.state.freeplay.elo, 1200);
  assert.ok(s.persistenceError.includes("export"));
});
test("long deterministic journeys remain valid and resume through summaries, reviews and interviews", () => {
  const disk = memory();
  let storage = new Store(disk),
    seed = 9;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  let engine = new GameEngine(storage, random);
  engine.start();
  for (let i = 0; i < 350; i++) {
    const c = storage.state.game.current;
    if (c.kind === "offer") engine.acceptOffer();
    else if (c.kind === "question") {
      engine.answer({ correct: random() > 0.22 });
      engine.advance();
    } else engine.advance();
    assert.doesNotThrow(() => migrateState(storage.state));
    if (i % 27 === 0) {
      storage = new Store(disk);
      engine = new GameEngine(storage, random);
      engine.start();
    }
  }
  assert.ok(storage.state.freeplay.totalAnswered > 200);
  assert.ok(storage.state.game.offerHistory.length > 0);
});

test("the tenth answer saves the streak before the player scrolls or closes the app", () => {
  let s = questionState();
  s.game.session = {
    total: 9,
    correct: 7,
    patterns: { "Hash Map": { total: 9, correct: 7 } },
    startInterest: 0,
    startZone: 0,
  };
  const now = new Date(2026, 9, 25, 23, 59).getTime();
  s = answer(s, true, now);
  assert.equal(s.streak.lastPlayedDate, "2026-10-25");
  assert.equal(s.streak.current, 1);
  assert.equal(s.game.current.kind, "question");
  assert.ok(s.game.current.result.correct);
  assert.equal(s.game.pendingSummary.summary.total, 10);
  s.game.current = null;
  s = nextCard(s, () => 0.99);
  assert.equal(s.game.current.kind, "summary");
  assert.equal(s.game.current.summary.correct, 8);
});
test("a winning appeal on the tenth answer corrects the saved summary without duplicating streak credit", () => {
  let s = questionState();
  s.game.session = {
    total: 9,
    correct: 7,
    patterns: { "Hash Map": { total: 9, correct: 7 } },
    startInterest: 0,
    startZone: 0,
  };
  s = answer(s, false);
  assert.equal(s.game.pendingSummary.summary.correct, 7);
  s = overturnAnswer(s);
  assert.equal(s.game.pendingSummary.summary.correct, 8);
  assert.equal(s.streak.current, 1);
  assert.equal(s.freeplay.totalAnswered, 1);
});
test("restoring a malformed current card, review snapshot or journal cannot execute markup", () => {
  const s = questionState();
  s.game.current.challenge.treeNodes = ["<svg onload=alert(1)>"];
  assert.throws(() => migrateState(s));
  const bad = questionState();
  bad.game.current.draft = { partIndex: 20 };
  assert.throws(() => migrateState(bad));
  const invalid = questionState();
  invalid.game.current.before = {
    game: { zoneIndex: 80 },
    freeplay: defaultState().freeplay,
    streak: defaultState().streak,
  };
  assert.throws(() => migrateState(invalid));
});

test("save imports reject interviews without enough company questions to finish the loop", () => {
  const s = defaultState();
  s.game.interview = {
    company: "scale",
    rounds: 3,
    results: [],
    questionIds: [],
  };
  assert.throws(() => migrateState(s));
  const offer = defaultState();
  offer.game.current = { kind: "offer", company: "scale", rounds: 3 };
  assert.throws(() => migrateState(offer));
  const partial = defaultState();
  partial.game.interview = {
    company: "google",
    rounds: 2,
    results: [],
    questionIds: ["missing-question"],
  };
  assert.throws(() => migrateState(partial));
});
