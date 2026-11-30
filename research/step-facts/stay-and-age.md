# Stay and age: which transport passes fit

| | |
|---|---|
| Rules | which transport passes and prices fit one semester or a full year, and which depend on age |
| Issue | #85 (part of #76) |
| Last checked | 2026-11-30 |
| Researched by | Laurel |
| Reviewed by | _pending (Richard, #86)_ |

Story #76 adds two intake questions: whether the student stays for **one semester or a full year**, and (optionally) whether they are **under 26**. The transport pass guide uses the answers, together with EU or non-EU status, to highlight the passes that fit in its price table (#89). This file records what the official sources say about each pass. Statuses: **confirmed** (an official source says so), **unknown** (not settled by an official source).

## Summary for the rules

| # | Rule in the app | Status | Source |
|---|---|---|---|
| 1 | For **one semester**, the monthly passes are cheaper: U26 Fix30 (€21) under 26, Fix30 (€39) otherwise | **confirmed** (our sums from official prices) | [3][11] |
| 2 | For **a full year**, the yearly passes are cheaper: U26 Fix365 (€153) under 26, Fix365 (€250) otherwise | **confirmed** (our sums from official prices) | [3][4] |
| 3 | The **U26** passes need the order at least one day before the 26th birthday | **confirmed** | [3] |
| 4 | The **Euregio Ticket Students** is yearly only, under 28 when applying, and can't be cancelled | **confirmed** | [6] |
| 5 | The **Fix30** and **Flex** passes have no age or EU residence rule, so they fit non-EU students | **confirmed** | [5][11] |
| 6 | The **U26** and **Fix365** passes need EU or Swiss residence (or residence in the province, or work in South Tyrol for Fix365) | **confirmed**; whether non-EU students living in Bolzano count is **unknown** | [3][4] |
| 7 | A pass can be refunded if the student leaves early | **unknown**: no page says so | [3][4][6][11][12] |

All prices match `transport-pass.md` (checked 2026-11-17) and the pass data in PR #107. Nothing changed since then.

## Semester or year

A unibz semester is about five months. Each monthly pass runs **30 calendar days** from the day it is issued and has to be bought again for the next 30 days; a pass that is not renewed turns into a Flex Pass at no extra cost. [3][11] So a semester is five or six monthly passes, and a full year about ten to twelve.

### Cost by length of stay

| Pass | One semester (5 to 6 x 30 days) | Full year (10 to 12 x 30 days) | Monthly is cheaper up to | Source |
|---|---|---|---|---|
| U26 Fix30, €21 each | €105 to €126 | €210 to €252 | 7 periods (7 x €21 = €147, below €153) | [3] |
| U26 Fix365, €153 | €153 | €153 | | [3] |
| Fix30, €39 each | €195 to €234 | €390 to €468 | 6 periods (6 x €39 = €234, below €250) | [11] |
| Fix365, €250 | €250 | €250 | | [4] |
| Euregio Ticket Students, €377 | €377 (yearly only) | €377 | | [6] |
| Flex | per km, at most €22 a day and €650 a year | same | | [5] |

- **One semester:** the U26 Fix30 (under 26) or the Fix30 (26 or older) costs less than the yearly pass, even for six periods.
- **Full year:** the U26 Fix365 or the Fix365 costs less from the eighth (U26) or seventh (Fix365) period on.
- **Flex:** pay per kilometre, from 13 cents per km for the first 1,000 km in a year. It suits students who travel little, for either stay. [5]
- **Euregio Ticket Students:** there is **no semester option**; it is "valid for one year from the date of application". [6] For a semester it costs more than five or six Fix30 passes; it only pays off for a student who also travels a lot in Tyrol or Trentino.
- **Fix365 monthly option:** the Fix365 pages also mention an option "from 39 EUR per month". [4][7] Whether it has a minimum term, or can be stopped at any time, is **unknown**. For a semester, the Fix30 (€39 for 30 days, no commitment stated) is the clear choice.

### Refunds when leaving early

- **Euregio Ticket Students:** "Once your order is submitted, it can no longer be cancelled." [6]
- **U26, Fix30, Fix365:** none of the pass pages mention cancellation or a refund. [3][4][11]
- The "Refunds and credit" page covers only wrongly charged fares and leftover pre-paid credit, not season passes. [12]
- The online purchase terms are linked from the conditions of carriage but were not read. Whether a yearly pass can be refunded early is **unknown** (open question 3). For the guide: do not promise a refund; for a semester, pick monthly passes.

## Age

| Pass | Age rule (exact wording) | Price | Source |
|---|---|---|---|
| U26 Fix365 | "everyone under 26"; order "at least one day before your 26th birthday" | €153, 365 days from issue | [3][7] |
| U26 Fix30 | as above | €21, 30 days from issue | [3][7] |
| Euregio Ticket Students | "under the age of 28 at the time of applying" | €377 a year, since 1 April 2026 | [6] |
| U19 | "under 19 years of age at the time of application" | €21, until 15 September of the following year | [9] |
| 65+ | for seniors | | [8] |
| Fix30, Fix365, Flex | no age rule, no under-26 price | | [4][5][11] |

- The age counts **when ordering**, not on arrival: a student who arrives at 25 and turns 26 before ordering cannot get the U26 passes. [3] Keep the birthday note in the guide; the intake still asks only "under 26".
- **The U19** fits only students under 19, so few exchange students. Leave it out of the table, or show it in a footnote.
- **Validity after the 26th birthday (unknown):** the U26 page ties the age only to ordering. It doesn't say whether a yearly pass bought at 25 stays valid after the 26th birthday, or whether it can be renewed. [3]

## Who can get each pass

| Pass | Conditions | Fits non-EU students | Source |
|---|---|---|---|
| U26 Fix30, U26 Fix365 | live in the EU or Switzerland, or resident in the province; Italian tax code | **unknown**: depends on whether "resident in the province" covers them (`transport-pass.md`, open question 1) | [3] |
| Fix30 | Italian tax code only | yes | [11] |
| Fix365 | live in the EU or Switzerland, or work in South Tyrol; Italian tax code | only if they work in South Tyrol | [4] |
| Flex | live in the EU or Switzerland, or **work or study** in South Tyrol; Italian tax code | yes | [5] |
| Euregio Ticket Students | enrolled at a university in Tyrol, South Tyrol or Trentino; no residence or tax code rule stated | probably yes; whether one-semester exchange students can get it is **unknown** | [6] |

## Notes for the price table (#89)

The table always shows every pass with its "who can get it" column. Highlighting uses stay, then age if given, then EU or non-EU status:

| Stay | Under 26 | 26 or older | No age answer |
|---|---|---|---|
| One semester | U26 Fix30 | Fix30 | U26 Fix30 and Fix30 |
| Full year | U26 Fix365 (Euregio as "also fits, covers Tyrol and Trentino") | Fix365; Euregio "if you are under 28" | U26 Fix365 and Fix365 |

- **Flex** fits both stays for students who travel little; show it as an alternative, not highlighted.
- **Non-EU students:** the U26 passes and the Fix365 depend on EU residence. For them, highlight the **Fix30** (semester) or the **Fix30 and Flex** (year), and mark the U26 passes "ask the Service Desk if you qualify". This needs EU or non-EU status in the highlighting, which Adam is adding to #76.

## Background: the residence permit and the length of stay

Why the stay question doesn't change the steps: every exchange student stays at least one semester, which is longer than three months.

- Foreigners staying "per periodi non superiori ai tre mesi" for study need no residence permit. [1] The declaration of presence page says the same as "non superiore a 90 giorni". [2]
- So every non-EU exchange student needs the permit, and the step stays for all of them (`residence-permit.md`).
- Stays of three months or less need a declaration of presence instead: the Schengen entry stamp counts as the declaration, but students arriving through another Schengen country declare at the Questura within 8 days of entering Italy. [2] This applies to full degree students' short stays, not to exchange students (#97, #98).
- For stays under 90 days, non-EU students get the tax code at the Agenzia delle Entrate; for longer stays it comes with the permit application. (Sources 10 and 12 in `tax-code.md`.)

## Unknown and conflicting

- **Cross-border trains:** the general Fix365 page says the under-26 offer is "valid on the entire public transport network" [7]; the U26 page excludes the cross-border trains to Innsbruck and Lienz, the Nightliner, and long-distance trains. [3] We keep the U26 page because it is the page for that pass.
- **2026 price list:** the ticket finder links a 2026 price list (PDF, file dated 2026-10-12). [10] We could not extract its text, so the prices come from the pass pages only.

## Personal data

The intake questions are ranges and optional; Definition of Done point 8 already allows them.

## Open questions

1. Does a U26 Fix365 bought before the 26th birthday stay valid for the full 365 days? (Ask the südtirolmobil Service Desk, +39 0471 220 880.)
2. Can non-EU students living in Bolzano for a semester get the U26 passes? (Already open as question 1 in `transport-pass.md`.)
3. Can a yearly pass (U26 Fix365, Fix365) be refunded if the student leaves early, and does the Fix365 monthly option have a minimum term? (Read the online purchase terms, or ask the Service Desk.)
4. Can one-semester exchange students get the Euregio Ticket Students? (Already open as question 2 in `transport-pass.md`.)

## Sources

1. Polizia di Stato – Il rilascio del permesso di soggiorno (IT, modified 2024-01-05), checked 2026-11-26: https://www.poliziadistato.it/articolo/225
2. Polizia di Stato – Dichiarazione di presenza per cittadini stranieri (IT, modified 2021-01-26), checked 2026-11-26: https://www.poliziadistato.it/articolo/31013
3. südtirolmobil – südtirolmobil U26 Pass (EN), checked 2026-11-30: https://www.altoadigemobilita.info/en/tickets/ticket-finder/suedtirolmobil-u26-pass
4. südtirolmobil – südtirolmobil Fix365 Pass, checked 2026-11-30: https://www.suedtirolmobil.info/en/tickets/ticket-finder/suedtirolmobil-fix365-pass
5. südtirolmobil – südtirolmobil Flex Pass, checked 2026-11-26 (the misspelled "suedtirolmonil" is the site's own URL; the correct spelling gives a 404, and the ticket finder links here): https://www.suedtirolmobil.info/en/tickets/ticket-finder/suedtirolmonil-flex-pass
6. südtirolmobil – Euregio Ticket Students, checked 2026-11-30: https://suedtirolmobil.info/en/tickets/ticket-finder/euregio-ticket-students
7. südtirolmobil – südtirolmobil passes (Fix365 overview), checked 2026-11-30: https://www.suedtirolmobil.info/en/tickets/fix365
8. südtirolmobil – Ticket finder, checked 2026-11-26: https://www.suedtirolmobil.info/en/tickets/ticket-finder
9. südtirolmobil – südtirolmobil U19 Pass, checked 2026-11-26: https://www.suedtirolmobil.info/en/tickets/ticket-finder/suedtirolmobil-u19-pass
10. südtirolmobil – Price list 2026 (PDF, file dated 2026-10-12), text could not be extracted on 2026-11-26: https://www.suedtirolmobil.info/fileadmin/Preisliste_2026_EN.pdf
11. südtirolmobil – südtirolmobil Fix30 Pass, checked 2026-11-30: https://www.suedtirolmobil.info/en/tickets/ticket-finder/suedtirolmobil-fix30-pass
12. südtirolmobil – Refunds and credit, checked 2026-11-30: https://www.suedtirolmobil.info/en/contact-us/refunds-and-credit
