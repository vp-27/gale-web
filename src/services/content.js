import zoneBank from "../data/swift/QuestionBank.json" with { type: "json" };
import interviewBank from "../data/swift/CompanyBank.json" with { type: "json" };
import lessonBank from "../data/swift/LessonBank.json" with { type: "json" };

export const clone = (value) => structuredClone(value);
export const normalizePattern = (value) =>
  String(value || "General")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace("heappriorityqueue", "heap")
    .replace("stackqueue", "stack");
export const companyId = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/_surge$/, "")
    .replace(/[_\s]/g, "");
export function normalizeQuestion(raw) {
  const q = clone(raw);
  q.type = q.type === "multiple_choice" ? "mcq" : q.type;
  q.narrative = q.narrative ?? q.description ?? "";
  q.code_snippet = q.code_snippet ?? q.code ?? q.initialCode;
  q.correct_index = q.correct_index ?? q.correctIndex;
  q.correct_line_index = q.correct_line_index ?? q.correctLineIndex;
  q.correct_answer = q.correct_answer ?? q.expectedOutput;
  q.companySurge = companyId(q.companySurge);
  // Swift stores follow-up parts only. The first question is itself part one.
  if (q.parts?.length) q.parts = q.parts.map(normalizeQuestion);
  return q;
}
export const QUESTIONS = Object.fromEntries(
  Object.entries(zoneBank).map(([zone, qs]) => [
    zone,
    qs.map((q) => ({ ...normalizeQuestion(q), zoneIndex: Number(zone) })),
  ]),
);
export const INTERVIEWS = interviewBank.map(normalizeQuestion);
export const LESSONS = lessonBank.map(normalizeQuestion);
export const ALL_QUESTIONS = [
  ...Object.values(QUESTIONS).flat(),
  ...INTERVIEWS,
];
export function lessonFor(pattern) {
  const p = normalizePattern(pattern);
  if (
    p.includes("trie") ||
    p.includes("unionfind") ||
    p.includes("topological")
  )
    return null;
  return (
    LESSONS.find((l) => normalizePattern(l.pattern) === p) ||
    LESSONS.find(
      (l) =>
        p.includes(normalizePattern(l.pattern)) ||
        normalizePattern(l.pattern).includes(p),
    ) ||
    (p.includes("greedy")
      ? LESSONS.find((l) => l.pattern.includes("Interval"))
      : null)
  );
}
export function shuffleQuestion(raw, random = Math.random) {
  const q = clone(raw);
  // Complexity sliders and ordering encode semantic order; line-based bugs use line indices.
  if (
    q.options?.length &&
    !["ordering", "complexity"].includes(q.type) &&
    Number.isInteger(q.correct_index)
  ) {
    const order = q.options.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    q.options = order.map((i) => q.options[i]);
    q.correct_index = order.indexOf(q.correct_index);
  }
  if (q.parts) q.parts = q.parts.map((p) => shuffleQuestion(p, random));
  return q;
}
export function validateQuestion(q) {
  if (
    q &&
    (["__proto__", "prototype", "constructor"].includes(q.id) ||
      ["__proto__", "prototype", "constructor"].includes(q.pattern))
  )
    return false;
  if (
    q?.pattern !== undefined &&
    (typeof q.pattern !== "string" || q.pattern.length > 100)
  )
    return false;
  if (
    !q ||
    typeof q.id !== "string" ||
    !q.id ||
    q.id.length > 200 ||
    typeof q.narrative !== "string" ||
    !q.narrative.trim() ||
    q.narrative.length > 50000
  )
    return false;
  if (
    q.code_snippet !== undefined &&
    q.code_snippet !== null &&
    typeof q.code_snippet !== "string"
  )
    return false;
  if (
    q.treeNodes &&
    (!Array.isArray(q.treeNodes) ||
      !q.treeNodes.every((n) => n === null || Number.isFinite(n)))
  )
    return false;
  if (
    q.parts &&
    (!Array.isArray(q.parts) ||
      q.parts.length > 10 ||
      !q.parts.every(validateQuestion))
  )
    return false;
  if (
    ![
      "mcq",
      "cloze",
      "complexity",
      "ordering",
      "predict_output",
      "bug_hunt",
      "approach_review",
      "short_answer",
    ].includes(q.type)
  )
    return false;
  if (
    q.type === "short_answer" ||
    (q.type === "predict_output" && !q.options?.length)
  )
    return Boolean(q.correct_answer || q.explanation);
  if (q.type === "bug_hunt" && Number.isInteger(q.correct_line_index))
    return (
      Boolean(q.code_snippet) &&
      q.correct_line_index >= 0 &&
      q.correct_line_index < q.code_snippet.split("\n").length
    );
  if (
    !Array.isArray(q.options) ||
    q.options.length < 2 ||
    !q.options.every((o) => typeof o === "string")
  )
    return false;
  if (
    q.type !== "ordering" &&
    (!Number.isInteger(q.correct_index) ||
      q.correct_index < 0 ||
      q.correct_index >= q.options.length)
  )
    return false;
  return !q.parts || q.parts.every(validateQuestion);
}
