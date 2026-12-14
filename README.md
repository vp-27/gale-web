# GALE — Gamified Algorithm Learning Engine

A mobile practice feed with six distinct algorithm worlds. Answer a question and read its explanation. Scroll past a finished challenge on desktop or mobile to load the next post in place, or use the Next challenge button. Lessons, invitations, and summaries have their own continue controls. Recent answered posts remain in the feed; the exact active card and its draft survive reloads. Each zone has its own visual language across practice, Journey previews, and answered history: neubrutalist Product, neumorphic Data, airy Cloud, conversational AI, a dark Quant trading desk, and a phosphor-green Terminal. Product, Data, Cloud and AI follow the light/dark preference; Quant and Terminal keep their dark environments. Practice keeps the daily goal, streak, mastery, and recruiter interest together above the question. Journey holds the illustrated zones and career progress. Notebook highlights reviews when they are due.

## Run

```sh
npm install
npm run dev
npm test
npm run build
npm run preview
```

Development runs at `http://127.0.0.1:3000`. The production preview normally uses port 4173. Deploy the contents of `dist/` at the origin root over HTTPS. Localhost also supports service workers. There is no environment variable, account, or API key requirement for practice.

## Native parity

The native reference implementation is maintained in the companion [GALE for iOS repository](https://github.com/vp-27/gale-ios), particularly `GALES/Progression.swift`, `GALES/InterviewLoop.swift`, and `GALES/GameEngine.swift`.

To regenerate the synced question banks, lesson bank, company bank, and provenance hashes, clone the native repository as a sibling folder (`../GALES`) before running the sync command. The script reads the native source; it does not modify the iOS project.

| System            | Web behavior                                                                                                                                                                                                                      |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Zones             | Six zones; advance with six correct in the last eight, step back with at most one correct in the last five. No lives or fixed-length runs.                                                                                        |
| Content           | 179 native zone questions, 51 curated company questions across 16 companies, and all 11 native interactive lessons. Opening questions and multipart follow-ups are both answerable; a multipart question scores once.             |
| Sessions          | Ten scored questions; finish an in-progress interview before showing the summary. Lessons, invitations, results, and summaries do not count. The finishing answer saves streak credit immediately, before scrolling.              |
| Streaks           | Local calendar days, once per completed day, with date arithmetic independent of daylight-saving changes.                                                                                                                         |
| Reviews           | A miss returns after five more answers; correct reviews move to tomorrow, then three days later, then graduate. Missed reviews restart the schedule. Question snapshots survive reloads.                                          |
| Adaptive learning | Gentle opening sequence, unseen questions first, weak-pattern targeting, concept-specific lessons after repeated mistakes, and reinforcement practice after lessons. Answer choices shuffle while semantic ordering is preserved. |
| Recruiters        | Zone-specific interest gains/losses; possible invitations above 50%, guaranteed at 100%, three-card cooldown, and higher-tier targeting after declining.                                                                          |
| Interviews        | One to three unique company rounds. All rounds must pass in short loops; two of three pass a three-round loop. Failure ends early when passing is impossible. Zones and interest stay fixed mid-interview.                        |
| Career            | Title and illustrative compensation come from the best interview offer, independently of hidden ELO.                                                                                                                              |
| Skill estimate    | Native logistic ELO updates and inactivity decay; rust clears after two correct answers.                                                                                                                                          |
| Written answers   | Exact known answers can grade locally. Offline/inconclusive evaluation requires an explicit self-grade; merely naming a pattern earns no automatic credit.                                                                        |
| Appeals           | AI-audited corrections roll back and reapply statistics, reviews, mastery, interest, session summaries, and interview decisions together.                                                                                         |
| Beginner support  | Big-O primer, contextual term definitions from question text only, and an accessible field guide.                                                                                                                                 |

The old daily speedrun, lives, corrupted-zone mutators, and AI-only chat zone are retired from the active flow in favor of the current native progression model. Legacy JavaScript modules remain in the repository for reference but are not imported by the app entry point. Existing web statistics and preferences migrate; old runs restart at Product because their checkpoint/lives model has different semantics.

## Keeping content aligned

```sh
# Clone the native source next to this repository first:
git clone https://github.com/vp-27/gale-ios.git ../GALES
npm run sync:swift

# Or pass another native source folder:
npm run sync:swift -- /path/to/GALES/GALES
```

On macOS with Xcode Command Line Tools, the sync script copies the native JSON banks and compiles a temporary Foundation-only exporter for the Swift-authored lessons and company questions. It does not edit the Swift app. Generated JSON and source hashes live in `src/data/swift/`, including `provenance.json`. Content changes can be reviewed as ordinary diffs. The same command executes native rule fixtures from `Progression.swift`, `InterviewLoop.swift`, and the exact ELO/interest methods extracted from `GameEngine.swift`. Tests compare those native outputs against JavaScript across every eight-card mastery history, interview decision, all interest thresholds, company/level compensation, review due boundaries, and 360 ELO scenarios. The committed fixtures are tested without the native checkout; an additional source-hash drift check runs when the native repository is present at `../GALES/GALES`. Runtime users do not need Swift installed.

The rule implementations are intentionally separate JavaScript in `src/services/progression.js`, with stateful selection in `src/services/engine.js`; changing native progression rules still requires updating the web rules and their tests. Content sync does not translate arbitrary Swift logic.

## Persistence and backend boundaries

Both versions are local-first clients. This change brings game-engine and persistence robustness into the PWA; it does not add a hosted backend, login, cloud synchronization, or shared native/web saves.

- `gale_state` schema v3 is one atomic localStorage record per transition. The previous valid record is retained as a recovery backup.
- Loading supports older `gale_state` and `algopulse_state` records. Statistics are preserved, and missing fields receive defaults.
- Saved questions include shuffled choices, partial written answers, multipart progress, the final grade, review snapshots, and pending interview/summary cards.
- Answer tokens reject stale-card submissions. Newer same-origin tab snapshots are rebased before mutation; storage events refresh the visible feed. LocalStorage is not a transactional multi-user database, so truly simultaneous writes from multiple tabs are still best avoided.
- Imports are validated before replacement. Save codes use UTF-8, so Unicode answers round-trip. API keys are excluded from exports and an import keeps the key already on this device.
- Storage failures are surfaced in the desktop status and settings; in-memory practice continues. Export a backup before clearing browser data or changing origins.
- This build must be served at `/`. Hosting at a subpath requires adjusting asset URLs, manifest scope, and worker paths.

## Optional AI

Add a personal Gemini key in Settings. When AI grading, lessons, or question generation is used, the relevant prompt and submitted answer are sent directly from the browser to Google's Gemini API using the `x-goog-api-key` header; no GALE application server receives the key or request. The key is stored in this browser's local storage, which is not equivalent to native Keychain storage. Use a restricted key only on trusted devices, and apply appropriate key restrictions in Google AI Studio.

The client uses the stable `gemini-flash-latest` alias with two explicit fallbacks, an overall deadline, per-request cancellation, and strict JSON/boolean checks. Quota errors, blocked output, malformed output, and network failures fall back to curated questions or self-grading. Generated questions are validated before entering the feed; generation preloads only near bank exhaustion and is rate-bounded locally. No code is executed to grade answers.

Protocol references: [Gemini REST API](https://ai.google.dev/api), [Gemini 2.5 Flash](https://ai.google.dev/gemini-api/docs/models/gemini-2.5-flash).

Live generation and grading require a valid user-supplied key; automated tests cover mocked failure/success paths without sending credentials or incurring API costs.

## Offline PWA

The Vite build emits `dist/sw.js` with a content-versioned cache of the app, lazy AI module, manifest, icons, and company logos. After a successful first online install, the core feed can reload without network access. The app bundles its fonts for offline use. The worker does not intercept Google API traffic or cache API keys or saves.

Updates wait for the player to choose **Update**. Activation only removes older GALE caches. The manifest and real PNG icons support installation; the web page supports safe-area insets and pinch zoom.

## Verification

`npm test` checks bank validity, answer shuffling, progression boundaries, interviews, appeals, streak and review timing, old-save migration, Unicode exports, backup recovery, stale submissions, malformed input, quota failures, and long deterministic play sessions. After `npm run build`, the same command also verifies the emitted worker's shell caching, offline navigation fallback, API exclusion, and cache upgrade policy.

The feed keeps at most five live posts, with older layout represented by a lightweight spacer. Full scroll history is a transient interface feature; durable progress and the active card are the saved source of truth.


## Third-party assets

Company names and logos identify organizations in fictional interview-practice scenarios. GALE is independent and is not affiliated with or endorsed by those organizations. These marks are owned by their respective holders and are not covered by the repository's MIT license. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for details on company marks, bundled fonts, and other third-party materials.
