import test from "node:test";
import assert from "node:assert/strict";
import {
  callGemini,
  evaluateShortAnswer,
  parseGeneratedChallenge,
  parseJSON,
} from "../src/services/ai.js";
const response = (status, text = '{"ok":true}') => ({
  status,
  ok: status === 200,
  json: async () => ({ candidates: [{ content: { parts: [{ text }] } }] }),
});
test("AI uses header authentication, bounded model fallback, and handles fenced JSON", async () => {
  const requests = [];
  const result = await callGemini("test-secret", "hello", {
    models: ["a", "b"],
    fetcher: async (url, init) => {
      requests.push({ url, init });
      return requests.length === 1
        ? response(429)
        : response(200, '```json\n{"ok":true}\n```');
    },
  });
  assert.equal(result.model, "b");
  assert.ok(!requests[0].url.includes("test-secret"));
  assert.equal(requests[0].init.headers["x-goog-api-key"], "test-secret");
  assert.ok(parseJSON(result.text).ok);
});
test("invalid credentials stop immediately and malformed output never becomes a grade", async () => {
  let calls = 0;
  await assert.rejects(
    callGemini("bad", "hello", {
      fetcher: async () => {
        calls++;
        return response(403);
      },
    }),
  );
  assert.equal(calls, 1);
  await assert.rejects(
    callGemini("key", "hello", {
      models: ["a"],
      fetcher: async () => response(200, "not-json"),
    }),
  );
});
test("offline written grading never awards credit for merely naming a pattern", async () => {
  const q = {
    type: "short_answer",
    pattern: "Hash Map",
    narrative: "Explain how to detect duplicate IDs",
    correct_answer: "Store seen IDs and test membership.",
    explanation: "Check a set before inserting.",
  };
  const vague = await evaluateShortAnswer(q, "hash map");
  assert.equal(vague.correct, null);
  assert.equal(vague.evalFailed, true);
  assert.equal((await evaluateShortAnswer(q, q.correct_answer)).correct, true);
  assert.equal((await evaluateShortAnswer(q, "idk")).correct, false);
});
test("output questions compare the output; malformed generated answer keys are rejected", async () => {
  const q = { type: "predict_output", correct_answer: "16" };
  assert.equal((await evaluateShortAnswer(q, "16")).correct, true);
  assert.equal((await evaluateShortAnswer(q, "17")).correct, false);
  assert.throws(() =>
    parseGeneratedChallenge(
      JSON.stringify({
        type: "mcq",
        narrative: "Q?",
        options: ["A", "B"],
        correct_index: 9,
        explanation: "Reason",
      }),
    ),
  );
});

test("generated questions cannot use prototype keys as IDs or patterns", () => {
  for (const pattern of ["__proto__", "constructor", "prototype"])
    assert.throws(() =>
      parseGeneratedChallenge(
        JSON.stringify({
          type: "mcq",
          narrative: "Question?",
          options: ["A", "B"],
          correct_index: 0,
          explanation: "Reason",
          pattern,
        }),
      ),
    );
});
