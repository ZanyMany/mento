# Curriculum verification

Mento isn't affiliated with the Ontario Ministry of Education. This file records what has been checked against Ministry sources, and what hasn't.

**Checked:** 2026-11-30.

**Sources:**
- The Ministry's Curriculum and Resources site (`www.dcp.edu.gov.on.ca`) and its content API (`ws.api.dcp.edu.gov.on.ca`).
- For courses the site only offers as PDFs, the Ministry curriculum documents on `www.edu.gov.on.ca`: `math910curr.pdf` (2005), `math1112currb.pdf` (2007) and `2015cws11and12.pdf`.

The official strand titles are saved in `tests/fixtures/ministry-strands.json` (titles only).

## What the tests enforce

`tests/unit/curriculum.test.mjs` fails if:
- a course code isn't one confirmed on the Ministry site;
- a catalogue course has no Ministry strands on file;
- a unit's strand label doesn't name one of its course's Ministry strands.

## Results

All **30 Ontario courses** in the catalogue were checked: every course code, and every course's strand titles.

| Course | Ministry version | Result |
|---|---|---|
| MTH1W Math 9 | 2021 | Units match strands B–F. Labels corrected. Added "Mathematical modelling" (D2), which was missing. |
| MPM2D Math 10 | 2005 | Units match Quadratic Relations, Analytic Geometry (including linear systems and circles) and Trigonometry (including the sine and cosine laws). Labels corrected. |
| SNC1W Science 9 | 2022 | Labels corrected. Added the missing Strand A unit (STEM skills). |
| SNC2D Science 10 | 2008 | Units match strands B–E. Labels corrected. Added a Strand A unit (investigation skills and careers). |
| ENL1W English 9 | 2023 | Labels corrected. Added the missing Strand B unit (Foundations of Language). |
| ENG2D / ENG3U / ENG4U | 2007 | Labels corrected to Oral Communication, Reading and Literature Studies, Writing, and Media Studies. |
| **CHC2D History 10** | **2026, new this school year** | The new course keeps the same four time-period strands Mento uses, so the structure matches. Added the Strand A unit (historical inquiry and the historical thinking concepts). The notice in Lessons now says the units follow the new strands, but lesson topics may differ from a student's class. |
| CGC1W Geography 9 | 2024 | **Fixed** a strand label taken from the old course. |
| CHV2O Civics 10 | 2022 | Added lessons for topics in the Ministry summary. |
| GLC2O Careers 10 | 2024 | Added lessons for topics in the Ministry summary. |
| MCR3U, MHF4U, MCV4U | 2007 | Units match the strands. |
| MDM4U | 2007 | Units match. Added the culminating investigation (strand E), which was missing. |
| SBI3U/4U, SCH3U/4U, SPH3U/4U | 2008 | Content units match strands B–F exactly. Strand A (investigation skills) is taught throughout and has no separate unit here. |
| CHW3M History 11 | 2015 | The Ministry organizes this course by theme, not era. Labels corrected. Added a "Decline & legacy" unit for strands D and E, which were missing. |
| CHY4U History 12 | 2015 | Units match strands B–E. Labels corrected. |
| FSF1D–FSF4U Core French | 2014 | The strands are Listening, Speaking, Reading and Writing. Labels corrected; grammar is labelled as conventions taught within Speaking and Writing. |
| ICS3U, ICS4U | 2008 | Units match the strands. |

Existing unit names were kept, because saved progress is keyed by unit and lesson. Only strand labels changed and lessons or units were added.

## Not yet verified

- **Lesson level.** Checks were made against strands and overall expectations, not every specific expectation. Lesson lists may still include topics a course doesn't require, or miss minor ones.
- **The MPM2D addendum (2022–23).** The Ministry notes an addendum to MPM2D. It wasn't in the 2005 PDF and wasn't reviewed.
- **Built-in questions** (`src/bank-*.js`) are checked automatically for internal correctness. A teacher hasn't checked them against Ontario expectations.
