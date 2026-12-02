# Stay and age: which transport passes fit

| | |
|---|---|
| Rules | which transport passes and prices fit one semester or a full year, and which depend on age |
| Issue | #85 (part of #76) |
| Last checked | 2026-11-30 |
| Researched by | Laurel |
| Reviewed by | Richard (2026-11-30, #86) |

Story #76 adds two intake questions: whether the student stays for **one semester or a full year**, and whether they are **under 26** (this one is optional). The transport pass guide uses the answers, together with EU or non-EU status, to highlight the passes that fit in its price table (#89). This file records what the official sources say about each pass. Statuses: **confirmed** (an official source says so), **unknown** (not settled by an official source).

## Summary for the rules

| # | Rule in the app | Status | Source |
|---|---|---|---|
| 1 | For **one semester**, the monthly passes are cheaper: U26 Fix30 (€21) under 26, Fix30 (€39) otherwise | **confirmed** (our sums from official prices) | [3][11] |
| 2 | For **a full year**, the yearly passes are cheaper: U26 Fix365 (€153) under 26, Fix365 (€250) otherwise | **confirmed** (our sums from official prices) | [3][4] |
| 3 | The **U26** passes need the order at least one day before the 26th birthday | **confirmed** | [3] |
| 4 | The **Euregio Ticket Students** is yearly only, under 28 when applying, and can't be cancelled | **confirmed** | [6] |
| 5 | The **Fix30** has no age or residence rule (tax code only). The **Flex** is open to anyone who studies in South Tyrol. Both fit non-EU students | **confirmed** | [5][11] |
| 6 | The **U26** passes need EU or Swiss residence, or residence in the province; the **Fix365** needs EU or Swiss residence, or work in South Tyrol | **confirmed**; a non-EU student living in Bolzano got the U26 Pass with only a tax code (user test T1, 2026-12-02); whether they count for the Fix365 is **unknown** | [3][4] |
| 7 | A pass can be refunded if the student leaves early | **unknown**: no page says so | [3][4][6][11][12] |

All prices match `transport-pass.md` (checked 2026-11-17) and the pass data in PR #107. The Fix30 is not in `transport-pass.md` on `main` yet; PR #107 adds it. Nothing else changed.

## Semester or year

Each monthly pass runs **30 calendar days** from the day it is issued and has to be bought again for the next 30 days; a pass that is not renewed turns into a Flex Pass at no extra cost. [3][11] How many periods a stay needs depends on the student's dates; the unibz academic calendar has the semester dates. [13]

### Cost by number of 30-day periods

| Periods | About | U26 Fix30, €21 each | Fix30, €39 each |
|---|---|---|---|
| 4 | 4 months | €84 | €156 |
| 5 | 5 months | €105 | €195 |
| 6 | 6 months | €126 | €234 |
| 7 | 7 months | €147 | €273 |
| 8 | 8 months | €168 | €312 |
| 10 | 10 months | €210 | €390 |
| 12 | a year | €252 | €468 |
| | **Yearly pass** | **U26 Fix365: €153** [3] | **Fix365: €250** [4] |

- **U26:** monthly is cheaper up to **7 periods** (7 x €21 = €147, below €153). [3]
- **26 or older:** the Fix30 is cheaper than the Fix365 up to **6 periods** (6 x €39 = €234, below €250). [4][11]
- So a stay of about half a year is cheaper with monthly passes, and a full year with the yearly pass. This is why the app asks "one semester or a full year" and not exact dates.
- **Euregio Ticket Students, €377:** there is **no semester option**; it is "valid for one year from the date of application". [6] For a full year it is cheaper than 10 to 12 Fix30 periods (€390 to €468), which matters for students who can't get the Fix365 (see Who can get each pass). It also covers Tyrol and Trentino.
- **Flex:** pay per kilometre: 13 cents per km for the first 1,000 km in a year, less after that, at most €22 a day and €650 a year. It suits students who travel little, for either stay. [5]
- **Fix365 monthly option:** the Fix365 pages also mention an option "from 39 EUR per month". [4][7] PR #107 says this is the Fix30, which also costs €39; no page links the two, so that is **our reading**. Whether the option has a minimum term is **unknown**. For a semester, the Fix30 (€39 for 30 days, no commitment stated) is the clear choice.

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
- **Turning 26 during the stay:** each U26 Fix30 period is a new order, so after the 26th birthday the next period is a Fix30 at €39. For example, 2 x €21 + 4 x €39 = €198 for six periods, more than the U26 Fix365 at €153 bought before the birthday. Whether a U26 Fix365 bought at 25 stays valid after the birthday is **unknown** (open question 1). [3][11] For the guide: a student who turns 26 during the stay should compare both before ordering.
- **The U19** fits only students under 19, so few exchange students. Leave it out of the table, or show it in a footnote.

## Who can get each pass

| Pass | Conditions | Fits non-EU students | Source |
|---|---|---|---|
| U26 Fix30, U26 Fix365 | live in the EU or Switzerland, or resident in the province; Italian tax code | **yes, in practice**: a non-EU student under 26 got the U26 Pass with only a tax code (user test T1, 2026-12-02, [sessions/T1.md](../user-tests/sessions/T1.md)) | [3] |
| Fix30 | Italian tax code only | yes | [11] |
| Fix365 | "a resident of the European Union" or Switzerland, or work in South Tyrol; Italian tax code | **unknown**: yes if they work in South Tyrol; otherwise depends on whether living in Bolzano counts as EU residence | [4] |
| Flex | live in the EU or Switzerland, or **work or study** in South Tyrol; Italian tax code | yes, because they study in South Tyrol | [5] |
| Euregio Ticket Students | enrolled at a university in Tyrol, South Tyrol or Trentino; no residence or tax code rule stated | probably yes; whether one-semester exchange students can get it is **unknown** | [6] |

## Notes for the price table (#89)

The table always shows every pass with its "who can get it" column. Highlighting uses stay, then age if given, then EU or non-EU status. Flex is never highlighted: it fits both stays for students who travel little, so the table shows it as an alternative.

**EU students**

| Stay | Under 26 | 26 or older | No age answer |
|---|---|---|---|
| One semester | U26 Fix30 | Fix30 | U26 Fix30 and Fix30 |
| Full year | U26 Fix365 | Fix365; Euregio "if you are under 28" | U26 Fix365 and Fix365 |

**Non-EU students**

| Stay | Under 26 | 26 or older | No age answer |
|---|---|---|---|
| One semester | U26 Fix30 | Fix30 | U26 Fix30 and Fix30 |
| Full year | U26 Fix365 | Fix30; Euregio "if you are under 28" | U26 Fix365 and Fix30 |

- For non-EU students, the Fix365 is not highlighted but marked "ask the südtirolmobil Service Desk if you qualify". Whether non-EU students can get it is unknown.
- Until 2 December the U26 passes were treated the same way. User test T1 showed that a non-EU student gets the U26 Pass with only a tax code, so they are now highlighted for non-EU students too, and the Euregio is no longer highlighted for non-EU students under 26 (the U26 Fix365 costs less), as for EU students.
- For students of 26 or older, the Euregio isn't highlighted because the intake doesn't ask about 28; it shows "if you are under 28".
- This needs EU or non-EU status in the highlighting, which Adam is adding to #76. `fittingPasses()` in `src/core/passes.ts` follows these tables, using the `highlight` lists of each pass in `content/steps/transport-pass.json`.

## Background: the residence permit and the length of stay

Why the stay question doesn't change the steps: every exchange student stays at least one semester, which is longer than three months.

- Foreigners staying "per periodi non superiori ai tre mesi" for study need no residence permit. [1] The declaration of presence page says the same as "non superiore a 90 giorni". [2]
- So every non-EU exchange student needs the permit, and the step stays for all of them (`residence-permit.md`).
- **Declaration of presence:** non-EU visitors staying three months or less make a declaration of presence instead. The Schengen entry stamp counts as the declaration; someone arriving through another Schengen country declares at the Questura within 8 days of entering Italy. [2] This doesn't apply to exchange students. It could matter for a full degree student who comes for a short stay before enrolling (#97, #98).
- For stays under 90 days, non-EU students get the tax code at the Agenzia delle Entrate; for longer stays it comes with the permit application. (Sources 10 and 12 in `tax-code.md`.)

## Unknown and conflicting

- **Cross-border trains:** the general Fix365 page says the under-26 offer is "valid on the entire public transport network" [7]; the U26 page excludes the cross-border trains to Innsbruck and Lienz, the Nightliner, and long-distance trains. [3] We keep the U26 page because it is the page for that pass.
- **2026 price list:** the ticket finder links a 2026 price list (PDF, file dated 2026-10-12). [10] We could not extract its text, so the prices come from the pass pages only.

## Personal data

The stay question is a range and the age question is optional; Definition of Done point 8 already allows both.

## Open questions

1. Does a U26 Fix365 bought before the 26th birthday stay valid for the full 365 days, and can a student who turns 26 during the stay keep the U26 price? (Ask the südtirolmobil Service Desk, +39 0471 220 880.)
2. Can non-EU students living in Bolzano for a semester get the Fix365? (The U26 part is answered in practice by user test T1: yes.)
3. Can a yearly pass (U26 Fix365, Fix365) be refunded if the student leaves early, and does the Fix365 monthly option have a minimum term? (Read the online purchase terms, or ask the Service Desk.)
4. Can one-semester exchange students get the Euregio Ticket Students? (Already open as question 2 in `transport-pass.md`.)
5. How long are the unibz semesters in 2026/27, from the first lecture to the last exam? The calendar PDF could not be read automatically. [13]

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
13. unibz Study Guide – Academic calendar 2026/27 (PDF linked from https://guide.unibz.it/en/life-on-campus/academic-calendar), text could not be extracted on 2026-11-30: https://guide.unibz.it/assets/life-on-campus/academic-calendar/academic-calendar-2026-2027_def.pdf
