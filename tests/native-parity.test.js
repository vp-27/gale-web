import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import {
  RULES,
  eloDelta,
  interestDelta,
  shouldAdvance,
  shouldDemote,
  interviewDecision,
  offerChance,
  compensation,
  levelForZone,
  levelTitle,
  reviewIsDue,
} from "../src/services/progression.js";
import { companyId } from "../src/services/content.js";
const fixtures = JSON.parse(
  readFileSync(
    new URL("../src/data/swift/ParityFixtures.json", import.meta.url),
    "utf8",
  ),
);
const provenance = JSON.parse(
  readFileSync(
    new URL("../src/data/swift/provenance.json", import.meta.url),
    "utf8",
  ),
);
test("web mastery and demotion match the actual Swift rules for every possible eight-card history", () => {
  for (const fixture of fixtures.zones) {
    assert.equal(shouldAdvance(fixture.results), fixture.advance);
    assert.equal(shouldDemote(fixture.results), fixture.demote);
  }
  assert.deepEqual(RULES, fixtures.constants);
});
test("web interview decisions and all 101 interest thresholds match Swift-produced fixtures", () => {
  for (const fixture of fixtures.interviews)
    assert.equal(
      interviewDecision(fixture.results, fixture.rounds),
      fixture.decision,
    );
  for (const fixture of fixtures.offers)
    assert.ok(Math.abs(offerChance(fixture.interest) - fixture.chance) < 1e-12);
});
test("career levels and all 88 company/level rewards match the native app", () => {
  assert.deepEqual(
    Array.from({ length: 6 }, (_, i) => levelForZone(i)),
    fixtures.levelsByZone,
  );
  for (const fixture of fixtures.careers) {
    assert.equal(
      compensation(companyId(fixture.company), fixture.level),
      fixture.compensation,
    );
    assert.equal(levelTitle(fixture.level), fixture.title);
  }
});
test("review due checks match the native engine at every stage boundary", () => {
  for (const fixture of fixtures.reviews)
    assert.equal(
      reviewIsDue(
        { stage: fixture.stage, dueAfterAnswerCount: 10, dueDate: 2000000 },
        fixture.count,
        fixture.nowMs,
      ),
      fixture.expected,
    );
});
const nativeRoot = new URL("../../GALES/GALES/", import.meta.url);
test(
  "parity fixtures and synced content have not drifted from the adjacent native sources",
  { skip: !existsSync(new URL("Progression.swift", nativeRoot)) },
  () => {
    for (const [name, expected] of Object.entries(provenance.sha256))
      assert.equal(
        createHash("sha256")
          .update(readFileSync(new URL(name, nativeRoot)))
          .digest("hex"),
        expected,
        `${name} changed: run npm run sync:swift and check the rule tests.`,
      );
  },
);

test("ELO and recruiter-interest changes match the compiled native GameEngine methods", () => {
  for (const fixture of fixtures.scoring)
    assert.equal(
      eloDelta(
        fixture.elo,
        fixture.difficulty,
        fixture.zone,
        fixture.correct,
        fixture.rusty,
      ),
      fixture.expected,
      JSON.stringify(fixture),
    );
  for (let zone = 0; zone < 6; zone++) {
    assert.equal(interestDelta(zone, true), fixtures.interestGains[zone]);
    assert.equal(interestDelta(zone, false), -fixtures.interestLosses[zone]);
  }
});
