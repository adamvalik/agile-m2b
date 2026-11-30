# User tests, Sprint 2: test script

| | |
|---|---|
| Issue | #91 (part of #14; also closes the follow-it-without-help checks of #7, #9 and #10) |
| Sessions | Wed 2 December 2026, in Bolzano |
| Participants | at least 3 students already in Bolzano, at least 1 non-EU (recruited in #92) |
| Length | about 30 minutes per session |
| Roles | two team members per session: one **guides**, one **takes notes** (#93) |
| App | the live app, [m2b-agile.vercel.app](https://m2b-agile.vercel.app/), on the participant's own phone |
| Written by | Laurel |

## What we want to learn

| # | Question | Measure | Goal | Story |
|---|---|---|---|---|
| A | Can a student get their personal checklist quickly? | time from opening the link to seeing the checklist | under 5 minutes | #14 |
| B | Can they name their next step in a realistic arrival scenario? | the step they name and why; whether it is a sensible step for the scenario, and whether it matches "Your next step" in the app | all participants name a sensible step | #14 |
| C | Can they follow a guide without help? | found the answers to the guide questions without a hint | each guide followed by at least 1 participant | #7, #9, #10 |
| D | Is the residence permit guide right for a non-EU student? | what they say is wrong, missing or unclear | at least 1 non-EU review | #10 |
| E | Does progress stay when they come back? | done mark still there after reloading the page | yes | #13 |
| F | Would it have helped before they arrived? | their answer and a 1 to 5 rating | asked to everyone | #14 |

We test the app, not the student. Pre-arrival value can only be checked indirectly, because every participant has already arrived.

## Before the day

- [ ] Check which of #84 (timeline), #89 (price table) and #101 (clear my data) are live on the morning of 2 December. Parts 6 and 7 below depend on them.
- [ ] Open the live app on a phone and run through the script once.
- [ ] Check "Your next step" for a non-EU student arriving in 10 days. Until the fix for the checklist lands, the app shows the residence permit, which can only be done after arriving (see Part 3).
- [ ] Check whether the transport pass guide lists the Fix30 (Richard is adding it) and adjust the answer key in Part 4 if not.
- [ ] Assign each participant one guide (Part 4), so every guide is covered: the non-EU participant always gets the residence permit, the others the tax code or the transport pass.
- [ ] Give each participant a code (T1, T2, T3, ...). Use only the code in the notes.
- [ ] Print or copy the note sheet (end of this file), one per participant. Have a timer ready (a phone stopwatch).

## Rules for the session

- No names, student numbers, nationalities, exact dates or anything that identifies the participant goes into the notes. Write "EU" or "non-EU", "semester" or "year", and the code. (Definition of Done point 13.)
- No audio or screen recording. Notes only.
- The participant uses an **arrival date we give them**, not their real one, so no real date is typed in.
- **The guide doesn't help.** If the participant is stuck, ask "What would you do now?" and wait. Give a hint only after about a minute of being stuck, and write down that you did (this marks C as "with help").
- Ask them to think aloud. The note taker writes down what they say and where they hesitate, word for word when it's short.

## Part 0: Welcome and consent (2 min)

Say:

> Thanks for helping. We're building a web app for new exchange students at unibz, and we want to see where it works and where it doesn't. We're testing the app, not you, so there are no wrong answers. If something is confusing, that's what we want to find.
>
> We won't record anything and we won't write down your name. We only take notes. You can stop at any time.
>
> Please think aloud while you use it: say what you're looking for and what you expect to happen.

Ask: "Is that OK?" Continue only with a yes.

## Part 1: About you (2 min)

Ask and note:

1. Are you an EU or a non-EU citizen?
2. Are you here for one semester or a full year?
3. How long ago did you arrive, roughly? (in weeks)
4. Which of these have you done already: tax code, transport pass, residence permit (non-EU), SIM card, bank account?

## Part 2: Get your checklist (5 min, timed, goal A)

Ask them to open a **private or incognito tab** on their phone, so no earlier answers are saved. Then say:

> Imagine you're about to come to Bolzano. You arrive in **10 days**. Open this link and get to the list of things you need to do. Use your real answers, except the arrival date: use the date 10 days from today.

- Start the timer when they open the link (give them the link as a QR code or type it for them).
- Stop it when the checklist screen is on screen.
- Note where they hesitate, what they tap first, and any question they ask.

## Part 3: Your next step (2 min, goal B)

When the checklist is on screen, say:

> Without scrolling, tell me: what's the first thing you would do, and why?

- Note what they name and why, word for word if short.
- Score B as **sensible** if the step makes sense for someone arriving in 10 days, even when it differs from "Your next step" in the app. Note separately whether it matches the app.
- **Known issue:** before arrival, the app may show the residence permit as "Your next step" for non-EU students, although it can only be done after arriving (see "Before the day"). A non-EU participant who names the tax code is right. Record it as sensible, not matching, and note the mismatch as a finding for the summary (#94).
- Then ask: "Is there anything on this screen you don't understand?"

## Part 4: Follow a guide (8 min, goals C and D)

Say:

> Let's say you want to do this step now. Open its guide and use it to answer a few questions. Answer only from the app.

Open the assigned guide and ask its questions one by one. For each, note: found without help, found with a hint, or not found; and what they answered.

**Tax code**

| Question | Answer in the guide |
|---|---|
| Can you do this before you travel? How? | yes: through the Italian consulate or embassy, or by booking the Bolzano appointment from home |
| Can you just walk into the office in Bolzano? | no: first requests are by appointment only |
| What do you need to bring? | passport or ID card, form AA4/8 filled in and signed (non-EU: passport with visa and proof of the right to stay) |
| Which other steps wait for the tax code? | the transport pass and the bank account |

**Transport pass**

| Question | Answer in the guide |
|---|---|
| What do you need before you can order the pass? | an Italian tax code |
| Which pass would you choose, and what does it cost? | from the guide text: under 26, the U26 Pass (€153 for 365 days or €21 for 30 days); 26 or older, the Flex Pass (per km, at most €650 a year) or, under 28, the Euregio Ticket Students (€377); EU students also the Fix365 (€250); the Fix30 (€39) once it is in the guide. With the price table (#89) live: the highlighted pass. Note whether they find one that fits them |
| How do you get the card itself? | order online in the südtirolmobil portal, pick it up at an Infopoint |
| How do you travel until the card is ready? | single tickets in the südtirolmobil app |

**Residence permit** (non-EU participant)

| Question | Answer in the guide |
|---|---|
| By when must you apply? | within 8 working days of entering Italy; also accept "within 8 working days after you arrive", as the checklist row says |
| Where do you get the forms, and where do you hand them in? | a kit from any post office; hand it in at a post office with a Sportello Amico counter |
| Roughly how much does it cost? | about €116 |
| Can you seal the envelope? | no, it must stay open |
| Can you travel outside Italy with the receipt? | not on the receipt alone; within Schengen while the type D visa is valid |

Then, for the **non-EU participant only** (goal D), ask:

> You've done this yourself. Is anything in this guide wrong, missing or different from what happened to you?

Note every point. Don't argue or explain; just ask "Can you say more?"

## Part 5: Mark it done and come back (2 min, goal E)

Say:

> Imagine you've finished this step. Mark it as done. Then reload the page and find your checklist again.

- If they don't know how to reload, show them (pull down on the page, or the reload button).
- **Don't let them close the private tab:** on most phones, closing the only private tab ends the private session and deletes the saved data. We would record "done mark lost" for something the browser did, not the app.
- Note: did they find how to mark it done? After reloading, is the done mark still there, and does "Your next step" change?

## Part 6: After arrival (4 min, only if the timeline #84 is live)

Say:

> Now imagine you arrived **5 days ago**. Change your arrival date to 5 days before today.

Then ask:

1. What changed on the screen?
2. What should you do now?
3. Is anything late, or due soon? How do you know?

Note whether they find "Change", and whether they understand the phases and the deadline. If the timeline isn't live, skip this part and note "skipped".

## Part 7: Optional checks (2 min, only what is live)

- **Price table (#89):** if it's live and they haven't seen it in Part 4, open the transport pass guide and ask: "Which pass fits you?" Note whether the highlighted pass is the one they would pick.
- **Clear my data (#101):** ask: "Imagine you used a friend's phone. How would you remove your answers?" Note whether they find it and understand what it removes.

## Part 8: Before you arrived (3 min, goal F)

Ask:

1. Would this have helped you before you came to Bolzano? Why, or why not?
2. When would you have opened it: before applying, after acceptance, a few weeks before travel, after arrival?
3. On a scale from 1 (not at all) to 5 (a lot), how much would it have helped?
4. What was missing, the thing you most needed in your first weeks?

## Part 9: Close (1 min)

> That's all. Thank you, this helps a lot. Is there anything else you want to tell us about the app?

Make sure the private tab is closed.

## After the session (10 min, both team members)

- Read through the notes together while it's fresh and fill gaps.
- Mark each problem by severity: **blocker** (couldn't continue), **serious** (got through with difficulty or a hint), **minor** (noticed, no effect).
- Hand the note sheet to Laurel for the findings summary (#94). Richard uses the guide problems for #95.

## Note sheet

Copy this once per participant.

```markdown
### T_ (EU / non-EU, semester / year, arrived about _ weeks ago)

Team: guide _, notes _. Live that day: timeline yes/no, price table yes/no, clear data yes/no.

Steps already done: tax code _, transport pass _, residence permit _, SIM _, bank _

| Goal | Result | Notes |
|---|---|---|
| A. Time to checklist | _ min _ s | hesitations: |
| B. Next step | named: _ ; sensible: yes/no; matches app: yes/no | why: |
| C. Guide: _ | Q1 _ / Q2 _ / Q3 _ / Q4 _ / Q5 _ (found, hint, not found) | |
| D. Non-EU review | | wrong / missing / different: |
| E. Done mark kept after reload | yes/no; next step changed: yes/no | |
| Timeline (Part 6) | skipped / done | |
| Optional (Part 7) | | |
| F. Before arrival | rating _ /5; would open: _ | missing: |

Problems (blocker / serious / minor):
-

Quotes (short, no identifying details):
-
```
