# Mento

A study and test-prep app for Ontario high-school students. Mento helps you see what to study next, why, and whether you're actually improving.

## Running it

Mento runs from one static file, `index.html`. Nothing needs building to run it; `npm run build` is only for editing the built-in questions (below).

- **Locally:** open `index.html` in a browser, or serve the folder (`python3 -m http.server`).
- **Hosting:** any static host works (GitHub Pages, Netlify, Cloudflare Pages). Upload `index.html`, `sw.js`, `server-sampler.js`, `manifest.webmanifest`, the icons, `fonts/` and `vendor/`. After the first visit the app works offline, and it makes no requests to other companies' servers.
- **As a Claude artifact:** `index.html` still works as a single-file artifact, where Claude supplies the AI generation.

### AI generation

Quizzes, notes and marking for catalogue lessons are written by an AI model.

| Where it runs | Where the AI comes from |
|---|---|
| Inside Claude (artifact) | `claude.use("sample")`. Nothing to configure. |
| Your own site | Set `window.MENTO_API` near the top of `index.html` to an endpoint that implements the protocol in `server-sampler.js`. |

The endpoint isn't in this repo yet. It must keep the API key on the server, cap request size and rate-limit. See `docs/AUDIT.md` §7–10.

**Without AI, Mento still works for 92 Grade 9–10 math and science lessons** through its built-in question bank (`src/bank-*.js`). Calculation questions are generated from formulas with fresh numbers every quiz, so their answers are computed rather than written. Lessons without built-in content say they need AI instead of showing buttons that fail.

### Feedback

The You tab has a feedback box. Set `window.MENTO_FEEDBACK_EMAIL` near the top of `index.html` to the address that should receive it; that address will be public in the page source. When it's empty, students can only copy their feedback. Nothing is sent automatically. The message includes basic counts (grade, number of tests and answers) only if the student leaves that switch on.

### Editing the built-in questions

Edit `src/bank-math.js` or `src/bank-science.js`, then run `npm run build` to copy them into `index.html`, then `npm test`. The tests check every lesson against 40 random seeds and fail if `index.html` is out of date.

## Tests

GitHub Actions runs everything below on every pull request and on pushes to `main` (`.github/workflows/test.yml`). It also fails if `index.html` is out of date with `src/` or `docs/PRIVACY.md`.

```
npm test            # everything
npm run test:unit   # the study engine (Node only, no dependencies)
npm run test:e2e    # browser tests with Playwright/Chromium: flows, AI path, offline, accessibility
```

The first time, run `npm install` to get Playwright and axe-core.

- `tests/unit/engine.test.mjs` tests how understanding, readiness and recommendations are calculated, plus answer checking.
- `tests/e2e/smoke.mjs` walks through onboarding, the tabs, a built-in quiz, adding a test, readiness, recommendations, backup and restore, migration, and reloading.
- `tests/unit/bank.test.mjs` checks every built-in lesson: enough questions, answers parse and agree with their worked calculations, options are distinct, chemical equations balance.
- `tests/e2e/offline.mjs` serves the app over HTTP, installs the service worker, then reloads with no network.
- `tests/e2e/a11y.mjs` runs axe-core's WCAG 2.1 A/AA rules on every main screen in light and dark mode.
- `tests/unit/curriculum.test.mjs` checks course codes and unit strand labels against the Ministry's strand titles.
- `tests/e2e/generated.mjs` replaces the AI with canned output to test every question type, hints, reporting, rejection of bad calculations, and practice-test mode.

## Docs

- `docs/AUDIT.md`: the audit of the app as it was, with the phased plan.
- `docs/ARCHITECTURE.md`: how the code and data are organized, and exactly how estimates are calculated.
- `docs/CHANGELOG.md`: what changed in each phase.
- `docs/CURRICULUM.md`: what has been verified against the Ministry's curriculum site, and what hasn't.
- `docs/PRIVACY.md`: the privacy notice. The in-app copy is generated from it; run `npm run build` after editing.

## Data and privacy

See `docs/PRIVACY.md`, which is also shown in the app. All data stays in the student's browser (`localStorage`). There are no accounts or analytics, and fonts and scripts are self-hosted. AI prompts include grade, course, the lesson, and any interests or struggles the student chose to enter, but never a name or email. Students can download and restore a backup from the You tab.

Mento isn't affiliated with the Ontario Ministry of Education. Course codes and strands for all 30 Ontario courses have been checked against Ministry sources (see `docs/CURRICULUM.md`).
