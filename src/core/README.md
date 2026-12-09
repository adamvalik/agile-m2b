# src/core

Plain TypeScript logic of the app, with no Angular in it. Code here must never import from `@angular/*`, so anyone on the team can own it and test it without knowing Angular.

Contents:

| Module | What it does | Task |
| --- | --- | --- |
| `arrival-date.ts` | Checks, reads, writes and formats dates (`YYYY-MM-DD`); `addWorkingDays()` counts Saturdays but not Sundays | #48, #52 |
| `answers.ts` | The `Answers` type (status, arrival date, stay, optional under 26), `loadAnswers()`, `loadSavedAnswers()` and `saveAnswers()` in `localStorage` | #47, #49, #88 |
| Step types and loading | `step.ts`: the `Step` type. `steps.ts`: `loadSteps()`, `findStep()`, `mainSource()` over the data that `scripts/build-steps.mjs` generates into `steps.generated.ts` (not committed) | #44 |
| Place types and loading | `place.ts`: the `Place` type (category, the steps done there, address, coordinates, opening hours for all seven days) and `WEEKDAYS`. `places.ts`: `loadPlaces()` and `findPlace()` over the data that `scripts/build-steps.mjs` generates into `places.generated.ts` (not committed) | #130 |
| `step-places.ts` | `placesForSteps()`: the places for the steps on the student's checklist, each with the student's steps done there, in checklist order; can be filtered by several steps | #132 |
| `place-view.ts` | What the place card on the map shows: `openingHoursByDay()` (all seven days, "Closed" for a day without slots and "Unknown" for a day no source gives), `formatSlot()`, `appointmentLabel()` and `directionsLink()`, a Google Maps link with only the place's coordinates | #133 |
| Checklist builder | `buildChecklist(steps, answers)`: filters and orders steps for the student | #51 |
| `checklist-items.ts` | `toChecklistItems()`: Next (before arrival, a step that can start from home), Waiting, Optional, Done and to-do per step, what each step still waits for given the done marks, and its due date; `stepNote()` and `stepShortName()` for the checklist rows; `checklistProgress()`: required steps done and the next step | #52, #80, #81 |
| `progress.ts` | `loadDone()`, `saveDone()` and `toggleDone()`: the ids of the steps marked done, in `localStorage` next to the answers | #78 |
| `stored-data.ts` | `clearStoredData()`: removes every `m2b.` key from `localStorage` (answers and done marks) | #90 |
| `passes.ts` | `fittingPasses()`: the transport passes to highlight in the price table, by EU or non-EU status, stay and, if given, age; `passNote()`: the label next to a pass, "Ask the südtirolmobil Service Desk if you qualify." for non-EU students or "If you are under 28." for students of 26 or older | #87 |
| `walkthrough.ts` | `walkthroughPosition()`: the booking walkthrough field the guide shows, with its number, the number of its page of the booking site, and whether it is the first or the last | #146 |
| `timeline.ts` | `buildTimeline()`: puts the checklist items in the phases before travel, first week and later, with the days until arrival, days left to each due date, overdue steps and what to do now; `phaseOf()` and `daysBetween()` | #83 |
| `timeline-view.ts` | `timelineMarks()`: the points on the timeline line (today, the arrival day, the phases) in screen order; the texts for them, the countdown, the days left and `timelineNote()`, which gives a step with a deadline its latest date and how it is counted, and drops "Start from home." and "After you arrive." once the student has arrived | #84 |
| `calendar.ts` | `deadlineEvent()`: a step's deadline as an all-day entry on its due date, with how the date was counted, the main official source and that students made it (null without a due date); `googleCalendarLink()`: a link that opens it as a new Google Calendar event; `calendarFile()`: the same as a calendar file (.ics), with or without reminders 3 days and 1 day before at 9:00; `calendarFileName()`. All made on the device, sending nothing | #135 |

Every module gets a `*.spec.ts` next to it. Tests run with `npm test` (Vitest).
