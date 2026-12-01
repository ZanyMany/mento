# Architecture

## Layout of `index.html`

| Block | Contents |
|---|---|
| `<style>` | The design system: tokens on `:root`, light/dark, square-ish cards, Archivo and IBM Plex Mono. Reuse the existing classes (`.card`, `.btn`, `.btn.soft`, `.btn.ghost`, `.pill`, `.label`, `.muted`, `.seg`, `.cb`) before adding new ones. |
| Markup | One `<section>` per tab (`v-today`, `v-lessons`, `v-scan`, `v-you`) and per full-screen flow (`quiz`, `results`, `hub`, `tdetail`, and others). `nav(tab)` and `flow(id)` switch between them. |
| `<script id="mento-bank">` | **MentoBank**: the built-in question bank, copied from `src/bank-*.js` by `npm run build`. Don't edit this copy in `index.html`; edit the source files. |
| `<script id="mento-engine">` | **MentoEngine**: the study model. Pure functions with no DOM and no global state. Unit-tested in Node. |
| Main `<script>` | Catalogues and built-in question banks, storage, UI rendering, AI prompts, and the planner. |

Why one file: it keeps the app working as a Claude artifact as well as a static site. When a backend is added (Phase 5), split it into modules with a small build that can still emit a single file.

## Saved data (`localStorage["weakspot.v1"]`)

`freshState()` defines every key. `SCHEMA` is the version number, and `migrateState()` upgrades older saves step by step. **When you change the saved shape, bump `SCHEMA` and add a step to `migrateState()`.**

| Key | Contents |
|---|---|
| `prof`, `ui`, `stats`, `streak` | Profile, UI state and counters. |
| `tests[]` | `{ id, name, sj, g, course, date, lessons: [{ key, u, unit }] }` |
| `gen[lessonKey]` | Generated question set for a catalogue lesson. |
| `mine[]` | Topics made from scanned material. |
| `notes[key]` | Generated study notes. |
| `mastery[key]` | **Evidence log** used by MentoEngine: `{ name, subject, ev: [event] }`. Keyed by curriculum lesson key, so regenerating questions keeps progress. Built-in topics map to their lesson through `OFFLINE_KEY`. |
| `practiceRuns[testId]` | `[{ n, got, at }]` for timed practice tests. |
| `flagged[fingerprint]` | Questions students reported. These are never asked again. |
| `plans[topicId]` | The per-topic recovery plan (lesson plus drill days) from the original app. |
| `planDone`, `planPrefs` | State for the multi-test day planner. |

`save()` handles a full browser storage quota. It first strips data that can be rebuilt (photo thumbnails, cached practice tests, old evidence beyond 40 events), and if saving still fails it shows a banner. A save that can't be parsed is copied to `weakspot.v1.unreadable` instead of being overwritten.

## Question format

```
{ k: skillId, d: 1|2|3, q, a, ty: "mc"|"tf"|"num"|"fill"|"match"|"multi",
  w: [wrong options], traps: [misconception per wrong option],
  hint, why, unit, tol, alt: [accepted text answers], check: "arithmetic expression",
  pairs: [[left, right], ...],                      // match: 3-6 pairs
  parts: [{ q, a, unit, tol, check }, ...],         // multi: 2-4 numeric parts
  src: "notes"|"course",                            // AI questions written from the student's material
  lk, ln, sk, og }                                  // set on copies used in mixed practice (lesson key/name, skill, origin)
```

- `toTopic()` parses AI output into this format.
- Each question goes through `MentoEngine.validateQuestion`. A calculation question includes `check`, an expression evaluated by a safe parser (`evalExpr`, which never calls `eval`). If the result disagrees with the stated answer, the question is dropped.
- Numeric and fill-in answers are marked by the app (`numericMatch`, `textMatch`), not by the AI.
- Matching and multi-step answers get partial credit (`gradeParts`): 2 of 3 right scores 0.67. Each multi-step part is validated like a numeric question.
- After answering, the student sees where the question came from (`qOrigin`): their notes, course knowledge that isn't in their notes, AI-written, or Mento's built-in questions.

## How the estimates work

These are estimates from practice in Mento. The interface always says so, and never presents them as marks.

### Evidence

Every answered question adds an event to a lesson:

```
{ at, sid, s: skill name, d, ok, ty, h: used hint, w: partial score (written, match, multi),
  c: confidence (0 guessed, 1 unsure, 2 sure), t: seconds spent (capped at 180), src, fp: question fingerprint }
```

- A correct answer marked as a guess (`c: 0`) counts half, like a hinted one.
- Wrong answers marked "sure" are counted as `confidentWrong`, which suggests a misconception. The engine explains this and recommends practice.

Events stop counting if the question is later reported.

### Understanding estimate (`topicState`)

1. **Weight each answer.**
   - Newer answers count more: each step back is worth 0.92× the one after it.
   - Harder questions count more: easy 0.8, medium 1, hard 1.25.
   - Answers that are harder to guess count more: true/false 0.55, multiple choice 0.85, fill-in 1.05, numeric 1.1, written 1.25.
2. **Score each answer.** A correct answer scores 1, or 0.5 if a hint was used. A written answer scores its marked percentage.
3. **Combine with a pessimistic prior:** `(Σw·credit + 1) / (Σw + 2.5)`. One right answer is never "known".
4. **Apply forgetting.** Each good session (at least 3 answers and 70% correct) on a *new day* doubles stability, from 2 days up to 60. Retention is `exp(−days since practice / stability)`. The current estimate is `mastery × (0.65 + 0.35 × retention)`, so it fades but never drops to zero.
5. **Assign a status:**

   | Status | Rule |
   |---|---|
   | Too early to tell | Fewer than 5 answers |
   | Due for review | Mastery ≥ 0.7 but retention < 0.5 |
   | Needs work | Current estimate < 0.5 |
   | Developing | Current estimate < 0.72, or only one day of practice with fewer than 10 answers |
   | Solid | Otherwise |

6. **Flag recurring mistakes:** the same skill missed in at least 2 of its last 3 attempts.
7. **Track the trend:** accuracy across the last 2–4 sessions that had at least 3 answers.

### Test readiness (`readiness`)

The band is **gated**, not averaged. Finishing every task while answering poorly can't reach "Strong".

| Band | Requires |
|---|---|
| Needs preparation | Default |
| Developing understanding | At least 30% of lessons covered (5+ answers each), and covered lessons average at least 0.5 |
| Approaching readiness | At least 70% covered, overall performance ≥ 0.58 (uncovered lessons count as 0), and no covered lesson below 0.4 |
| Strong preparation | At least 90% covered, performance ≥ 0.75, weakest lesson ≥ 0.6, at most a quarter of lessons unpractised for 7+ days, hints on under 25% of answers, last practice test ≥ 65% (if taken), written work ≥ 60% (if any) |

Reasons are produced from the same numbers, such as untouched lessons, the weakest lesson, recurring mistakes, stale lessons, hint use, and practice-test and written results.

### Recommendations (`recommend`)

- **Candidates** are the lessons on upcoming tests plus any topic with evidence.
- **Action by status:**

  | Status | Action |
  |---|---|
  | Not started and on a test | Diagnose |
  | Recurring mistake | Mistake review |
  | Needs work or too early | Practice |
  | Due for review | Review |
  | Solid and on a test within 3 days | Refresher |

- **Priority** is a base weight × test urgency `1 + 3/(1 + days left)`, reduced by 55% if the lesson was already practised today.
- **Output** is at most one suggestion per lesson, and no more than two of the same kind of activity while others exist.

## Built-in question bank (`src/bank-*.js`)

- `MentoBank.build(lessonKey, seed)` returns `{ skills, qs }` for a catalogue lesson. Each skill has generator functions that return one question.
- Generators use random integers and compute the answer from the formula. They return `null` to skip awkward combinations, such as a duplicate option or a zero slope.
- Built-in lessons appear in the app as topics with `id: "b:" + lessonKey` and `builtin: true`. They're kept in memory and never saved, and the questions are rebuilt with a new seed at the start of every quiz.
- `lessonTopic(key)` prefers an AI-generated set (`S.gen[key]`), then the bank, then the old four built-in topics.
- To add a lesson, call `B.add(K(subject, grade, unit, lesson), { a: { name, tip, g: [ ...generators ] }, ... })`. The key must match the catalogue exactly (a test checks this). Then run `npm run build` and `npm test`.

## Practice tests and mixed practice

- `assembleMix(test, sim)` builds a question set from each chosen lesson's built-in or AI-generated questions, plus any study materials chosen for the test. Weaker lessons get more questions.
- `sim: true` is a practice test: no hints and no feedback until the end, with an optional time limit.
- Settings are saved per test in `test.pt`: `{ n, mins, lessons }`. Chosen materials are saved in `test.materials`: the ids of entries in `S.mine`.
- Sets are kept in memory (`MIXC`). Answers are credited to the lesson each question came from.
- If no questions are available and AI is on, the older AI practice test (`startPracticeTest`) is used. It's written from the chosen materials first, and labels each question "notes" or "course".

## Rewards (optional)

`MentoEngine.rewards(store, extra)` computes XP, level and achievements from the evidence log. Nothing is stored, so rewards can't be inflated.
- **XP comes only from** correct answers with no hint, not marked as a guess, and taking at least 3 seconds. At most 20 answers per lesson per day count.
- **A lesson reaching Solid** adds 50 XP.
- **Turning it off:** Personalize → XP and achievements.

## Build step (`npm run build`)

`tools/build.mjs` writes two generated parts of `index.html`:
- the question bank, from `src/bank-*.js`;
- the privacy notice (`const PRIVACY`), from `docs/PRIVACY.md`.

Edit the sources, run the build and commit. CI fails if `index.html` is out of date.

## Offline and reminders

- Notes PDFs are built by `notesPdf()` with jsPDF (`vendor/jspdf/`, MIT, loaded on first use). The PDF's built-in fonts only cover Western European characters, so `pdfText()` writes symbols in plain form (x², H₂O and → become x^2, H2O and ->).
- Fonts (`fonts/`, SIL Open Font License) and pdf.js (`vendor/pdfjs/`, Apache-2.0) are served from the site, so loading the app makes no third-party requests; a test checks this. pdf.js falls back to the CDN only when `vendor/` is missing, for example when `index.html` runs alone as a Claude artifact. In that case the fonts also fall back to system fonts.
- `sw.js` caches the app shell. The page is fetched network-first so updates arrive; other files are cache-first. POST requests (AI) are never cached. It's registered only over http(s).
- Reminders use calendar files (`icsFor(test)`), not push notifications, so no server is needed. Re-exporting keeps the same event IDs, so calendar apps update the events instead of duplicating them.
