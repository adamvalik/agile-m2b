# Sprint 2 Review

**When:** Wednesday 2 December 2026, 12:30–13:00
**Who:** Adam, Laurel, Tom, Richard
**Live app:** [m2b-agile.vercel.app](https://m2b-agile.vercel.app/)
**Plan:** [sprint-2-plan.md](sprint-2-plan.md), **Definition of Done:** [definition-of-done.md](../definition-of-done.md)
**User tests:** [findings](../research/user-tests/findings.md), [test script](../research/user-tests/test-script.md)

This document covers which stories were completed, what we can demonstrate, whether the acceptance criteria were met, what feedback we received, and whether the Product Backlog changes. Feedback is recorded with our decision to accept, postpone or reject it.

## Sprint Goal

> By 2 December, a student can mark steps as done and come back to a timeline that shows what to do now and what is due when, tailored to their status, arrival date, length of stay and (if they want) age, and we have watched at least 3 students in Bolzano use it.

**Met?** Yes. All nine stories meet the Definition of Done, and three students in Bolzano used the live app on their own phones.

## User stories completed

A story counts only if it meets every point of the Definition of Done.

| Story | Points | Evidence | Accepted? |
| --- | --- | --- | --- |
| #13 Mark steps as done and keep my progress | 3 | Sketches (PR #105), done marks stored on the device (PR #102), mark and unmark, progress and next step (PR #106) | Yes |
| #11 See which steps are waiting on another step | 1 | Waiting steps become available once their steps are done (PR #103) | Yes |
| #12 See my first weeks as a timeline | 3 | Sketches (PR #105), phases, days left and overdue (PR #108), next step from home before arrival (PR #111), timeline screen (PR #113) | Yes |
| #76 See the transport pass and prices that fit my stay and age | 3 | Facts for stay and age (PR #99), intake questions (PR #100), passes as data (PR #107), highlighting by status, stay and age (PR #110), Fix30 in the guide (PR #112), price table (PR #114), U26 fix after the tests (PR #119) | Yes |
| #20 Clear my data from this device | 1 | Clear action with confirmation and a privacy note (PR #101) | Yes |
| #14 Test the app with students already in Bolzano | 3 | Test script (PRs #109, #115), notes per session (PRs #116 to #119), [findings](../research/user-tests/findings.md) (PR #120), guide fixes (PR #122), backlog and Product Vision update (PR #124) | Yes |
| #7 Tax code guide | 1 | Followed without help by T3 (EU) | Yes |
| #9 Transport pass guide | 1 | Followed without help by T2 (EU) | Yes |
| #10 Residence permit guide | 1 | Followed with one hint by T1 (non-EU), who found nothing wrong or missing; the hint (keep the envelope open) is fixed in PR #122 | Yes |
| **Total** | **17** | | **17 of 17** |

#8 (source and last-checked date of a guide, 0 points) was verified and closed on 26 November, as agreed at Sprint 2 Planning.

**Velocity:** 17 points in one week, after 19 points in Sprint 1's two weeks.

## Functionality we can demonstrate

The increment is live at [m2b-agile.vercel.app](https://m2b-agile.vercel.app/) and works at phone and desktop width.

- **Progress that stays (#13):** each step can be marked and unmarked as done, on its checklist row and on its guide. The top of the checklist shows how many steps are done (for example "2 of 5 done") and the next step. Done marks stay on the device after a reload, next to the answers.
- **Waiting steps (#11):** a step that waits for another step becomes available as soon as that step is marked done.
- **Timeline (#12):** the checklist is grouped into "Before you travel", "In your first week" and "Later or when you need it". Before arrival it counts down the days and puts the steps that can start from home first. Steps with a deadline show the date and the days left, or are marked overdue. After the arrival date the before-arrival advice is gone. Non-EU students see the latest date for the permit request and how it is counted.
- **Stay and age (#76):** the intake also asks whether the student stays one semester or a full year and, optionally, whether they are under 26. The transport pass guide shows the passes and prices as a table and marks the passes that fit the student with "Fits you". The facts are in `research/step-facts/stay-and-age.md`, reviewed by a second team member.
- **Clear my data (#20):** at the bottom of the checklist, with a confirmation, it removes the answers and the done marks from the device and returns to the first page. A short privacy note says what is stored.
- **User tests (#14):** three sessions with students in Bolzano on 1 December, a findings summary with no personal details, and the fixes and backlog changes that came from it.

## Acceptance criteria

All criteria are ticked in the issues and were confirmed during the demo.

| Story | Criteria | Notes |
| --- | --- | --- |
| #13 | 4 of 4 | |
| #11 | 4 of 4 | |
| #12 | 5 of 5 | |
| #76 | 6 of 6 | The "Fits you" mark was wrong for non-EU students under 26 until the fix on 2 December (PR #119), see feedback 1 |
| #20 | 3 of 3 | |
| #14 | 6 of 6 | 3 sessions, as planned; 1 non-EU participant |
| #7 | 5 of 5 | |
| #9 | 5 of 5 | |
| #10 | 6 of 6 | Followed with one hint, and T1's session was less strict than the script (see the [limits](../research/user-tests/findings.md#limits)) |

## User feedback

This sprint we watched three students in Bolzano use the live app on their own phones: T1 (non-EU, semester), T2 (EU, semester) and T3 (EU, full year), all arrived 10 to 12 weeks ago. Full results are in the [findings](../research/user-tests/findings.md).

- All three got their checklist in about a minute (goal: under 5 minutes) and named a sensible next step that matched the app.
- The tax code and transport pass guides were followed without help; the residence permit guide with one hint.
- Done marks stayed after a reload for everyone.
- Everyone rated the app 4 out of 5 for before arrival and would have opened it after acceptance or a few weeks before travel.
- No blockers; one serious problem, fixed the next morning.

| # | Feedback | Decision |
| --- | --- | --- |
| 1 | The price table marked the Fix30 (€39) as "Fits you" for a non-EU student under 26, who had got the U26 Pass (€21) with only a tax code (T1, serious) | **Accept:** fixed on 2 December (PR #119); a Service Desk confirmation is still open in `research/step-facts/transport-pass.md` |
| 2 | "Keep the envelope open" in the residence permit guide was missed on the first read (T1, minor) | **Accept:** fixed (PR #122), now its own line |
| 3 | "May wait for: Italian SIM card (not confirmed yet)" on the transport pass row was unclear (T3, minor) | **Accept:** fixed (PR #122); the note says plainly what is not confirmed, and the transport pass no longer waits for the residence permit |
| 4 | The U26 Pass could be named with its Fix365 and Fix30 variants, as in the price table (T2, minor) | **Accept:** fixed (PR #122) |
| 5 | No message after "Clear my data" that the data was removed (T1, T2, minor) | **Postpone:** new story #121 |
| 6 | The change from "Before you travel" to "In your first week" is easy to miss (T2, minor) | **Postpone:** #121 |
| 7 | The optional age question also has "Prefer not to say", which seems double (T2, minor) | **Postpone:** #121 |
| 8 | What T1 missed most: where things are at unibz and everyday basics, such as where to shop and how to get a bike | **Postpone:** new story #123, to be confirmed by at least 2 more students before we build it |
| 9 | The residence permit price (about €116) could not be confirmed by a student | **Reject** as a change to the guide: it stays as in the sources, recorded as an open question in `research/step-facts/residence-permit.md` |

## Product Backlog changes

The user tests support the direction from Sprint 1: the core flow works for students who have arrived, and all three would have opened the app before they travelled. Changes made from the findings (#96):

| Change | Issue |
| --- | --- |
| Closed the guide stories | #7, #9, #10 |
| New story: small UI fixes from the tests | #121 |
| New story: where things are at unibz and the everyday basics | #123 |
| Supported by the tests, no change in priority | #21 share the app with accepted students, #22 before-departure test |
| Added at Sprint 2 Planning, stays P2 | #98 full degree students |
| Updated | [product-vision.md](../product-vision.md) |

#121 and #123 have no estimate or priority yet; the team estimates them and picks the Sprint 3 stories at Sprint 3 Planning (3 December).

Summary in the [meeting log](meeting-log.md).
