# Changelog

## 2026-11-30 (night): the remaining free items

- **Practice tests:** settings for the number of questions, time limit (or none) and lessons. Tests are built from built-in and generated questions, so they work without AI, and weaker lessons get more questions. Results are broken down by lesson.
- **Mixed practice:** the same question mix, with feedback after each answer.
- **Confidence ratings:** after each answer, students can tap Guessed, Unsure or Sure. A correct guess counts half, and confident wrong answers flag a likely misconception. This can be turned off.
- **Study time:** time per answer is recorded (capped at 3 minutes) and shown on the Progress page.
- **Matching and multi-step questions,** with partial credit:
  - Built-in generators cover lines and slopes, parabolas and vertices, organelles, element families, reaction types and EM uses (matching), plus Pythagorean, compound interest, tickets, ladders, Ohm's law and power, energy cost and lenses (multi-step).
  - AI can write both types, and each multi-step part is checked.
- **Explanation options after answering:** More simply, Step by step, Another example, In more detail. These use AI and are labelled as AI-written.
- **Word (.docx) import,** read in the browser with no library.
- **Study materials per test:** chosen notes add questions to practice, and AI practice tests are written from them first. Every question shows its source: your notes, course knowledge, AI-written, or built-in.
- **Optional XP, levels and achievements:**
  - Only real learning earns XP: correct, no hint, not a guess, not rushed, and capped per day.
  - Achievements mark meaningful milestones.
  - Rewards can be turned off.
- **Accessibility:** the axe-core WCAG 2.1 A/AA audit is now clean in light and dark mode (two issues fixed) and runs in CI.
- **No third-party requests:** fonts and the PDF reader are self-hosted with their licenses. A test checks this.
- **Privacy notice** in the app and in `docs/PRIVACY.md`, kept in sync by the build.
- **Whole-unit study:**
  - **Fixed:** with AI on, practice tests and mixed practice skipped every lesson the student hadn't opened yet, so a "unit" practice could cover only one lesson. Now the missing lessons get questions written first, three lessons per request with progress shown. Each lesson's set is saved, so its own quiz is ready too.
  - "Notes for all N lessons" on a test gives review notes covering every lesson: one section per lesson, must-know facts, key terms, worked examples and a check question per lesson. They use the chosen study materials first, and can be downloaded as a PDF. Without AI, the built-in key ideas are combined instead.
  - "Study this whole unit for a test" in the Lessons tab starts a test with all of the unit's lessons selected.
- **Download notes as a PDF** (lesson notes and scanned notes):
  - The PDF is built in the browser with jsPDF (self-hosted, MIT), so it works on the website, offline, and inside Claude, where printing is blocked.
  - It includes every section of the notes, plus your own notes.
  - Maths and science symbols are written in plain form (x^2, H2O, ->).
  - A test reads the PDF back to confirm the text is in it.


## 2026-11-30 (evening): curriculum check against the Ministry site

Full record in `docs/CURRICULUM.md`.

- **Strand-level check of all 30 Ontario courses**, using the Ministry's content API and curriculum PDFs:
  - Labels were corrected throughout.
  - Added missing units or lessons for MTH1W (modelling), SNC2D (skills), CHC2D (inquiry), CHW3M (decline and legacy) and MDM4U (culminating investigation).
  - The new 2026 CHC2D keeps the same four time-period strands, and the notice was updated to say so.
  - Every unit label is now tested against the official strand titles.
- **All 30 Ontario course codes** in the catalogue were confirmed on the Ministry's Curriculum and Resources site. A test now prevents unverified codes.
- **Fixed CGC1W (Grade 9 Geography):** the app used a strand from the old course. It now uses "Physical Geography and Physical Processes in Canada".
- **SNC1W (Grade 9 Science):** official strand names, plus the missing Strand A (STEM Skills, Careers, and Connections) as a new unit.
- **ENL1W (Grade 9 English):** official strand names, plus the missing Strand B (Foundations of Language) as a new unit.
- **CHV2O and GLC2O (Grade 10 Civics and Careers):** added lessons for topics in the Ministry's course summaries that were missing.
- **CHC2D (Grade 10 History)** was revised for 2026–27. Mento's lessons follow the old course, and the Lessons tab now tells students so.


## 2026-11-30 (later): free, no-setup improvements

- **Built-in practice for 92 Grade 9–10 lessons, no AI needed:** 24 Math 9, 22 Math 10, 25 Science 9 and 21 Science 10.
  - Calculation questions (equations, slope, percents, trig, quadratics, Ohm's law, circuits, density, optics and more) are generated from formulas. Every quiz has fresh numbers, and every answer is computed by the app.
  - Concept lessons use fixed banks of well-established facts.
  - Each lesson has key-ideas notes, and works with plans, recommendations, mistake review and review reminders.
  - Every lesson is checked against 40 random seeds. Every chemical equation is checked to be balanced.
- **Progress page:** this week compared with last week, lessons that are improving or need attention, accuracy by subject with month-over-month change, strongest lessons, and written answers.
- **"Due for review"** now comes from the understanding model (fading lessons, or weak lessons left alone for 2+ days) instead of a fixed timer.
- **Calendar export:** "Add study days to my calendar" downloads an .ics file with each planned study day (with a 4 pm reminder) and the test date. This gives reminders with no server or notification system.
- **Offline:** a service worker lets the installed app open and run built-in practice without a connection. Tested.
- **Fixed:** answer comparison ignored the minus sign, so "−4" matched "4".
- **Not done:** checking the curriculum against Ministry documents. This environment's network blocks the Ontario curriculum website, so it still needs a manual check (see AUDIT.md).


## 2026-11-30: Phases 1 and 2 (first pass)

### Phase 1: Foundation
- **Fixed:** after "Reset account", the Today and Scan tabs crashed until the page was reloaded, because reset rebuilt state from an incomplete snapshot.
- **Fixed:** a full browser storage quota silently discarded every later change. Saving now frees space it can rebuild and retries, and if it still fails it shows a warning banner.
- **Fixed:** a save that couldn't be read was overwritten. It's now kept under `weakspot.v1.unreadable`.
- **Fixed:** the streak only counted drills and review retakes. It now counts any completed quiz.
- Added schema versioning and step-by-step migrations. Existing students keep their progress, and their last diagnosis seeds the new estimates.
- Added backup download and restore (You → Your data), with storage usage shown.
- Without AI, lessons now explain that AI isn't connected and list the built-in topics, instead of offering buttons that fail.
- Shorter onboarding: only grade and course level are required, the rest can be skipped, and the last screen leads with "Add my next test".

### Phase 2: Core differentiation
- **Understanding tracking per lesson** (MentoEngine). Uses difficulty, question type, hints, recency, forgetting, recurring mistakes and trends. Statuses are Not started, Too early to tell, Needs work, Developing, Solid, and Due for review. Progress survives regenerating questions.
- **Test detail screen:** a four-level preparation band (Needs preparation → Strong preparation) with specific reasons, each lesson's state, and a reminder that it's an estimate rather than a predicted mark.
- **"What to study next"** on Today: up to three suggestions, each explaining why, mixing activities and prioritising nearby tests.
- **Mistake review:** practises the skill you keep missing, using questions you haven't missed before, or writes new ones when AI is available.
- **New question types:** true/false, numeric (with units, fractions and rounding tolerance) and fill-in, marked by the app itself.
- **Calculation checks:** generated calculation questions include a worked expression that is evaluated safely, and any question whose working disagrees with its answer is dropped.
- **Better feedback:** each wrong multiple-choice option explains the misconception behind it; hints are available before answering (a hinted correct answer counts as half); "Explain it more simply" (AI) is available after a wrong answer.
- **Report a problem:** a reported question never appears again, and its answer stops counting.
- **Timed practice tests** behave like a real test: no hints and no right/wrong feedback until the end.
- Rewrote the generation prompt: mixed question types, realistic misconceptions as distractors, options of similar length, and an explicit correctness check.
- The planner now orders lessons by the new estimates.
- Tests: 23 unit tests for the engine and two browser test suites (37 checks).
