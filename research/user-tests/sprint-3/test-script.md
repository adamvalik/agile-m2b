# User tests, Sprint 3: test script

| | |
|---|---|
| Issue | #140 (part of #22; also checks the last criterion of #15) |
| Sessions | Mon 14 December 2026, in Bolzano |
| Participants | at least 3 students already in Bolzano; Sprint 2 participants may take part again (recruited in #141) |
| Length | about 20 minutes per session |
| Roles | two team members per session where possible: one **guides**, one **takes notes** |
| App | the live app, [m2b-agile.vercel.app](https://m2b-agile.vercel.app/), on the participant's own phone |
| Booking site | the Agenzia delle Entrate booking page, on a **team member's phone** (see Part 5) |
| Written by | Laurel |

## What we want to learn

| # | Question | Measure | Goal | Story |
|---|---|---|---|---|
| A | Can a student find where a step takes place, and when it is open? | right place and hours for two tasks, without a hint | all participants | #23 |
| B | Can they put a deadline in their own calendar? | event saved with the right title and date; which phone and calendar | all participants | #127 |
| C | Can someone follow the booking walkthrough up to the final confirmation? | reached the summary page (Riepilogo dati) using only the walkthrough; hints needed; time | all participants, including at least 1 who does not speak Italian | #15 |
| D | Would they have used the map, the calendar and the everyday places in their first weeks? | their answer for each, and what was missing | asked to everyone | #22, #123 |

We test the app, not the student. Pre-arrival value can only be checked indirectly, because every participant has already arrived.

## Before the day

- [ ] **Sunday 13 December, go or no-go:** check on the live app that each feature is merged and works on a phone. A part whose feature is not live is skipped on the day and marked "not tested" in the notes; the session still runs.

  | Part | Needs | Issue |
  |---|---|---|
  | 3. Map | the map page with the office places, reachable from the checklist or a guide | #133, #131, #134 |
  | 3. Everyday places (optional) | the everyday layer with some places | #143, #142 |
  | 4. Calendar | the "Add to calendar" button next to the due date in the residence permit guide | #136 |
  | 5. Booking | the walkthrough in the tax code guide | #145, #146 |

- [ ] On the morning of the sessions, check that nothing merged since Sunday changes the flow.
- [ ] Run through the whole script once on a phone, as the scenario student below, and time it.
- [x] **Dry run on an iPhone (Safari, 14 December):** "Add to Google Calendar" worked from a private tab, because it opened the Google app, which was already signed in. The calendar file (.ics) did **not** open, in a private or a normal tab. The app showed 29 December, as expected.
- [ ] **Still to try on an Android phone:** both calendar options from a private tab. If Google Calendar asks for a sign-in, use a normal tab on Android (see Part 2).
- [ ] Each team member who guides Part 5 agrees to type **their own** name and email on the booking site (see Part 5), and has the booking page open on their phone: [Prenota un appuntamento](https://www.agenziaentrate.gov.it/portale/prenota-un-appuntamento).
- [ ] Give each participant a code. Sprint 2 participants keep their code (T1 to T3); new participants get T4, T5, T6 and so on. Use only the code in the notes.
- [ ] Print or copy the note sheet (end of this file), one per participant. Have a timer ready (a phone stopwatch).

## Rules for the session

- No names, student numbers, nationalities, exact dates or anything that identifies the participant goes into the notes. Write "EU" or "non-EU", "semester" or "year", and the code. (Definition of Done point 13.)
- No audio or screen recording. Notes only, written **during** the session.
- Every participant plays **the same student scenario**, given below, whatever their real situation. Nobody types in their own answers or dates. This makes the calendar part possible for EU participants, since only the residence permit (non-EU) has a deadline.
- **Run the parts in order and one task at a time**, as written. Don't go through the app together.
- **The guide doesn't help.** If the participant is stuck, ask "What would you do now?" and wait. Give a hint only after about a minute of being stuck, and write down that you did.
- Ask them to think aloud. The note taker writes down what they say and where they hesitate, word for word when it's short.

### The scenario student

| Question in the app | Answer |
|---|---|
| EU or non-EU | non-EU |
| Stay | one semester |
| Under 26 (optional question) | "Yes, under 26" |
| Arrival date | **5 days from today** (Saturday 19 December on the day) |

## Part 0: Welcome and consent (2 min)

Say:

> Thanks for helping. We're building a web app for new exchange students at unibz, and we want to see where it works and where it doesn't. We're testing the app, not you, so there are no wrong answers. If something is confusing, that's what we want to find.
>
> We won't record anything and we won't write down your name. We only take notes. You can stop at any time.
>
> Today you'll play a made-up student, so you won't type in anything about yourself. Please think aloud while you use the app: say what you're looking for and what you expect to happen.

Ask: "Is that OK?" Continue only with a yes.

## Part 1: About you (1 min)

Ask and note:

1. Are you an EU or a non-EU citizen?
2. How long ago did you arrive, roughly? (in weeks)
3. Do you speak Italian: not at all, a little, or well? (for Part 5)
4. Did you take part in our test two weeks ago?

## Part 2: Set up the scenario (2 min)

Ask them to open a **private or incognito tab** on their phone, so no earlier answers are saved, and open the app (give them the link). Show them the scenario table above, and say:

> You're a non-EU student coming for one semester, and you arrive in 5 days. Use these answers to get to your checklist.

**Use a normal tab instead** if the app does not open in the private tab, or if Google Calendar asks the participant to sign in. If the app already has answers saved from before, ask the participant whether you may remove them, then use "Clear my data" before you start. At the end of the session, use "Clear my data" again.

Note anything that slows them down.

## Part 3: Find a place on the map (4 min, goal A)

Say each task, and wait for the answer before giving the next.

**Task A1:**

> Your residence permit kit is ready. Where in Bolzano can you hand it in, and could you go on a Saturday morning?

| Expected answer | Notes |
|---|---|
| the post office Bolzano Centro (Piazza della Parrocchia 13); yes, Saturday 08:20–12:35 | Note how they reach the map (from the checklist, from the guide, or not at all), whether they use the filter "Show places for", and whether they read the note that the hours can change in some weeks. |

**Task A2:**

> Your transport pass card is ready to pick up. Where can you get it on a Sunday?

| Expected answer | Notes |
|---|---|
| the südtirolmobil Infopoint at the Bolzano bus station (Sunday 08:00–13:40) or at the Renon cable car (07:45–18:00) | Either is right. Note whether they compare the two. |

**Task A3:**

> How would you get there from where you are now?

Expected: they open the directions link on the place card. Note whether they find it. They don't need to start the navigation.

**Only if the everyday places layer is live:**

> Where could you buy groceries near the university?

Note whether they find the switch for the layer, and whether they can tell everyday places from the offices for their steps.

## Part 4: Put a deadline in your calendar (3 min, goal B)

Say:

> One of your steps has a deadline. Put it in your phone's calendar so you don't forget it.

- Expected: they open the residence permit (from the checklist or the map), find the "Add to calendar" button next to the due date in the guide, and choose "Add to Google Calendar" or "Other calendars (.ics)".
- Ask before they save: "Is it OK to save it in your calendar? You can delete it right after." If they'd rather not, they stop at the save screen; note "not saved".
- When the event is on screen, ask: "What date is it on, and what does it say?" Check that the date matches the due date in the app (**Tuesday 29 December** for arrival on 19 December), and that the description says how the deadline was counted and to follow the official source.
- The official last day is Thursday 31 December, because 25 and 26 December are public holidays and the app doesn't skip holidays. This is expected, and the event text says so: don't note it as a mistake, but do note if the participant is confused by it.
- Note which phone (iPhone or Android), which option, which calendar app, and whether they were asked to sign in to Google.
- **Known problem:** on an iPhone in Safari, the .ics file did not open in the dry run. Let the participant choose freely. If they tap the file and nothing useful happens, note what they see and what they try next, then ask them to use "Add to Google Calendar". If they don't use Google Calendar, note "not saved: .ics did not open" and go on.
- Only for the .ics file: note whether they left the reminders checkbox on (3 days and 1 day before) and whether the reminders arrived in the calendar. Google Calendar adds its own default reminders.
- At the end of the part, ask them to delete the event (or do it with them).

## Part 5: Book a tax code appointment (6 min, goal C)

This part uses the real booking site, so two things are different:

- The booking site runs on the **team member's phone**, next to the participant's phone with the walkthrough. The participant taps on the team phone; the team member only steps in at step 1b.
- At **step 1b** (Cognome, Nome, Telefono, Cellulare, E-mail), the participant hands the team phone over and the team member types **their own** surname, first name and email, then hands it back. The participant never types their own details. (These details are sent to the Agenzia when the page is left, but nothing is booked until "Conferma prenotazione".)

Say:

> You want to book your tax code appointment in Bolzano from home, but the booking site is only in Italian. Use the walkthrough in the app to get as far as you can. Stop when you reach the button that would confirm the booking.

Start the timer when they open the tax code guide. Then note, for each step:

| Step on the booking site | What to note |
|---|---|
| Finding the form (Assistenza fiscale, then the topic, then "Prenota") | found the right topic without help? |
| 1. Prenota: "Prima richiesta di codice fiscale" and the privacy box | ticked both? |
| 1b. Name and contact details | (team member types) |
| 2. Office: starting address, then Bolzano "in presenza" (first free date, or the full calendar) | picked Bolzano and "in presenza"? which link? |
| 3. Date and time, including the easy-to-miss "Scegli l'ora" button | found the times? (skipped if they took the first free date) |
| 4. Reason for the appointment | what did they write? (plain letters, no "+") |
| 5. Riepilogo dati, the summary with "Conferma prenotazione" | **stop here: don't confirm** |

- Stop the timer at the summary page. The chosen time is held for 8 minutes from step 3; note whether they would have made it in time.
- **Never press "Conferma prenotazione".** If they reach it, say "Great, this is where you'd confirm" and close the booking site.
- Note where they switch between the two phones, where they hesitate, and any Italian word the walkthrough didn't explain.
- Score C as **without help**, **with hints** (how many, where) or **stopped** (where). Note their Italian from Part 1 next to the result, since #15 needs someone who does not speak Italian to get through.

## Part 6: Your first weeks (2 min, goal D)

Ask, about **themselves**, not the scenario student:

1. Would you have used the map in your first weeks? For what?
2. Would you have used the calendar button? Why, or why not?
3. Would you have used everyday places on the map, like shops, unibz buildings or where to get a bike? Which ones?
4. What was missing, the thing you most needed in your first weeks?

Then say:

> That's all. Thank you, this helps a lot. Is there anything else you want to tell us about the app?

Make sure the test event is deleted and the private tab is closed. If you used a normal tab, use "Clear my data" in the app.

## After the session (10 min, both team members)

- Read through the notes together while it's fresh and fill gaps.
- Mark each problem by severity: **blocker** (couldn't continue), **serious** (got through with difficulty or a hint), **minor** (noticed, no effect).
- Fill in a file for the participant in `sessions/` next to this script (for example `sessions/T4.md`, with the fields of the note sheet), or hand the note sheet to Laurel for the findings summary, by 15 December.

## Note sheet

The fields for the files in `sessions/`, also for paper. Copy this once per participant.

```markdown
### T_ (EU / non-EU, arrived about _ weeks ago, Italian: none / a little / well, took part in Sprint 2: yes / no)

Team: guide _, notes _.

| Goal | Result | Notes |
|---|---|---|
| A1. Residence permit kit, Saturday | place: _ ; hours: _ ; hint: yes/no | reached the map from: checklist / guide / not found; used filter: yes/no |
| A2. Card pickup, Sunday | place: _ ; hours: _ ; hint: yes/no | |
| A3. Directions | found: yes/no | |
| Everyday layer (if live) | found switch: yes/no; told apart from offices: yes/no | |
| B. Calendar | saved: yes/no; date right: yes/no; text says how counted: yes/no | phone: iPhone/Android; option: Google/.ics; app: _ ; Google sign-in asked: yes/no; reminders (.ics only): yes/no |
| C. Booking | reached summary: yes/no; time _ min _ s; result: without help / with _ hints / stopped at _ | hesitations, unexplained Italian: |
| D. Map / calendar / everyday places | would use: _ / _ / _ | missing: |

Problems (blocker / serious / minor):
-
```
