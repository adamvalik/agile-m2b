# Definition of Done

Initial version, agreed at Sprint 1 Planning (11 November 2026). We review it at every retrospective and record changes at the bottom.

A user story counts as **Done** only when every point below holds. A story that misses one point is not Done and its points are not counted for the sprint.

## Every story

1. All acceptance criteria in the issue are met and ticked.
2. A team member who did not do the work has checked the acceptance criteria.
3. All task sub-issues are closed, and the story is moved to Done on the board.
4. The story is accepted at the Sprint Review.

## Stories with code

5. The change is merged to `main` through a pull request reviewed and approved by at least one other team member (see [Merging without a review](#merging-without-a-review) for the exceptions).
6. Automated checks pass (build, tests, and the step content check once #4 is in place).
7. The change is live on the public URL and works at phone width and desktop width.
8. The app asks for no account and no personal data. The intake asks only for EU or non-EU status, arrival date, whether the stay is one semester or a full year, and, optionally, whether the student is under 26; answers and saved progress stay on the device.
9. The README is updated if setup, deployment or editing steps changed.

## Stories with content or research

10. Every official step names its official source and a last-checked date.
11. A second team member has reviewed the facts against the sources.
12. Anything we could not confirm is marked as unknown, not stated as fact, and the app shows it as unknown, not as a "no" (for example "not confirmed, ask at the Service Desk").
13. Research notes contain no names or identifying details of interviewees.
14. The output is committed in the repo (for example `research/step-facts/`, `design/`, `content/`).

## Merging without a review

Every pull request is reviewed by another team member, except:

- minor documentation changes that do not change a decision or a fact, such as typos, broken links, formatting or meeting notes
- documents that record something the team already agreed on elsewhere, for example in a meeting or a comment on the issue

In both cases the pull request says why it needs no review, and for an agreed decision, where it was agreed (for example "agreed at the team sync on 17 Nov, see the meeting log"). Code, step files in `content/` and research facts always need a review.

## Changes

| Date | Change | Reason |
| --- | --- | --- |
| 2026-11-11 | Initial version | Sprint 1 Planning |
| 2026-11-24 | Added [Merging without a review](#merging-without-a-review): minor documentation changes and documents that record an agreed decision can be merged without a review | Sprint 1 Retrospective: a review was not needed for such changes, for example the stack decision agreed verbally (#59) |
| 2026-11-25 | Point 8: the intake may also ask whether the stay is one semester or a full year and, optionally, whether the student is under 26 | Sprint 2 Planning: these answers change which transport pass and prices fit; both are ranges, not personal data |
| 2026-12-02 | Point 12: the app shows an unconfirmed fact as unknown, not as a "no" | Sprint 2 Retrospective: the U26 passes were unknown for non-EU students, and the price table marked them as not fitting, which sent a student to a pass costing almost twice as much (#119) |
