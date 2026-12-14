// Executed against the actual native rules by sync-swift-content.mjs.
// These fixtures catch drift in the JavaScript port without requiring Swift at test time.
var zoneFixtures: [[String: Any]] = []
for length in 0...8 {
    for bits in 0..<(1 << length) {
        let results = (0..<length).map { bits & (1 << $0) != 0 }
        zoneFixtures.append(["results": results, "advance": ZoneMastery.shouldAdvance(results), "demote": ZoneMastery.shouldDemote(results)])
    }
}
var loopFixtures: [[String: Any]] = []
for rounds in 1...3 {
    for length in 0...rounds {
        for bits in 0..<(1 << length) {
            let results = (0..<length).map { bits & (1 << $0) != 0 }
            let decision: Any = InterviewRules.decision(results: results, rounds: rounds).map { $0 as Any } ?? NSNull()
            loopFixtures.append(["rounds": rounds, "results": results, "decision": decision])
        }
    }
}
var careerFixtures: [[String: Any]] = []
for company in CompanySurge.allCases where company != .none {
    for rawLevel in 3...6 {
        let level = CareerLevel(rawValue: rawLevel)!
        careerFixtures.append(["company": company.rawValue, "level": rawLevel, "title": level.title, "compensation": Career.totalCompK(for: company, level: level)])
    }
}
var reviewFixtures: [[String: Any]] = []
for stage in 0...2 {
    for count in [9, 10, 11] {
        for now in [1000.0, 2000.0, 3000.0] {
            let review = ReviewItem(questionId: "q", stage: stage, dueAfterAnswerCount: 10, dueDate: Date(timeIntervalSince1970: 2000))
            reviewFixtures.append(["stage": stage, "count": count, "nowMs": now * 1000, "expected": review.isDue(answerCount: count, now: Date(timeIntervalSince1970: now))])
        }
    }
}
var scoringFixtures: [[String: Any]] = []
for elo in [800, 1000, 1400, 1800, 2200] {
    for zone in 0...5 {
        for difficulty in ["easy", "medium", "hard"] {
            for rusty in [false, true] {
                for correct in [false, true] {
                    let scoring = NativeScoring(elo: elo, currentZoneIndex: zone, isRusty: rusty)
                    scoringFixtures.append(["elo": elo, "zone": zone, "difficulty": difficulty, "rusty": rusty, "correct": correct, "expected": scoring.calculateEloDelta(difficulty: difficulty, isCorrect: correct)])
                }
            }
        }
    }
}
let nativeFixture: [String: Any] = [
    "scoring": scoringFixtures,
    "interestGains": (0...5).map { NativeScoring(elo: 1000, currentZoneIndex: $0, isRusty: false).heatIncreaseForCurrentZone },
    "interestLosses": (0...5).map { NativeScoring(elo: 1000, currentZoneIndex: $0, isRusty: false).heatLossForCurrentZone },
    "zones": zoneFixtures,
    "interviews": loopFixtures,
    "careers": careerFixtures,
    "reviews": reviewFixtures,
    "offers": (0...100).map { ["interest": Double($0), "chance": InterviewRules.offerChance(interest: $0)] },
    "levelsByZone": ZoneType.allCases.map { CareerLevel.forZone($0).rawValue },
    "constants": ["sessionLength": SessionRules.length, "reviewCards": ReviewItem.cardsUntilFirstReview, "masteryWindow": ZoneMastery.window, "masteryRequired": ZoneMastery.required, "struggleWindow": ZoneMastery.struggleWindow, "struggleMax": ZoneMastery.struggleMaxCorrect, "cooldown": InterviewRules.offerCooldownCards]
]
try JSONSerialization.data(withJSONObject: nativeFixture, options: [.sortedKeys]).write(to: URL(fileURLWithPath: CommandLine.arguments[1]).appendingPathComponent("ParityFixtures.json"))
