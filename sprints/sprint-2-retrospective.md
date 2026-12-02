# Sprint 2 Retrospective

**When:** Wednesday 2 December 2026, 13:00-13:30, right after the Sprint Review
**Who:** Adam, Laurel, Tom, Richard
**Aim:** answer the same five questions as in Sprint 1, check the improvements we agreed then, and agree on specific improvements for Sprint 3. Update the [Definition of Done](../definition-of-done.md).

## Timeline of Sprint 2

| Date | What happened |
| --- | --- |
| 25 Nov | Sprint Planning: 9 stories, 17 points, 20 tasks. #12 rewritten as a timeline, new story #76 |
| 26 Nov | First day: 7 PRs opened (#99 to #105), the clear data PR (#101) as a draft. #8 verified and closed |
| 27 Nov | Done marks (#102), waiting steps (#103), checkbox (#104), screens for the done state and the timeline (#105) and the intake questions (#100) merged. Mark done (#106) and passes as data (#107) opened |
| 28–29 Nov | Weekend, no merges |
| 30 Nov | **Development mainly done.** Facts for stay and age merged after two rounds of requested changes (#99). Mark done and progress (#106), passes (#107, #110), timeline phases (#108), test script (#109) and two fixes (#111, #112) merged; #13 and #11 closed. Timeline screen (#113) and price table (#114) opened in the evening |
| 1 Dec | Timeline screen (#113), price table (#114) and clear data (#101) merged in the morning; #12, #76 and #20 closed. Test script updated for the features now live (#115). Team sync. **Three user test sessions** |
| 2 Dec | Session notes merged in the morning (#117 to #119), U26 fix (#119), findings (#120), guide fixes (#122), backlog and Product Vision update (#124); #7, #9, #10 and #14 closed. Review and Retrospective |

## Did the Sprint 1 improvements work?

| Improvement from Sprint 1 | What happened |
| --- | --- |
| Draft PR on the first day of a task | Mostly yes: 7 PRs were opened on the first day. The timeline phases (#108), timeline screen (#113) and price table (#114) started only on 30 November |
| Enforce reviews, first review within one working day | Yes: every code, content and research PR was approved by someone else before merging, and most got a first review within a few hours. Waits came between approval and merge instead (#106 approved on Friday evening, merged on Monday) |
| Make stories stand out on the board | Yes: stories carry the `story` label and their tasks are sub-issues, so story progress was visible at the sync. But stories were closed as soon as their tasks were done (30 Nov to 2 Dec), before the Review, which breaks our story status rule |
| Finish stories before the end, thin slice first | Partly: development was mainly done on 30 November and the tests ran on 1 December, a day ahead of the plan. With the weekend in between, the stories were finished on Monday and Tuesday morning, so the last three merges landed on the morning of the tests |
| Pair on UI so Tom is not the only one on the critical path | Yes, by splitting rather than pairing: Adam built the mark done and timeline screens, Tom the sketches, checkbox and price table |
| Test with students at the end of Sprint 2 | Yes: three students, one non-EU |

## What went well during Sprint 2

- We delivered all 9 stories (17 points), the Sprint Goal works on the live app, and for the first time we watched students use it.
- The user tests gave clear results: checklist in about a minute, the right next step, guides that can be followed, progress that stays, and 4 out of 5 for before arrival.
- We acted on the findings the next morning: the serious U26 problem was fixed (#119), the guide text was fixed (#122), and the backlog and Product Vision were updated (#124) before the Review.
- Starting in parallel worked: everyone opened their first PR on day one, and the core logic (#102, #103) and the sketches (#105) were merged on day two.
- Reviews were real: changes were requested and fixed on #99, #101, #106 and #109, for example the contrast of the confirm button in #101.
- We were a day ahead of the plan: development was mainly done on 30 November and the tests ran on 1 December, which left 2 December for the findings, the fixes and the Review.

## What difficulties or impediments did we encounter

- **A wrong "Fits you" reached the students.** Our facts marked the U26 passes as unknown for non-EU students, and the code turned "unknown" into "does not fit". The table then sent a non-EU student under 26 to a pass that costs almost twice as much. Following "mark it as unknown" was not enough: the app has to show it as unknown too.
- **#76 was bigger than 3 points.** It took 8 PRs: the facts needed two rounds of changes (#99, four days), and the pass picking needed a follow-up (#110), a guide fix (#112) and the U26 fix after the tests (#119).
- **Development and testing overlapped.** The timeline screen, the price table and clear data were merged on the morning of the tests, so the price table (where the U26 problem was) had only a few hours on the live app before students used it.
- **One test session differed from the script.** We held the three planned sessions, but T1 used a past arrival date, went through the guide together instead of question by question, and was run and noted by one person, with the notes written afterwards. Only one participant was non-EU.

## How effectively did our team collaborate

- Everyone worked in parallel from the first day, and each person owned their part: facts and test script (Laurel), core logic and passes (Richard), sketches and price table (Tom), intake, progress, timeline and clear data screens (Adam).
- Reviews were fast: most PRs got a first review within a few hours, and changes were requested where they were needed.
- Two test sessions ran in pairs, as planned (Richard and Tom); one ran alone.
- One team sync, on 1 December, to check that everything was on track for the finalisation on 2 December; other coordination on WhatsApp and in the PRs.

## Was our Sprint Planning realistic?

- The amount was right: 17 of 17 points done in one week, after 19 in two weeks. A built base (scaffold, deploy, content format, checklist) made this possible.
- We started straight away on 26 November. With the weekend in between, most of the work was naturally finished on Monday 30 November and the morning of Tuesday 1 December.
- Closing #7, #9 and #10 through the user tests worked well: 3 points for checks we had to do anyway.
- #76 was underestimated: the facts and the rules for stay and age took longer than the table itself.

## What would we change in the next Sprint

| Problem | Possible improvement |
| --- | --- |
| An unknown fact became a wrong recommendation | Show unknown facts as unknown in the app ("not confirmed, ask at the Service Desk"), never as a "no"; add it to the Definition of Done |
| One sync per sprint | Two short syncs a week, where we check the board and the open PRs |
| Stories closed before the Review | Keep In review for tasks whose PRs are open, and add a new column, Ready for acceptance, for stories whose tasks are all done. They wait there until the Product Owner accepts them at the Sprint Review, and only then move to Done |
| Facts work underestimated | Estimate the fact check as its own part of a story, and start it on the first day |

### Improvements for Sprint 3

| Improvement | Owner | How we will know it worked |
| --- | --- | --- |
| Unknown facts are shown as unknown in the app (Definition of Done point 12) | Laurel, Richard (facts and content), everyone (reviews) | No step or pass is hidden, or marked as not fitting, because a fact is unknown |
| Two short syncs a week | Adam | At each sync, the board is up to date and every open PR has a reviewer |
| A Ready for acceptance column for finished stories: Product Backlog → Sprint Backlog → In progress → In review → Ready for acceptance → Done | Adam (board), described in [CONTRIBUTING.md](../CONTRIBUTING.md#issues-and-the-board) | No story is moved to Done before the Product Owner accepts it at the Review |

### Definition of Done

Changed (also recorded in the change log of [definition-of-done.md](../definition-of-done.md)):

- Point 12: anything we could not confirm is marked as unknown, not stated as fact, **and the app shows it as unknown, not as a "no"**.

Summary in the [meeting log](meeting-log.md).
