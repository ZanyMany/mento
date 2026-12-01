# Mento: audit before implementation

Date: 2026-11-30. Scope: the whole repository at commit `c1852bd`.

## 1. Current architecture

Mento is a client-only progressive web app with no build step and no backend in this repository.

| Piece | What it is |
|---|---|
| `index.html` (245 KB, 2,737 lines) | The whole app: about 365 lines of CSS, 250 lines of markup, 2,090 lines of JavaScript, the Ontario and US course catalogues, and four built-in question banks. |
| `server-sampler.js` | A small adapter. When the app runs outside Claude, it sends generation requests to `window.MENTO_API`, which was meant to be a Supabase function. `MENTO_API` is empty and the function isn't in the repo, so on a plain web host **AI generation is off**. |
| `manifest.webmanifest` + icons | PWA install metadata. There is no service worker, so the app doesn't work offline. |

The app runs in two environments:

1. **As a Claude artifact.** `claude.use("sample")` supplies the AI. Generation works here, billed to the viewer's Claude account.
2. **As a static site** (likely GitHub Pages). There's no AI unless `MENTO_API` points to a server. Only the four built-in topics can be practised.

All user data lives in one `localStorage` key (`weakspot.v1`) on one device. There are no accounts, no sync and no server.

The code is a single global script. Later features were added by overwriting earlier functions (`const _renderNotes = renderNotes; renderNotes = function…`). Business logic, rendering and AI prompts are mixed together.

## 2. Inventory of existing features

| Area | Feature |
|---|---|
| Onboarding | A 10-step study profile: region, grade, course level, learning styles, habit, focus span, struggle, goal, explanation style and interests. It can be skipped and redone. |
| Catalogue | Ontario courses for Grades 9–12 across 11 subjects, with course codes, units, "strands" and lessons. There's also a US catalogue. You can mark lessons done and switch between "Essentials" and "All lessons". |
| Lesson hub | Each lesson has study notes, a diagnosis quiz and a written answer. |
| Quiz engine | Multiple choice only. An adaptive diagnosis picks difficulty 1–3 across 2–4 skills, then shows per-skill Solid/Shaky/Missing results. It writes a recovery plan of a lesson plus a 5-question drill each day. |
| Quiz generation (AI) | You can set focus areas, difficulty and length, and add a note. Output is validated loosely (structure, at least 8 questions, at least 2 distractors). |
| Study notes (AI) | Notes follow your learning style: levelled points, terms, sanitized SVG diagrams, tables, worked examples and memory tricks. You can ask for simpler or more detailed versions and say what's wrong or missing. |
| Scan (AI) | Photos, PDFs (pdf.js from a CDN, with text and page images) and pasted text become notes plus a quiz. You can ask questions about your notes and add more material. |
| "My answers" (AI) | Solves worksheet questions from scans, streamed, with answers that can be hidden. |
| Tests and plans | Add a test with a date, course and lessons. A multi-test day planner fits work to your minutes per day, turns your strongest lessons into quick checks when time is short, and adds a practice test the day before. The plan is rebuilt every day, so missed work rolls forward. |
| Practice test (AI) | A mixed, timed test (1 minute per question, up to 15) generated for each test. |
| Written answer (AI) | Generates a question, marks your answer with an Ontario achievement-chart level, lists what you did well and what's missing, and shows a model answer. |
| Spaced review | Each topic is scheduled at 1, 3, 7 and 14 days based on quiz score. |
| Flashcards | Built from notes (terms and things to remember). |
| Other | Day streak, counts of quizzes and answers, light/dark theme, read-aloud, sound effects, and a confirmed reset. |

## 3. What works

I ran the app in headless Chromium (`tests/e2e/smoke.mjs`) with no AI. These worked with no page errors:

- Onboarding, all four tabs, the catalogue, and lesson check-off.
- A full diagnosis quiz on the built-in Math topic, its results and its recovery plan.
- Adding a test and seeing today's plan.
- Data surviving a reload.

The visual design is already clean and consistent (Archivo, a concrete-grey palette, hard rules and square cards) and works at phone width. The day planner is the strongest piece of logic in the app.

## 4. What's incomplete or unreliable

| Problem | Severity |
|---|---|
| **Without AI the core loop dead-ends.** Every catalogue lesson except four needs generation. On the static site, a test plan tells students to "Start" notes or quizzes that then show "isn't available in this view". | Critical (standalone) |
| **Readiness is just the last quiz.** `finishDiag` overwrites `S.plans[id].scores` each time, so readiness for a topic is the score of the most recent quiz. One lucky quiz reads as mastery, and history is lost. | High |
| **Regenerating a quiz deletes the topic's progress.** `writeQuiz` deletes the plan for the old question set. | High |
| **`save()` swallows errors.** Once `localStorage` hits its quota (about 5 MB; scanned notes, thumbnails and generated sets add up), every later change is silently lost. | High |
| **No backup or export.** All progress lives in one browser. Clearing site data, switching phones or private browsing loses everything. | High |
| Multiple choice is the only question type. Nothing is checked deterministically: a wrong AI answer key is trusted as-is. | High |
| No way to report a wrong question. | Medium |
| No hints. "Why" is always revealed after answering. | Medium |
| Test readiness isn't shown. Tests show days remaining but not how prepared you are. | Medium |
| The streak only counts drills and review retakes, not first quizzes. | Low |
| "Answered" counts every tap, including rapid guessing. | Low |
| The practice-test timer applies to whatever quiz runs after it if `Q.timer` isn't cleared (guarded by `$("quiz").hidden`, so mostly fine). | Low |
| Mistakes are only reviewable on the results screen. Nothing revisits them later. | Medium |

## 5. Technical weaknesses

- **Single 245 KB file of global code with monkey-patched overrides.** It's hard to change safely, and there were no tests.
- **No schema version or migrations.** Data shape changes are patched ad hoc (`normQ`, the `migrate()` for styles).
- **AI prompts are inline strings spread across about 10 functions.** There's no shared validation layer.
- **pdf.js loads from a CDN at runtime.** Fine, but it's an external dependency and won't work offline.
- **Google Fonts** are loaded on every visit. That's a small privacy leak of IP and user agent to Google, and it doesn't work offline.
- No service worker, so the PWA install doesn't work offline.

## 6. Missing for a production application

- Accounts, sync and server-side storage.
- A working AI backend for the standalone site: an API proxy with a server-held key, rate limits and per-user quotas.
- A topic-level understanding model, explainable recommendations and test readiness. These are the core differentiators in the brief.
- More question types with deterministic checking, hints, question reporting and mistake review.
- Data export/import, account deletion (the local "Reset" exists) and a privacy policy.
- Analytics (none at all, which is fine for privacy, but there's no product insight).
- Subscriptions and usage limits. Correctly, nothing exists yet.
- **Curriculum verification.** Course codes look right for current courses (MTH1W, SNC1W, ENL1W, CGC1W, and so on). But unit, "strand" and lesson lists are approximations written for the app, not Ministry expectations, and strand names don't always match the official documents (for example, MTH1W "Algebra and coding"). Grade 10 and Civics/Careers courses have been revised recently. **Every course needs checking against the current documents on the Ontario Curriculum and Resources site before Mento claims curriculum alignment.**

## 7. Security and privacy concerns

| Concern | Notes |
|---|---|
| No server, so no server-side data exposure | Good for now. One student's data can't reach another, because it never leaves the device. |
| `server-sampler.js` sends prompts to an unauthenticated endpoint | Whatever backs `MENTO_API` must hold the Anthropic key server-side, limit request size, rate-limit, and eventually authenticate. Otherwise anyone can use it as a free LLM proxy. |
| Third-party requests | Google Fonts (every load) and cdnjs pdf.js (when a PDF is added). These send IP addresses to third parties. Self-host both before launching to minors. |
| HTML injection | Rendering uses `innerHTML` with `esc()` on user and AI text, and AI SVG goes through a strict allowlist sanitizer (`cleanSVG`). I found no unescaped interpolation of AI output in the paths I checked. Worth a dedicated pass when the code is split. |
| Minors | Before collecting accounts: PIPEDA plus Ontario guidance, a parental-consent policy for under-13s (if allowed at all), and a statement that student content isn't used for training. With the current architecture, AI prompts go to Anthropic via the viewer's Claude account (artifact) or your server. Disclose this. |
| Personal info in prompts | Prompts include grade, goals, interests and struggles, but no name or email. Keep it that way. |

## 8. Prioritized implementation plan

**Decisions I made without asking** (each is the simplest reliable option, and each can be reversed):

1. **Keep `index.html` as one self-contained file for now.** You appear to use it both as a Claude artifact, where `claude.use("sample")` provides AI, and as a static site. Splitting it into modules would break the artifact path. New logic goes into a separate `<script id="mento-engine">` block that has no DOM access and is unit-tested in Node. When a backend arrives (Phase 5), split into modules with a small build step.
2. **Keep data on the device until Phase 5.** Accounts and sync come after the core loop is proven. Until then, add a schema version, quota-safe saving and JSON backup/restore.
3. **Track understanding by lesson, not by question set**, so regenerating questions no longer wipes progress.

**Phases** (what I'm doing in this session is marked ▶):

| Phase | Work | Difficulty |
|---|---|---|
| ▶ 1. Foundation | Quota-safe saving with a visible warning; schema version and migrations; backup export/import; an honest no-AI mode (plans and lessons never dead-end; say what needs AI); fix the bugs in §4; smoke and unit tests. | Low–medium |
| ▶ 2. Core differentiation | An understanding engine (evidence per lesson and skill, difficulty-weighted, decays when not practised, flags recurring mistakes, says "too early to tell"); test readiness in four bands with reasons; an explainable "What to study next"; the planner ordered by the engine; more question types (true/false, numeric, fill-in) with deterministic numeric checking; hints; reporting a question; mistake review with new questions. | Medium–high |
| 3. Learning experience | Spaced repetition driven by the engine; better test simulation (configurable, no help until submitted); study guides from uploaded material with source labelling ("from your notes" / "curriculum" / "AI example"); choosing which materials a test uses. | Medium |
| 4. Polish | A progress page with trends ("chemical reactions: 55% → 78% over 4 sessions"); optional, gentle achievements; self-hosted fonts and pdf.js; a service worker for offline use; an accessibility pass; local reminders. | Medium |
| 5. Business readiness | A backend (recommended: Supabase Auth + Postgres with row-level security + an Edge Function for AI) storing a server-side copy of the same state shape; per-user AI quotas; Stripe Checkout + webhook for Plus; a privacy policy and terms; account deletion and export server-side; privacy-respecting analytics (self-hosted Plausible, or event counts in Postgres). | High |

## 9. Estimated difficulty

| Phase | Estimate for one developer (or with Claude Code) |
|---|---|
| 1 | 1–2 days |
| 2 | 1–2 weeks to do properly, including prompt tuning with real generated output |
| 3 | 1–2 weeks |
| 4 | 1 week |
| 5 | 2–4 weeks, plus a legal and privacy review before onboarding minors |

## 10. External services and ongoing costs

| Service | Purpose | Cost | When |
|---|---|---|---|
| Static hosting (GitHub Pages / Netlify / Cloudflare Pages) | Serve the app | $0 | Now |
| Anthropic API via your own proxy | Generation on the standalone site | Pay per token. With Haiku-class models for quick tasks and Sonnet-class for notes and marking, expect roughly C$0.01–0.05 per generated quiz or notes set. That's the main variable cost and why quotas matter. | When `MENTO_API` is set |
| Supabase (Auth + Postgres + Edge Functions) | Accounts, sync, AI proxy | Free tier at launch, then about US$25/month (Pro) | Phase 5 |
| Stripe | Plus subscriptions | 2.9% + C$0.30 per charge, no monthly fee | Phase 5 |
| pdf.js / fonts | Self-host to remove third-party calls | $0 | Phase 4 |

No new paid services are introduced in this session.

---

## Status after the first implementation session (2026-11-30)

Done (see `docs/CHANGELOG.md`): all Phase 1 items except the PWA service worker and self-hosting fonts and pdf.js (moved to Phase 4). Phase 2's understanding tracking, readiness, recommendations, question types, deterministic checks, hints, reporting and mistake review.

Not done yet, in recommended order:

1. **An AI endpoint for the standalone site.** Without one, the deployed site only works for the 4 built-in topics. This is the biggest blocker to real use outside Claude. It needs a decision from you about hosting and an API key.
2. **Curriculum verification** of the Grade 9–10 courses against current Ministry documents, and more built-in (non-AI) questions for Grade 9–10 Math and Science. These would make the app useful even without AI, and the questions can be checked by hand.
3. **Phase 3:** spaced review driven by the engine (the old 1/3/7/14 scheduler still runs alongside it), test simulation settings, source-labelled study guides, and choosing which materials a test uses.
4. **Phase 4:** a progress page with trends, a service worker, self-hosted assets, and an accessibility audit.
5. **Phase 5:** accounts, sync and billing.

### Update, later the same day

The free items from the list above are done: built-in Grade 9–10 math and science practice (92 lessons, no AI), a progress page, engine-driven review, calendar reminders and offline support.

Still open:

- **Curriculum verification is done at the strand level** for all 30 Ontario courses (see `docs/CURRICULUM.md`). Lesson-level checks against specific expectations, and a teacher's review of the built-in questions, are still open.
- The built-in content was written from standard Grade 9–10 material and checked automatically for internal correctness. It hasn't yet been checked by a teacher against Ontario expectations.

### Update: remaining free items done (2026-11-30, night)

These are now done (see `docs/CHANGELOG.md`):
- practice-test settings and mixed practice;
- confidence ratings and study time;
- matching and multi-step questions;
- explanation options and Word import;
- study materials per test, with source labels;
- optional rewards;
- an accessibility audit, now part of CI;
- self-hosted fonts and PDF reader;
- a privacy notice.

What's left needs money or a server: AI on the standalone site, accounts and sync, push notifications, analytics and subscriptions. A teacher's review of the built-in questions, and lesson-level curriculum checks, are also still open.
