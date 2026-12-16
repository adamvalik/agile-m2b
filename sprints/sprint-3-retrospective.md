# Sprint 3 Retrospective

**When:** Wednesday 16 December 2026, 13:00–13:30, right after the Sprint Review
**Who:** Adam, Laurel, Tom, Richard
**Aim:** answer the same five questions as in Sprints 1 and 2, check the improvements we agreed last time, and look back at all three sprints. Review the [Definition of Done](../definition-of-done.md).

## Timeline of Sprint 3

| Date | What happened |
| --- | --- |
| 4 Dec | Sprint Planning: 8 stories, 19 points, 19 tasks. Plan (#148) and outreach (#149) PRs opened |
| 5–6 Dec | Weekend. Place files (#150) and calendar logic (#151) opened, plan merged |
| 7 Dec | #149, #150 and #151 merged; booking page facts (#152) and places per step (#153) opened |
| 8 Dec | Public holiday. Emails sent. Map sketches (#155) and places per step (#153) merged, map (#156) opened |
| 9 Dec | Both channels replied. Evening session together: 11 PRs merged that day, including the map, the offices, the calendar buttons and the booking walkthrough |
| 10–13 Dec | No merges |
| 14 Dec | The iPhone dry run showed that the calendar file did not open in Safari. Late in the evening: fix (#168), test script (#159) and everyday places (#165, #167) merged |
| 15 Dec | **Three user test sessions**, a day later than planned; notes merged (#169 to #171) |
| 16 Dec | Findings merged (#172), new stories #174 to #178. Review and Retrospective |

## Did the Sprint 2 improvements work?

| Improvement from Sprint 2 | What happened |
| --- | --- |
| Unknown facts are shown as unknown in the app | Yes: place files must give all seven days, with unknown separate from closed (changed in the review of #150), and the U26 fix still holds. New lesson: "Unknown" on every day for the International Relations Office confused T3, so an unknown also needs a reason |
| Two short syncs a week | Done differently: instead of short syncs we had one long working session (9 December), where we finished, reviewed and merged a large part of the sprint together. In between we kept track of the work actively on WhatsApp |
| A Ready for acceptance column | Yes: all eight stories waited there for the Review |

## What went well during Sprint 3

- We delivered all 8 stories (19 points), and the app is now more than a checklist: a map, calendar deadlines and a booking walkthrough.
- The evening session on 9 December was our most productive day: we reviewed, fixed and merged together, and #157 and #160 went from requested changes to approval within the hour.
- Reviews caught real bugs: the map was blank in the production build (#156), and a missing day would have been shown as "closed" (#150).
- The dry run found the calendar problem on iPhone, and it was fixed the same day, before the tests.
- The experiment was cheap: both channels answered within a day, and even the no taught us something.

## What difficulties or impediments did we encounter

- **The calendar file was not checked on enough phones.** The task was closed after a check in Chrome on iPhone. Safari failed in the dry run, and Android failed in front of T3.
- **Four days without a merge, then a late finish.** The everyday places layer was approved on 10 December but waited for its places until 14 December. Development ended late that evening instead of in the morning, so the tests moved to 15 December.
- **The booking walkthrough was not fully tested.** Two of three sessions stopped early, and nobody without any Italian took part.
- **The sessions were uneven.** One team member ran each session instead of two, and T1's notes miss the times and the answers to the last question. All three students had already seen the app in Sprint 2.

## How effectively did our team collaborate

- Clear ownership again: places, test script and findings (Laurel), core logic, place format and booking facts (Richard), map, layer and sketches (Tom), calendar, map links, walkthrough screen and outreach (Adam).
- Working at the same time worked better than waiting for each other: much of the sprint was merged in one evening.
- Between meetings we communicated actively on WhatsApp to keep track of the work.

## Was our Sprint Planning realistic?

- The amount was right: 19 of 19 points, and we did not need the list of stories to drop.
- The order was right: the map and the calendar came first and were live on 9 December, as planned.
- We agreed to finish the sprint with the user tests and to turn the findings into new Product Backlog issues instead of fixing them right away. This way we can weigh how important each one is before a future sprint.

## What would we change in the next Sprint

| Problem | Improvement | How we would know it worked |
| --- | --- | --- |
| Features failed on phones we had not tried | Check phone features in Safari on iPhone and Chrome on Android before the task is closed | No device problem is found first by a student |
| Short syncs did not fit how we work, the long session did | Plan one working session a week like 9 December, and keep tracking the work on WhatsApp in between | No approved PR waits more than one working day |
| The same three students, all with some Italian | Recruit at least one new student, and one who speaks no Italian | The last criterion of #176 is checked |

## Looking back at the three sprints

- **Delivery:** 55 points planned, 55 done (19, 17, 19). Planning by velocity worked from the second sprint on.
- **What improved:** most reviews went from days to hours, stories became visible on the board, and from Sprint 2 students tested every increment.
- **What stayed hard:** work still came together in the last days before each deadline.
- **What we learned about the product:** students can follow the official steps with the app, but the most interest is now in everyday life in Bolzano, and reaching students before they arrive is still the open question.

### Definition of Done

No changes, since no sprint follows. If the project continues, point 7 should also ask for a check in Safari on iPhone and Chrome on Android.

Summary in the [meeting log](meeting-log.md).
