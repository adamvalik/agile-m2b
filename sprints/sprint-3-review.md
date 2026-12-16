# Sprint 3 Review

**When:** Wednesday 16 December 2026, 12:30–13:00
**Who:** Adam, Laurel, Tom, Richard
**Live app:** [m2b-agile.vercel.app](https://m2b-agile.vercel.app/)
**Plan:** [sprint-3-plan.md](sprint-3-plan.md), **Definition of Done:** [definition-of-done.md](../definition-of-done.md)
**User tests:** [findings](../research/user-tests/sprint-3/findings.md), [test script](../research/user-tests/sprint-3/test-script.md)
**Experiment:** [partner-outreach.md](../research/experiments/partner-outreach.md)

This document covers which stories were completed, what we can demonstrate, whether the acceptance criteria were met, what feedback we received, and whether the Product Backlog changes. Feedback is recorded with what we decided to do about it.

## Sprint Goal

> By 16 December, a student can see on a map where to go for their steps and for everyday basics, add a deadline to their own calendar, and get through the Italian tax code booking page. At least 3 students have tried the new features, and we have asked two channels about the app and recorded their answers.

**Met?** Yes. All eight stories are complete, three students tried the new features and both channels answered.

## User stories completed

| Story | Points | Evidence | Accepted? |
| --- | --- | --- | --- |
| #23 Find the places for my steps on a map | 5 | Sketches (PR #155), place files and content check (PR #150), places per step (PR #153), map and list (PR #156), 13 offices (PR #158), links from the checklist and guides (PR #161) | Yes |
| #127 Add a deadline to my calendar | 2 | Calendar file and Google Calendar link (PR #151), buttons (PR #157), fix for Safari on iPhone (PR #168) | Yes |
| #128 Ask two channels whether they would share the app | 2 | Test Card (PR #149), replies, grades and Learning Card (PR #154) | Yes |
| #21 Share the app with accepted students | 1 | [Message](../research/experiments/outreach-email.md) (PR #149) | Yes |
| #22 Test the new features with students | 2 | Test script (PR #159), notes per session (PRs #169 to #171), [findings](../research/user-tests/sprint-3/findings.md) (PR #172), new stories #174 to #178 | Yes |
| #123 See unibz places and everyday basics on the map | 3 | Layer and switch (PR #165), 8 places (PR #167) | Yes |
| #15 Get through the Italian-only tax code booking page | 3 | Booking page checked field by field (PR #152), walkthrough on the guide (PR #160) | Yes |
| #121 Small UI fixes from the user tests | 1 | Sketches (PR #162), fixes (PR #163) | Yes |
| **Total** | **19** | | **19 of 19** |

**Velocity:** 19 points, after 19 in Sprint 1 and 17 in Sprint 2: 55 points in three sprints.

## Functionality we can demonstrate

The increment is live at [m2b-agile.vercel.app](https://m2b-agile.vercel.app/) and works at phone and desktop width.

- **Map (#23):** shows the offices for the student's own steps in Bolzano, Bressanone and Brunico, with a filter by step. Each place has its address, opening hours, source, last-checked date and a link for directions, and the same places are available as a list. The checklist and the guides link to the map. The app never asks for the student's location.
- **Everyday places (#123):** a switch adds unibz buildings, supermarkets, a drugstore and bike shops, with their own pins so they don't look like official steps.
- **Calendar (#127):** a step with a deadline can be added to Google Calendar or saved as a calendar file with reminders. The file is made on the device.
- **Booking walkthrough (#15):** the tax code guide explains the Italian booking page one field at a time, in 19 cards.
- **Small fixes (#121):** a message after "Clear my data", a clear arrival day on the timeline, and a simpler optional age question.
- **Experiment (#128, #21):** the message we sent, both replies with their grades, and the Learning Card.

## Acceptance criteria

| Story | Criteria met | Notes |
| --- | --- | --- |
| #23 | 6 of 6 | |
| #127 | 5 of 5 | The calendar file works on iPhone but not with Google Calendar on Android, see feedback 2 |
| #128 | 4 of 4 | |
| #21 | 2 of 2 | |
| #22 | 5 of 5 | Accepted with two gaps: T1's notes have no answers on whether they would use the features, and only T2 followed the booking to the summary page. The last criterion is met by #174 to #178 |
| #123 | 3 of 3 | |
| #15 | 3 of 3 | Accepted with a limit: T2 needed one hint, and all three participants speak a little Italian. A check with a student who speaks none is a criterion of #176 |
| #121 | 4 of 4 | |

## User feedback

Three students in Bolzano used the live app on their own phones on 15 December: T1 (non-EU), T2 (EU) and T3 (EU), all from the Sprint 2 tests. Full results are in the [findings](../research/user-tests/sprint-3/findings.md).

- All three found the right post office and an Infopoint open on Sunday, and found the directions link.
- T2 and T3 saved the deadline with the right date, both with Google Calendar in the end.
- T2 reached the booking summary in under 8 minutes, with one hint. The other two sessions were stopped earlier by the team.
- T2 and T3 would have used the map and the everyday places in their first weeks, and the calendar for a step with a deadline.
- No blockers; 20 problems, most of them minor.

We agreed to finish the sprint with the tests, so we accepted all the findings into the Product Backlog, where we can weigh their importance for a future sprint.

| # | Feedback | Product Backlog |
| --- | --- | --- |
| 1 | The map opens on all three towns, the Bolzano pins overlap and a tapped pin's card is out of view; T2 and T3 opened the Questura before the post office | #174 (new) |
| 2 | On Android the calendar file only lands in Downloads, so T3 thought the deadline was saved (serious) | #175 (new) |
| 3 | Booking page: "Scegli l'ora" not found without a hint (T2, serious), a WhatsApp pop-up and Italian texts that no card explains | #176 (new) |
| 4 | The text under the everyday places switch names pharmacies, student housing and stations that are not on the map; two smaller problems seen by T1 | #177 (new) |
| 5 | Missing: a pharmacy and a doctor (T2), a laundromat (T3) | #178 (new), #24 for the doctor |

**From the experiment:** both channels answered on 9 December.

| # | Feedback | Decision |
| --- | --- | --- |
| 6 | The International Relations Office would not share the app (grade 2): it prefers to guide students itself, because requirements differ per student | **Accept:** we keep the official steps short, link to the sources, and point students to the office when their case differs |
| 7 | The exchange student association (ESU) likes the idea and offers help, but did not say directly that it would share the app (grade 3). It sees more value in practical tips about living in Bolzano than in official steps | **Accept** as direction: more weight on #178, #25 and #26 |

Our hypothesis holds only in a weak form: we still have no confirmed channel that reaches students before they arrive.

## Product Backlog changes

| Change | Issue | Priority |
| --- | --- | --- |
| New: get to the right office on the map without detours | #174 | P1 |
| New: save a deadline on Android | #175 | P1 |
| New: finish the tax code booking without getting stuck | #176 | P1 |
| New: small fixes from the Sprint 3 user tests | #177 | P2 |
| New: find a pharmacy and a laundromat on the map | #178 | P2 |
| Supported by the tests or the experiment | #24, #25, #26 | unchanged |

The new stories cover all 20 problems from the findings. They are not estimated yet.

Summary in the [meeting log](meeting-log.md).
