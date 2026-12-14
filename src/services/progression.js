import { localDay, dayGap, clone } from "../state/store.js";

export const RULES = Object.freeze({
  sessionLength: 10,
  masteryWindow: 8,
  masteryRequired: 6,
  struggleWindow: 5,
  struggleMax: 1,
  reviewCards: 5,
  cooldown: 3,
});
export const masteryCount = (results) =>
  results.slice(-8).filter(Boolean).length;
export const shouldAdvance = (results) => masteryCount(results) >= 6;
export const shouldDemote = (results) =>
  results.length >= 5 && results.slice(-5).filter(Boolean).length <= 1;
export const offerChance = (interest) =>
  interest >= 100 ? 1 : interest <= 50 ? 0 : ((interest - 50) / 50) * 0.2;
export function interviewDecision(results, rounds) {
  if (results.filter((v) => !v).length > (rounds >= 3 ? 1 : 0)) return false;
  return results.length >= rounds ? true : null;
}
export const levelForZone = (zone) => [3, 3, 4, 4, 5, 6][zone];
export const levelTitle = (level) =>
  ({ 3: "New Grad", 4: "SWE II", 5: "Senior", 6: "Staff" })[level] || "Intern";
export const formatComp = (k) =>
  k >= 1000 ? `$${Number((k / 1000).toFixed(1))}M` : `$${k}k`;
export function compensation(company, level) {
  let table = [140, 190, 260, 370];
  if (["citadel", "janestreet"].includes(company))
    table = [400, 550, 750, 1000];
  else if (["openai", "anthropic"].includes(company))
    table = [250, 380, 550, 850];
  else if (["google", "meta", "netflix", "stripe", "apple"].includes(company))
    table = [190, 270, 390, 580];
  else if (
    [
      "amazon",
      "microsoft",
      "blackrock",
      "bloomberg",
      "robinhood",
      "databricks",
      "snowflake",
      "uber",
      "airbnb",
    ].includes(company)
  )
    table = [170, 235, 330, 470];
  return table[level - 3];
}
export const interestDelta = (zone, correct) =>
  correct ? [5, 10, 15, 20, 22, 25][zone] : -[10, 15, 20, 25, 30, 35][zone];
export function eloDelta(elo, difficulty, zone, correct, rusty = false) {
  const rating =
    ({ easy: 1000, medium: 1400, hard: 1800 }[difficulty] || 1400) + zone * 150;
  const expected = 1 / (1 + 10 ** ((rating - elo) / 400));
  const delta = Math.round(32 * (Number(correct) - expected));
  return correct
    ? Math.max(1, delta)
    : rusty
      ? Math.min(-15, delta * 2)
      : Math.min(-8, delta);
}
export const reviewIsDue = (r, count, now = Date.now()) =>
  r.stage === 0 ? count >= r.dueAfterAnswerCount : now >= r.dueDate;
export const countDueReviews = (state, now = Date.now()) =>
  state.game.reviews.filter((review) =>
    review.snapshot && reviewIsDue(review, state.freeplay.totalAnswered, now),
  ).length;
export function startOfDayIn(days, now) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.getTime();
}
export function applyDailyDecay(state, now = Date.now()) {
  const s = clone(state),
    g = s.game,
    today = localDay(new Date(now));
  if (s.streak.lastPlayedDate && dayGap(s.streak.lastPlayedDate, today) > 1)
    s.streak.current = 0;
  if (g.lastActiveDate && dayGap(g.lastActiveDate, today) > 1) {
    const missed = dayGap(g.lastActiveDate, today) - 1;
    g.interest = Math.max(0, g.interest - missed * 25);
    if (s.freeplay.elo > 1000)
      s.freeplay.elo = Math.max(1000, s.freeplay.elo - missed * 25);
    // Keep an in-flight interview at its earned zone; decay takes effect once it ends.
    if (!g.interview) {
      g.zoneIndex = Math.max(0, g.zoneIndex - Math.floor(missed / 2));
      g.zoneResults = [];
    }
    g.rusty = true;
    g.rustCorrect = 0;
    g.notice = "Welcome back. A little warm-up will shake off the rust.";
  }
  g.lastActiveDate = today;
  return s;
}
function updateReview(s, q, correct, now) {
  const g = s.game,
    id = q.reviewSourceId || q.id;
  const index = g.reviews.findIndex((r) => r.questionId === id);
  if (index >= 0 && q.reviewSourceId) {
    const r = g.reviews[index];
    if (correct && r.stage >= 2) {
      g.reviews.splice(index, 1);
      return;
    }
    if (correct) {
      r.stage++;
      r.dueDate = startOfDayIn(r.stage === 1 ? 1 : 3, now);
    } else {
      r.stage = 0;
      r.dueDate = null;
      r.dueAfterAnswerCount = s.freeplay.totalAnswered + 5;
    }
  } else if (!correct && index < 0) {
    const snapshot = clone(q);
    delete snapshot.reviewSourceId;
    g.reviews.push({
      questionId: id,
      stage: 0,
      snapshot,
      dueAfterAnswerCount: s.freeplay.totalAnswered + 5,
      dueDate: null,
    });
  }
}
export function gradeAnswer(state, result, now = Date.now()) {
  const s = clone(state),
    g = s.game,
    card = g.current;
  if (
    !card ||
    card.kind !== "question" ||
    card.result ||
    typeof result.correct !== "boolean"
  )
    return s;
  const q = card.challenge,
    correct = result.correct,
    f = s.freeplay;
  card.before = {
    game: { ...clone(g), current: null },
    freeplay: clone(f),
    streak: clone(s.streak),
  };
  card.result = {
    ...result,
    timeMs: Math.max(0, Math.min(86400000, Number(result.timeMs) || 0)),
    timestamp: now,
  };
  const diff = ["easy", "medium", "hard"].includes(q.difficulty)
    ? q.difficulty
    : "medium";
  f.elo = Math.max(
    800,
    f.elo + eloDelta(f.elo, diff, g.zoneIndex, correct, g.rusty),
  );
  f.totalAnswered++;
  f.correctCount += Number(correct);
  f.byDifficulty[diff].answered++;
  f.byDifficulty[diff].correct += Number(correct);
  f.history.push({
    questionId: q.id,
    pattern: q.pattern || "General",
    difficulty: diff,
    type: q.type,
    correct,
    timestamp: now,
    zoneIndex: g.zoneIndex,
  });
  f.history = f.history.slice(-2000);
  f.seenQuestions[q.id] = {
    correct,
    lastSeen: now,
    wrongCount: (f.seenQuestions[q.id]?.wrongCount || 0) + Number(!correct),
  };
  const pattern = q.pattern || "General";
  g.wrongByPattern[pattern] = correct
    ? 0
    : (g.wrongByPattern[pattern] || 0) + 1;
  if (correct) g.reinforcement = g.reinforcement.filter((p) => p !== pattern);
  if (!g.session.total) {
    g.session.startInterest = g.interest;
    g.session.startZone = g.zoneIndex;
  }
  g.session.total++;
  g.session.correct += Number(correct);
  const tally = Object.hasOwn(g.session.patterns, pattern)
    ? g.session.patterns[pattern]
    : (g.session.patterns[pattern] = { total: 0, correct: 0 });
  tally.total++;
  tally.correct += Number(correct);
  updateReview(s, q, correct, now);
  if (g.interview) {
    const loop = g.interview;
    loop.results.push(correct);
    const decision = interviewDecision(loop.results, loop.rounds);
    if (decision !== null) {
      let offer = null,
        isNewBest = false;
      if (decision) {
        const level = levelForZone(g.zoneIndex);
        offer = {
          company: loop.company,
          level,
          totalCompK: compensation(loop.company, level),
          landedAt: now,
        };
        isNewBest = offer.totalCompK > (g.bestOffer?.totalCompK || 0);
        if (isNewBest) g.bestOffer = offer;
        g.offerHistory = [...g.offerHistory, offer].slice(-100);
        g.interviewsPassed++;
        g.interest = 0;
      } else g.interest = Math.min(50, g.interest);
      loop.decision = {
        company: loop.company,
        passed: decision,
        results: [...loop.results],
        rounds: loop.rounds,
        offer,
        isNewBest,
      };
      g.cooldown = 3;
    }
  } else {
    if (g.cooldown > 0) g.cooldown--;
    g.zoneResults = [...g.zoneResults, correct].slice(-10);
    g.interest = Math.max(
      0,
      Math.min(100, g.interest + interestDelta(g.zoneIndex, correct)),
    );
    if (g.rusty) {
      g.rustCorrect = correct ? g.rustCorrect + 1 : 0;
      if (g.rustCorrect >= 2) {
        g.rusty = false;
        g.rustCorrect = 0;
      }
    }
    if (correct && shouldAdvance(g.zoneResults) && g.zoneIndex < 5) {
      g.zoneIndex++;
      g.zoneResults = [];
      g.notice = "New territory unlocked. Your next challenge is waiting.";
    } else if (!correct && shouldDemote(g.zoneResults) && g.zoneIndex > 0) {
      g.zoneIndex--;
      g.zoneResults = [];
      g.notice = "A step back to build a stronger foundation. You’ve got this.";
    }
    f.bestZone = Math.max(f.bestZone || 0, g.zoneIndex);
  }
  g.lastActiveDate = localDay(new Date(now));
  // Commit completion on the final answer, even if the player closes before scrolling.
  if (g.session.total >= 10 && (!g.interview || g.interview.decision)) {
    const answeredCard = clone(g.current);
    const finished = completeSession(s, now);
    finished.game.pendingSummary = finished.game.current;
    finished.game.current = answeredCard;
    return finished;
  }
  return s;
}
export function overturnAnswer(state, now = Date.now()) {
  const card = state.game.current;
  if (!card?.result || card.result.correct || !card.before) return clone(state);
  const s = clone(state),
    current = clone(card);
  s.game = clone(card.before.game);
  s.freeplay = clone(card.before.freeplay);
  s.streak = clone(card.before.streak);
  delete current.before;
  current.result = null;
  s.game.current = current;
  const parts = card.result.parts?.map((part, i) =>
    i === card.result.parts.length - 1
      ? { ...part, correct: true, appealed: true }
      : part,
  );
  const corrected = gradeAnswer(
    s,
    { ...card.result, parts, correct: true, appealed: true },
    card.result.timestamp || now,
  );
  corrected.game.current.audit = card.audit;
  return corrected;
}
export function completeSession(state, now = Date.now()) {
  const s = clone(state),
    g = s.game;
  if (g.session.total < 10) return s;
  const today = localDay(new Date(now)),
    streak = s.streak,
    extended = streak.lastPlayedDate !== today;
  if (extended) {
    streak.current =
      streak.lastPlayedDate && dayGap(streak.lastPlayedDate, today) === 1
        ? streak.current + 1
        : 1;
    streak.max = Math.max(streak.max, streak.current);
    streak.lastPlayedDate = today;
    streak.completedDates = [
      ...new Set([...streak.completedDates, today]),
    ].slice(-366);
  }
  const weakest =
    Object.entries(g.session.patterns)
      .filter(([, t]) => t.correct < t.total)
      .sort(
        (a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total,
      )[0]?.[0] || null;
  g.current = {
    kind: "summary",
    summary: {
      ...clone(g.session),
      interestAfter: g.interest,
      zoneAfter: g.zoneIndex,
      streak: streak.current,
      extended,
      weakest,
      reviewsDue: g.reviews.filter((r) =>
        reviewIsDue(r, s.freeplay.totalAnswered, now),
      ).length,
    },
  };
  g.session = {
    total: 0,
    correct: 0,
    patterns: {},
    startInterest: g.interest,
    startZone: g.zoneIndex,
  };
  return s;
}
