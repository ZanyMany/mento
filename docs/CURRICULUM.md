# Curriculum verification

Mento isn't affiliated with the Ontario Ministry of Education. This file records what has been checked against the Ministry's site, and what hasn't.

**Source:** Curriculum and Resources, https://www.dcp.edu.gov.on.ca/en/curriculum, checked 2026-11-30.

The site's pages embed the course list, plus the Ministry's "Key changes" and parent-guide summaries for some courses. Strand-by-strand expectations load from a separate host (`api.dcp.edu.gov.on.ca`) that this environment doesn't allow, so they weren't checked.

## Verified

### Course codes and names

All 31 Ontario course codes in Mento's catalogue exist on the Ministry site with matching names: MTH1W, MPM2D, MCR3U, MHF4U, MCV4U, MDM4U, SNC1W, SNC2D, SBI3U, SBI4U, SCH3U, SCH4U, SPH3U, SPH4U, ENL1W, ENG2D, ENG3U, ENG4U, CHC2D, CHW3M, CHY4U, CGC1W, CHV2O, GLC2O, FSF1D, FSF2D, FSF3U, FSF4U, ICS3U, ICS4U.

`tests/unit/curriculum.test.mjs` fails if a code is added that isn't on this list.

### Strand names, and what changed in Mento

| Course | Strands (Ministry) | Change in Mento |
|---|---|---|
| SNC1W Science 9 (2022) | A: STEM Skills, Careers, and Connections · B: Biology · C: Chemistry · D: Physics · E: Earth and Space Science | Strand labels corrected. Added a "STEM skills" unit for Strand A, which was missing. Existing units match the topics in the Ministry's summary. |
| ENL1W English 9 (2023) | A: Literacy Connections and Applications · B: Foundations of Language · C: Comprehension · D: Composition | Strand labels corrected. Added a "Foundations of language" unit for Strand B, which was missing. |
| CGC1W Geography 9 (2024) | A: Geographic Inquiry and Skill Development · B: Physical Geography and Physical Processes in Canada · C: Managing Canada's Resources and Industries · D: Changing Populations · E: Liveable Communities | **Fixed:** the app used "Interactions in the natural environment", a strand from the old course. |
| CHV2O Civics 10 (2022) | A: Political Inquiry and Skill Development · B: Civic Awareness · C: Civic Engagement, Service and Action | Added lessons for topics in the Ministry's summary: budgets, foreign influence on democracy, commemoration, and volunteering. |
| GLC2O Career Studies 10 (2024) | A: Developing the Skills, Strategies, and Habits Needed to Succeed · B: Exploring and Preparing for the World of Work · C: Planning and Financial Management to Help Meet Postsecondary Goals | Added lessons for mental health and getting support, adapting to change, high-growth industries, and paying for postsecondary. |

Existing unit names were kept, because saved progress is keyed by unit and lesson. Only strand labels changed and lessons were added.

## Known gaps

- **CHC2D Canadian History (Grade 10)** was revised, effective in the **2026–27 school year**. Mento's lessons follow the previous course, and the app shows students a notice saying so. The new course's strands weren't readable from the allowed host.
- **Not verified at strand level:** MTH1W, MPM2D (the Ministry notes addenda from 2022–23), SNC2D, ENG2D, and all Grade 11–12 courses. Their unit and lesson lists were written for the app and may not match the Ministry's strand names or expectations.
- **Built-in questions** (`src/bank-*.js`) are checked automatically for internal correctness, not by a teacher against Ontario expectations.

## To finish verification

1. Allow `api.dcp.edu.gov.on.ca` in the mento environment's network settings (Network access → Allowed domains). Then a session can read each course's strands and overall expectations.
2. Or download each course's PDF from the Ministry site and add it to the repository for checking.
