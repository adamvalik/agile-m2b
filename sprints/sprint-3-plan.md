# Sprint 3 Plan

**Dates:** Friday 4 to Wednesday 16 December 2026 (the last sprint)
**Board:** [M2B Agile Processes](https://github.com/users/adamvalik/projects/1)
**Definition of Done:** [definition-of-done.md](../definition-of-done.md)
**Input:** [Sprint 2 Review](sprint-2-review.md), [Sprint 2 Retrospective](sprint-2-retrospective.md), [user test findings](../research/user-tests/sprint-2/findings.md), Lab 6

## Start

- **Why:** the app still reads mostly like a checklist with guides (Sprint 1 and 2 Reviews). Sprint 3 makes it more interactive: a map linked to the student's steps, and deadlines in their own calendar.
- **Experiment (Lab 6):** we ask two channels whether they would share an app like ours, before we build it further.
- **Velocity:** about 12 points a week. We plan 19: the sprint starts a day late, 8 December is a public holiday, and we write the report.
- **Retro improvements:** two short syncs a week, the Ready for acceptance column, unknown facts shown as unknown, fact checks as their own task from day one.

## Sprint Goal

> By 16 December, a student can see on a map where to go for their steps and for everyday basics, add a deadline to their own calendar, and get through the Italian tax code booking page. At least 3 students have tried the new features, and we have asked two channels about the app and recorded their answers.

## Sprint Backlog

| Order | Story | Priority | Points |
| --- | --- | --- | --- |
| 1 | #23 Find the places for my steps on a map | P0 | 5 |
| 2 | #127 Add a deadline to my calendar (new) | P0 | 2 |
| 3 | #128 Ask two channels whether they would share the app (new, experiment) | P0 | 2 |
| 4 | #21 Share the app with accepted students | P0 | 1 |
| 5 | #22 Test the new features with students | P0 | 2 |
| 6 | #123 unibz places and everyday basics on the map | P1 | 3 |
| 7 | #15 Get through the Italian-only tax code booking page | P1 | 3 |
| 8 | #121 Small UI fixes from the user tests | P1 | 1 |
| | **Total** | | **19** |

**If we fall behind,** we drop #121 first, then #123, then #15.

## Product Backlog changes

| Change | Items |
| --- | --- |
| **Added** | #128 Ask two channels whether they would share the app (experiment, 2 points); #127 Add a deadline to my calendar (2 points) |
| **Modified** | #21 (only the message the experiment sends, 1 point); #22 (test only the new features, 2 points); #23 (map of the places our steps need); #123 (everyday places as a layer on the map) |
| **Reprioritised** | #22 and #23 to P0 |

## Order of work

| When | What |
| --- | --- |
| Fri 4 Dec | Planning. Start the map sketches, the place file format and the fact checks; draft PRs open |
| Mon 7 Dec | Sync. First version of the map live. Ask 3 students for a session on 14 December |
| Tue 8 Dec | Public holiday. **Emails sent** (a day late, see Decisions) |
| Wed 9 Dec | Sync. Map for the steps and the calendar buttons live. Test script ready |
| Fri 11 Dec | Sync. Everyday places and booking walkthrough live |
| Mon 14 Dec | Sync. **Development done** in the morning; test sessions in the afternoon |
| Tue 15 Dec | Findings and fixes; each story checked by someone who did not build it; rehearse the demo |
| Wed 16 Dec | 12:00: stop counting replies and complete the Learning Card. Sprint Review and Retrospective |

## Stories

### #23 Find the places for my steps on a map (P0, 5 points)

**User story:** As an incoming student, I want to see where each of my steps takes place, so that I know where to go and when it is open.

- [ ] The map shows the offices for the student's own steps and can be filtered by step
- [ ] Each place shows its address, opening hours, source, last-checked date and a link for directions; unknown facts are shown as unknown
- [ ] The same places are available as a list, for keyboard and screen reader users
- [ ] Places live in content files; a guide links to its places
- [ ] The map does not ask for the student's location
- [ ] The map uses OpenStreetMap with its credit line, loads only on the map page, and the privacy note says the map service sees the IP address but not the answers

### #127 Add a deadline to my calendar (P0, 2 points)

**User story:** As an incoming student, I want to put a deadline in my own calendar, so that I am reminded without giving the app my email.

- [ ] A step with a deadline offers two options: "Add to Google Calendar" and a calendar file (.ics) for other calendars
- [ ] The calendar file is made on the device; the Google Calendar link opens a new event with the title, date and description filled in
- [ ] The Google Calendar button says that it opens Google Calendar, since the step and date go to Google only when the student taps it
- [ ] Checked in Google Calendar on Android and in Apple Calendar on iPhone
- [ ] The entry says how the deadline was counted and to follow the official source

### #128 Ask two channels whether they would share the app (P0, 2 points)

**User story:** As the team, we want to ask channels that already reach incoming students whether they would share an app like ours, so that we learn whether we can reach students before they arrive.

- [ ] The Test Card and the grades are committed before the emails are sent
- [x] Both channels get the email (sent on 8 December, no reminder, see Decisions)
- [ ] Each reply is recorded with its grade and any conditions, with no names and no copied emails
- [ ] A Learning Card is completed by the Sprint Review, also if there is no answer yet

Done when the result is recorded, whatever the answer. Test Card, grades and limits: [partner-outreach.md](../research/experiments/partner-outreach.md); email: [outreach-email.md](../research/experiments/outreach-email.md).

### #21 Share the app with accepted students (P0, 1 point)

- [ ] A short message and link are ready to send
- [ ] The message says the app is a student project, not an official unibz service, and that official sources take priority

### #22 Test the new features with students (P0, 2 points)

**User story:** As the team, we want 3 students to try the map, the calendar and the booking walkthrough, so that we know whether they work for someone who did not build them.

- [ ] At least 3 students take part, 20 minutes each, with the live app on their own phone (Sprint 2 participants may take part again)
- [ ] Each one finds a place for a step on the map, adds a deadline to their calendar, and follows the booking walkthrough up to the final confirmation
- [ ] We ask whether they would have used the map, the calendar and the everyday places in their first weeks, and what was missing
- [ ] A findings summary is committed, with no personal details and only what happened in the sessions
- [ ] Problems found are fixed or added to the Product Backlog

### #123 unibz places and everyday basics on the map (P1, 3 points)

- [ ] The map shows the main unibz places, and at least shopping and getting a bike, as a layer that can be switched on and off
- [ ] Each place shows its source and last-checked date; unknown facts are shown as unknown
- [ ] Places live in content files and are not shown as official steps

### #15 and #121

The criteria in the issues stay. The last #15 criterion (someone who does not speak Italian completes it without help) is checked in the #22 sessions.

## Experiment

| Test Card | |
| --- | --- |
| **We believe that** | at least one channel that reaches incoming unibz students before arrival would share an app like ours with them |
| **To verify that, we will** | email the International Relations Office and the exchange student association on 8 December with a short description, a link to the early version and one question: once it is ready, would you share it with incoming students, and what would it need for that? The email says we are not asking them to share it now. No reminder |
| **And measure** | the number of replies, the grade of each, and any conditions or reasons for a no |
| **We are right if** | at least one channel answers by 16 December, 12:00, that it would share an app like this (grade 3 or 4 of 4) |

## Task breakdown

Tasks become sub-issues of their story, labelled `task`, in Sprint 3. Facts are reviewed by a second team member.

| Story | Task | Owner |
| --- | --- | --- |
| #23 | Sketch the map, filters and place card | Tom |
| #23 | Define the place files and content check | Richard |
| #23 | Check addresses and opening hours, and add the places | Laurel |
| #23 | Pick the places for the student's steps (`src/core/`, with tests) | Richard |
| #23 | Build the map and the list | Tom |
| #23 | Link the checklist and guides to the map | Adam |
| #127 | Make the calendar file and the Google Calendar link (`src/core/`, with tests) | Richard |
| #127 | Add the two calendar buttons and check them on iPhone and Android | Adam |
| #128 | Record and grade the replies | Laurel |
| #128 | Send the emails; complete the Learning Card | Adam |
| #21 | Write the message | Adam |
| #22 | Write the test script and the findings summary | Laurel |
| #22 | Recruit 3 students and run the sessions | everyone |
| #123 | Check the facts and add the places | Laurel |
| #123 | Add the layer and its switch | Tom |
| #15 | Check the booking page field by field, stopping before the final confirmation | Richard |
| #15 | Add the walkthrough to the step file and the content check | Richard |
| #15 | Show the walkthrough on the guide | Adam |
| #121 | Fix the three small problems | Tom |

## Decisions

| Question | Decision |
| --- | --- |
| Which kind of hypothesis is the experiment? | Mainly **desirability**: can we reach our users through a channel? It also touches feasibility (the channels as partners) and viability (support for the app over time) |
| Where does the map come from? | **OpenStreetMap** street images, loaded only on the map page. The service sees the IP address and the map area, but no answers or progress |
| Outreach sent a day late (8 December) | **No reminder.** The emails are read from 9 December, so a reminder on 11 December would come after two working days. We wait until 16 December, 12:00; the success criterion stays the same |

## Risks

| Risk | What we do |
| --- | --- |
| The map takes the whole sprint | First version by 7 December; the list of places can stand alone |
| Features are not ready for the tests on 14 December | Test what is live; the map and calendar come first |
| Fewer than 3 students can come | Start asking on 4 December; report the real number |
| Places or opening hours are wrong | Official source and last-checked date for each; second person reviews |
| Nobody answers the emails | Report "no reply" as the result |
