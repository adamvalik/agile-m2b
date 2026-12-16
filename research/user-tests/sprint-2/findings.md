# User tests, Sprint 2: findings

| | |
|---|---|
| Issue | #94 (part of #14) |
| Sessions | Wed 2 December 2026, in Bolzano, with the live app on the participant's own phone |
| Participants | 3 students already in Bolzano: T1 (non-EU, semester), T2 (EU, semester), T3 (EU, year), arrived 10 to 12 weeks ago |
| Method | [test-script.md](test-script.md); raw notes per participant in [T1.md](T1.md), [T2.md](T2.md) and [T3.md](T3.md) |
| Written by | Laurel |

No names, nationalities, exact dates or other identifying details are in this file or in the session notes.

## In short

- All three got their checklist in under 1.5 minutes (goal: under 5) and named a sensible next step that matched "Your next step" in the app.
- The tax code guide (#7) and the transport pass guide (#9) were followed without help: every question answered from the app on the first try.
- The residence permit guide (#10) was followed with one hint (keep the envelope open), and the non-EU participant found nothing wrong or missing. The price (about €116) could not be confirmed.
- Done marks stayed after a reload for everyone.
- One serious problem: the price table marked the wrong pass as "Fits you" for a non-EU student under 26. It was fixed the same day (#119).
- Everyone rated the app 4 out of 5 for before arrival and would have opened it after acceptance or a few weeks before travel.

## Results by goal

| Goal | Measure | T1 (non-EU) | T2 (EU) | T3 (EU) | Met? |
|---|---|---|---|---|---|
| A. Time to checklist | under 5 min | 1 min 10 s | 0 min 57 s | 1 min 12 s | yes |
| B. Next step | sensible, and matches the app | residence permit: yes, yes | tax code: yes, yes | tax code: yes, yes | yes |
| C. Guide without help | questions found without a hint | residence permit: 3 found, 1 hint, 1 not confirmed | transport pass: 4 of 4 | tax code: 4 of 4 | yes for #7 and #9, with one hint for #10 |
| D. Non-EU review | wrong, missing or different | nothing named; prices not confirmed | – | – | yes |
| E. Done mark after reload | kept | yes | yes | yes | yes |
| F. Before arrival | rating 1 to 5 | 4 | 4 | 4 | average 4.0 |

T1's scenario used an arrival date in the past instead of 10 days ahead, so their next step was the residence permit rather than the tax code. It was still the right step for that date.

### Guides: could they be followed without help?

This answers the last acceptance criterion of #7, #9 and #10.

| Story | Guide | Tested by | Result |
|---|---|---|---|
| #7 | Tax code | T3 (EU) | **Followed without help.** All 4 answers found on the first try, including "Needed for" at the top of the guide. |
| #9 | Transport pass | T2 (EU) | **Followed without help.** All 4 answers found; picked the U26 Fix30 (€21), which matches "Fits you". |
| #10 | Residence permit | T1 (non-EU) | **Followed with one hint.** Deadline, where to get and hand in the kit, and what to do with the receipt were found. "Keep the envelope open" was missed on the first read and found after a hint to read the step again. The cost was not confirmed (T1 did not remember what they paid). The non-EU review found nothing wrong ("looked ok"). |

For #10, T1 and the guide went through the guide together instead of question by question, and the notes were written after the session, so this result is weaker than the other two. The travel-with-the-receipt question from the script was not asked.

### Other parts of the app

| Part | What we saw |
|---|---|
| Timeline after arrival | All three found "Change" and understood the phases. T1 saw the residence permit with its due date and the days left; T2 and T3 correctly said nothing was due. T2 did not notice the change between phases at first: "it looked really similar". |
| Price table | T2 and T3 picked the pass marked "Fits you". For T1 (non-EU, under 26) it marked the Fix30 (€39) although they got the U26 Pass (€21 for 30 days) with only a tax code. The known Euregio Ticket Students issue (26 or older, one semester) was not tested: no participant was in that group. |
| Clear my data | All three found it at the bottom. T1 and T3 took the return to the start page as proof it worked; T2 was not sure. There is no message that the data was removed (known gap). |
| Privacy | T3 read the privacy line on the first page before starting. No one asked about data. |

### Before arrival (goal F)

| | T1 | T2 | T3 |
|---|---|---|---|
| Would it have helped? | yes: the order of the steps and the 8-day deadline were what they had to ask others about | yes: a simple single source of information | yes: everything in one place and in the right order |
| When they would open it | after acceptance, a few weeks before travel | a few weeks before travel | after acceptance, a few weeks before travel |
| Rating | 4 / 5 | 4 / 5 | 4 / 5 |
| What was missing | where things are at unibz, everyday basics (where to shop, how to get a bike) | nothing came to mind | only the SIM card note (see problems) |

## Problems found

Severity as in the test script: blocker (couldn't continue), serious (got through with difficulty or a hint), minor (noticed, no effect).

| # | Where | What happened | Seen by | Severity | Follow-up |
|---|---|---|---|---|---|
| 1 | Transport pass price table | "Fits you" followed citizenship instead of age for the U26 Pass, so a non-EU student under 26 was sent to a pass costing almost twice as much | T1 | serious | fixed in #119 (2 December) |
| 2 | Residence permit guide | "Keep the envelope open" missed on the first read | T1 | minor | fixed in #95 (PR #122): "Do not seal the envelope" is now its own line in the guide |
| 3 | Checklist, transport pass row | "May wait for: Italian SIM card (not confirmed yet)." was unclear: do I need an Italian SIM first, and what is not confirmed? | T3 | minor | fixed in #95 (PR #122): the note now reads "You might need your … first; we have not confirmed this." The transport pass no longer links to the residence permit, since T1 got the U26 Pass with only a tax code |
| 4 | Transport pass guide text | the U26 Pass could be named with its Fix365 and Fix30 variants, as in the price table | T2 | minor | fixed in #95 (PR #122) |
| 5 | Clear my data | no message that the data was removed | T1, T2 | minor | fixed in #147 (PR #163): the first page now says "Your data was removed." |
| 6 | Timeline | the change from "Before you travel" to "In your first week" is easy to miss | T2 | minor | fixed in #147 (PR #163): the arrival day is now a band between the steps from home and the first week |
| 7 | Intake form | the age question is optional and also has "Prefer not to say", which seems double | T2 | minor | fixed in #147 (PR #163): "Prefer not to say" is gone; skipping the optional question is the way not to answer |

No blockers.

## What this means for the backlog and the vision

For the team to decide in the Sprint 2 review (#14, last criterion):

- The MVP flow works for students who have arrived: quick to start, a clear next step, guides that can be followed, and progress that stays. The guides #7, #9 and #10 can be closed. Of the two residence permit points, the envelope was fixed in #95; the price could not be checked by a student and stays an open question.
- The pre-arrival value is only checked indirectly, but all three would have opened the app after acceptance or a few weeks before travel, and T1 named the order of the steps and the 8-day deadline as what they lacked. This supports building for that moment.
- What T1 missed most was not an official step: where things are at unibz and everyday basics. This fits the open vision (map, tips from earlier students) and could become a backlog item.
- Problems 5 to 7 are small and could be grouped into one polish story.

### What we changed (#96)

| Finding | Change |
|---|---|
| The guides #7, #9 and #10 can be followed | #7, #9 and #10 closed |
| Problems 2 to 4 (guide text) | fixed in #95 (PR #122) |
| Problems 5 to 7 (small UI issues) | grouped into one story, #121 |
| T1 missed where things are at unibz and everyday basics | new story #123, to be confirmed with more students before building; related to #23 (map) and #25 (tips) |
| All three would have opened the app after acceptance or a few weeks before travel | supports #21 (share the app with accepted students) and #22 (before-departure test); #22 can ask the same question with a before-departure scenario |
| The residence permit price (about €116) was not confirmed by a student | stays as in the sources; added as an open question in [step-facts/residence-permit.md](../../step-facts/residence-permit.md) |
| U26 Pass open to a non-EU student with only a tax code | step-facts updated in #95; a Service Desk confirmation is still open ([step-facts/transport-pass.md](../../step-facts/transport-pass.md), question 1) |
| Product Vision | evidence, assumptions and ideas updated in [product-vision.md](../../../product-vision.md) |

## Limits

- Three participants, one of them non-EU. This shows problems, not how common they are.
- Everyone had arrived 10 to 12 weeks earlier, so their answers about before arrival rely on memory.
- The participants already knew the steps, which makes the guide questions easier than for a new student.
- T1's session differed from the script (past arrival date, the guide gone through together, notes written afterwards).
- The residence permit price and travel with the receipt were not checked by a student; they still rest on the sources in [step-facts/residence-permit.md](../../step-facts/residence-permit.md).
