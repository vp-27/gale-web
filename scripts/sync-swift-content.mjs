/** Run on macOS with Xcode CLI tools. Reads Swift sources; never edits the native app. */
import {
  readFile,
  writeFile,
  mkdir,
  mkdtemp,
  copyFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(root, process.argv[2] || "../GALES/GALES");
const target = join(root, "src/data/swift");
await mkdir(target, { recursive: true });
const temp = await mkdtemp(join(tmpdir(), "gale-sync-"));
const zoneSource = await readFile(join(source, "ZoneTheme.swift"), "utf8");
const enumBody = zoneSource
  .split("enum CompanySurge: String, CaseIterable {")[1]
  .split("    var title:")[0];
await writeFile(
  join(temp, "CompanySurge.swift"),
  `import Foundation\nenum CompanySurge: String, CaseIterable {${enumBody}\nvar companyName: String { rawValue.replacingOccurrences(of: "_SURGE", with: "").capitalized }\n}\nenum ZoneType: Int, CaseIterable { case product, data, cloud, ai, quant, terminal; var title: String { String(describing: self).capitalized } }`,
);
// Compile the exact native scoring methods in a small Foundation-only wrapper.
const engineSource = await readFile(join(source, "GameEngine.swift"), "utf8");
function extractDeclaration(marker) {
  const start = engineSource.indexOf(marker);
  if (start < 0)
    throw new Error(`Missing native scoring declaration: ${marker}`);
  let depth = 0;
  for (let i = engineSource.indexOf("{", start); i < engineSource.length; i++) {
    if (engineSource[i] === "{") depth++;
    if (engineSource[i] === "}" && --depth === 0)
      return engineSource.slice(start, i + 1).replace("private func", "func");
  }
  throw new Error(`Unbalanced native declaration: ${marker}`);
}
await writeFile(
  join(temp, "NativeScoring.swift"),
  `import Foundation
struct NativeScoring {
 var elo: Int
 var currentZoneIndex: Int
 var isRusty: Bool
 ${extractDeclaration("private func calculateEloDelta")}
 ${extractDeclaration("var heatIncreaseForCurrentZone")}
 ${extractDeclaration("var heatLossForCurrentZone")}
}
`,
);
let companySource = await readFile(
  join(source, "CompanySurgeQuestionBank.swift"),
  "utf8",
);
companySource = companySource.replace(
  'Bundle.main.url(forResource: "InterviewBank", withExtension: "json")',
  `Optional(URL(fileURLWithPath: ${JSON.stringify(join(source, "InterviewBank.json"))}))`,
);
await writeFile(join(temp, "CompanySurgeQuestionBank.swift"), companySource);
await writeFile(
  join(temp, "main.swift"),
  `import Foundation
let encoder = JSONEncoder()
encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
let lessons = [CuratedLessonBank.bigOPrimerLesson, CuratedLessonBank.slidingWindowLesson, CuratedLessonBank.twoPointersLesson, CuratedLessonBank.binarySearchLesson, CuratedLessonBank.stackLesson, CuratedLessonBank.treeTraversalLesson, CuratedLessonBank.hashMapLesson, CuratedLessonBank.dynamicProgrammingLesson, CuratedLessonBank.linkedListLesson, CuratedLessonBank.graphLesson, CuratedLessonBank.greedyIntervalLesson]
let interviews = CompanySurge.allCases.filter { $0 != .none && CompanySurgeQuestionBank.hasCuratedQuestions(for: $0) }.flatMap { CompanySurgeQuestionBank.getQuestions(for: $0) }
let banks = ["LessonBank": lessons, "CompanyBank": interviews]
for (name, bank) in banks { try encoder.encode(bank).write(to: URL(fileURLWithPath: CommandLine.arguments[1]).appendingPathComponent(name + ".json")) }
${await readFile(join(root, "scripts/native-parity.swift"), "utf8")}
`,
);
const compiled = spawnSync(
  "swiftc",
  [
    "-module-cache-path",
    join(temp, "cache"),
    join(source, "Challenge.swift"),
    join(source, "CuratedLessonBank.swift"),
    join(source, "Progression.swift"),
    join(source, "InterviewLoop.swift"),
    join(temp, "NativeScoring.swift"),
    join(temp, "CompanySurge.swift"),
    join(temp, "CompanySurgeQuestionBank.swift"),
    join(temp, "main.swift"),
    "-o",
    join(temp, "export"),
  ],
  { encoding: "utf8" },
);
if (compiled.status !== 0) throw new Error(compiled.stderr);
const run = spawnSync(join(temp, "export"), [target], { encoding: "utf8" });
if (run.status !== 0) throw new Error(run.stderr);
for (const name of ["QuestionBank", "InterviewBank"])
  await copyFile(join(source, name + ".json"), join(target, name + ".json"));
const files = [
  "QuestionBank.json",
  "InterviewBank.json",
  "Challenge.swift",
  "CuratedLessonBank.swift",
  "CompanySurgeQuestionBank.swift",
  "Progression.swift",
  "InterviewLoop.swift",
  "GameEngine.swift",
];
const sha256 = {};
for (const name of files)
  sha256[name] = createHash("sha256")
    .update(await readFile(join(source, name)))
    .digest("hex");
const zones = JSON.parse(
  await readFile(join(target, "QuestionBank.json"), "utf8"),
);
const companies = JSON.parse(
  await readFile(join(target, "CompanyBank.json"), "utf8"),
);
const lessons = JSON.parse(
  await readFile(join(target, "LessonBank.json"), "utf8"),
);
const provenance = {
  source: "GALES/GALES",
  sha256,
  counts: {
    zones: Object.fromEntries(
      Object.entries(zones).map(([k, v]) => [k, v.length]),
    ),
    companyQuestions: companies.length,
    companies: new Set(companies.map((q) => q.companySurge)).size,
    lessons: lessons.length,
  },
};
await writeFile(
  join(target, "provenance.json"),
  JSON.stringify(provenance, null, 2) + "\n",
);
console.log(JSON.stringify(provenance.counts, null, 2));
