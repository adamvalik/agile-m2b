# Design

**Source of truth:** the Figma file [M2B screens](https://www.figma.com/design/4kKphPuniMJTSjhTzqHr6O). The PNGs here are exported snapshots.

## Phone

![Phone screens](00-overview-mobile.png)

## Desktop

![Desktop screens](00-overview-desktop.png)

## Screens

| Screen                         | Phone                                                                          | Desktop                                                                          |
| ------------------------------ | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| 01 First page                  | [mobile/01-first-page.png](mobile/01-first-page.png)                           | [desktop/01-first-page.png](desktop/01-first-page.png)                           |
| 02 Intake                      | [mobile/02-intake.png](mobile/02-intake.png)                                   | [desktop/02-intake.png](desktop/02-intake.png)                                   |
| 03 Intake with missing answers | [mobile/03-intake-errors.png](mobile/03-intake-errors.png)                     | [desktop/03-intake-errors.png](desktop/03-intake-errors.png)                     |
| 04 Checklist, EU student       | [mobile/04-checklist-eu.png](mobile/04-checklist-eu.png)                       | [desktop/04-checklist-eu.png](desktop/04-checklist-eu.png)                       |
| 05 Checklist, non-EU student   | [mobile/05-checklist-non-eu.png](mobile/05-checklist-non-eu.png)               | [desktop/05-checklist-non-eu.png](desktop/05-checklist-non-eu.png)               |
| 06 Step states                 | [mobile/06-step-states.png](mobile/06-step-states.png)                         | [desktop/06-step-states.png](desktop/06-step-states.png)                         |
| 07 Tax code guide              | [mobile/07-guide-tax-code.png](mobile/07-guide-tax-code.png)                   | [desktop/07-guide-tax-code.png](desktop/07-guide-tax-code.png)                   |
| 08 Checklist with steps done   | [mobile/08-checklist-done.png](mobile/08-checklist-done.png)                   | [desktop/08-checklist-done.png](desktop/08-checklist-done.png)                   |
| 09 Guide: mark as done         | [mobile/09-guide-mark-as-done.png](mobile/09-guide-mark-as-done.png)           | [desktop/09-guide-mark-as-done.png](desktop/09-guide-mark-as-done.png)           |
| 10 Guide: done                 | [mobile/10-guide-done.png](mobile/10-guide-done.png)                           | [desktop/10-guide-done.png](desktop/10-guide-done.png)                           |
| 11 Timeline, before arrival    | [mobile/11-timeline-before-arrival.png](mobile/11-timeline-before-arrival.png) | [desktop/11-timeline-before-arrival.png](desktop/11-timeline-before-arrival.png) |
| 12 Timeline, after arrival     | [mobile/12-timeline-after-arrival.png](mobile/12-timeline-after-arrival.png)   | [desktop/12-timeline-after-arrival.png](desktop/12-timeline-after-arrival.png)   |
| 13 Guide: transport pass       | [mobile/13-guide-transport-pass.png](mobile/13-guide-transport-pass.png)       | [desktop/13-guide-transport-pass.png](desktop/13-guide-transport-pass.png)       |
| 14 Map: places for your steps  | [mobile/14-map.png](mobile/14-map.png)                                         | [desktop/14-map.png](desktop/14-map.png)                                         |
| 15 Place card: every case      | [mobile/15-place-card-cases.png](mobile/15-place-card-cases.png)               | [desktop/15-place-card-cases.png](desktop/15-place-card-cases.png)               |
| 16 First page: data cleared    | [mobile/16-first-page-data-cleared.png](mobile/16-first-page-data-cleared.png) | [desktop/16-first-page-data-cleared.png](desktop/16-first-page-data-cleared.png) |
| 17 Map: everyday places on     | [mobile/17-map-everyday-places.png](mobile/17-map-everyday-places.png)         | [desktop/17-map-everyday-places.png](desktop/17-map-everyday-places.png)         |

### Screens 08 to 12 (#77, #82)

The example is a non-EU student arriving on Mon 1 March 2027.

- **Marking a step done:** a checkbox in place of the state icon. Tapping the box marks the step done, tapping the row opens its guide; the badge carries the state. A done step stays in place, collapsed to one line with the "Done" badge.
- **Progress summary:** a card at the top shows "x of 3 required steps done" with the progress bar, and the next step with a link to its guide.
- **Guide:** "Mark as done" sits under the facts (in the side column on desktop). Once marked, a "Done" message with "Undo" takes its place.
- **Timeline:** a line joins the phases "Before you travel", "In your first week" and "Later or when you need it", with today and the arrival day as points on it. Before the arrival date it shows the countdown; after it, the before-arrival part is gone, and after the first week "In your first week" becomes "Since you arrived". A deadline shows its date and the days left; a step past its deadline gets the "Overdue" badge. The arrival day is a band (`muted` at 50 %, with a 16 px semibold title), so the switch from "Before you travel" to "In your first week" is easy to notice (#147, problem 6 of the user tests).

### Screen 13 (#89)

The example is an EU student staying one semester, under 26.

- **Passes and prices:** a table under "What it is", one row per pass in the order of the step file: name, how long it is valid and who can get it on the left, the price on the right. The passes that fit the student's answers get the row's selected background and a "Fits you" badge, so the mark is never colour alone. When a pass depends on something the app does not ask, a note says so under it (for example "If you are under 28."). A line above the table names the answers and links back to the questions; without answers it links to the questions only.

### Screen 14 (#129)

The example is an EU student with places for the tax code and the transport pass. The map in Figma is a drawn stand-in for the OpenStreetMap street images.

- **Map:** OpenStreetMap street images with Leaflet's zoom buttons and the credit line "© OpenStreetMap contributors". Each place is a numbered pin ("M2B/Map marker"); the same number is on its card and in the list, so a pin is never told apart by colour alone. The selected pin (the place whose card is open) is larger and reversed: white with a black border and number. The map never asks where the student is; the note under it says what the map service sees.
- **Filter:** "Show places for" is a Select with "All your steps" and each step that has a place, by its full title. It shows only when two or more steps have places.
- **Everyday places switch (#143):** a Checkbox "Show everyday places" under the filter on phones and beside it from 640 px, with a hint under both that says what the layer holds and that these places are not steps. It is off here; screen 17 shows it on.
- **Place card:** the selected place (the first one at the start): its name and number, the student's steps done there as links to their guides, whether to book, the address, the opening hours for all seven days, and its source with the last-checked date. The Agenzia office in Bolzano is open Monday to Friday, so its weekend says "Closed". The footer links to directions in Google Maps (only the coordinates go into the link). Every other case of the card is on screen 15.
- **List:** "Places for your steps", with the same number, name and steps, for keyboard and screen reader users. Picking a place shows its card and moves the focus to its name. The selected row is `muted` at 50 %, like the selected table row.
- **Desktop:** from 1280 px the page is 1040 px wide: the map (640 px) and its note on the left, the card and the list (360 px) on the right. Narrower screens stack them: filter, map, note, card, list.

### Screen 15 (#129)

Every case of the place card, with places from our step facts: the Agenzia delle Entrate office in Bressanone, the südtirolmobil Infopoint at the Bolzano bus station and the Agenzia branch in Brunico.

- **Opening hours, one line per day:** a slot as "08:30–13:00". Several slots on a day, one per line ("08:00–13:00", then "13:30–15:00"). A slot not in person says "by phone" or "by phone or video call" (`by` in the place file), like the Bressanone office on Thursdays. A day without slots (`[]`) is "Closed". A day no source gives (`null`) is "Unknown", in the muted colour, so it reads as a gap and not as an answer.
- **Notes:** each line of `notes` goes under the days, for example "Public holidays: 08:00–13:40, as on Sundays."
- **No opening hours at all** (`openingHours: null`): "Opening hours" says "Unknown". Without an address the card says "Address unknown".
- **Booking badge,** always shown: "By appointment only" (`required`), "Walk in, or book to save time" (`possible`), "Walk in, no booking needed" (`none`) and "Booking: unknown" (`unknown`, and also when a place has no opening hours).

### Links to the map (#134)

How a student gets to the map (screen 14). The code is in #161.

- **Checklist (screens 08, 11 and 12):** under the progress summary, an outline button "Where to go: your offices on a map" with the map pin icon, as wide as the column. It shows only when the map has a place for at least one step on the student's checklist. Screens 04 to 06 show the checklist from before the progress summary and stay as they are.
- **Guide (screens 07, 09, 10 and 13):** a "Where to go" section after "After you arrive". Each place for the step has the map pin icon, its name and its address (or "Address unknown"). Under them, an outline "Show on the map" button opens the map with the filter on that step (`/map?step=<id>`); it shows only when the step is on the student's checklist. Screen readers hear which step it is for, for example "Show on the map: places for Get your tax code (codice fiscale)".
- **Example places:** the same Bolzano places as on screen 14. The place files also have offices in Bressanone and Brunico (#158), and for now every student sees those too.

### Booking walkthrough (#146)

Screens 07, 09 and 10. The code is in #160.

- **Book online, field by field:** a section after "From home": the two lines from the step file, "Booking site last checked on 5 December 2026." in the muted colour, an outline "Open the booking site" button (it opens in a new tab) and a card with one field of the Italian booking site at a time.
- **Card:** the page of the booking site ("Page 1 of 10: ..."), the Italian label as the title, "Means: ..." and what to do. A field with a tip adds a line with a lightbulb and "Tip:"; a field we could not check adds an outline "Unknown" badge and what is not known. The footer has Back, the position ("1 of 19") and Next. Back is disabled on the first field, and on the last field Next becomes "Start again". Like the place card, the card has no padding under its footer.
- **Examples:** screens 07 and 09 show the first field, screen 10 the 18th, which has a tip and an "Unknown".

### Fixes from the user tests (#147)

- **Intake (screens 02 and 03):** now the same as the built intake, with the stay question and the age question. The age question is optional and has two answers, "Yes, under 26" and "No, 26 or older": "Prefer not to say" is gone, since skipping the question already does that (problem 7). Screen 03 shows the error for a missing stay ("Choose one semester or a full year.").
- **Data cleared (screen 16):** after "Clear my data" the first page says "Your data was removed." at the top, once (problem 5). The message takes the focus, since the button that was pressed is gone.
- **Timeline (screens 11 and 12):** the arrival day is a band (problem 6), see above.

### Screen 17 (#143)

The everyday places layer switched on, with the unibz campus selected. The supermarket and the bike repair shop are examples until the real places are checked and added (#123).

- **Pins:** each everyday place is a rounded square with a letter ("M2B/Map marker", Kind=Everyday): white with a black border, and reversed (black, 36 px) when selected. So it is told apart from the round, numbered offices by its shape and its letter, never by colour alone. Letters go A to Z, then AA, AB.
- **Order:** by category (unibz, student housing, groceries, shopping, health, transport, bike), then in the order of the place files.
- **Place card:** "Everyday place:" and the category in place of the steps. The booking badge shows only when booking is needed or saves time.
- **List:** "Everyday places" under "Places for your steps", with the letter, the name and the category. The step filter changes only the offices.
- **Start:** the layer is off at the start. It starts on when no step on the checklist has a place yet, so the map is never empty.

## Design system

- **Kit:** [spartan/ui for Figma](https://www.figma.com/community/file/1691576794328156128/spartan-ui-for-figma-a-1-1-design-kit-of-spartan-ng), a 1:1 kit of the spartan/ui Angular components. Every screen is built from its components (Button, Item, Badge, Alert, Checkbox, Field Set, Field, Radio Group, Date Picker, Progress, Card, Separator, Table, Select), text styles and variables, so Figma's Dev Mode shows the matching Angular code.
- **Theme:** neutral main colour (Accent "Default"), Style "Nova", light mode. The colour palette is decided later; changing it is one variable mode.
- **Status colours:** the 700 shades of the kit's Tailwind palette, only on the status badges and icons, so small text on them passes WCAG AA (4.5:1): "Done" green-700 (about 5:1), "Due" amber-700 (about 5:1), "Overdue" text red-700 on its light red badge (about 5.4:1). In code: `bg-green-700`, `bg-amber-700` (already used for "Due"), `text-red-700`.
- **Font:** Geist, the kit's font. The app loads it from the `@fontsource-variable/geist` package, so no font request goes to another server.
- **M2B changes to the kit:** listed on the "Design system" page of the Figma file and matched in the code.
  - **Checkbox:** the empty box has a darker border, `muted-foreground` at 80 % instead of `input`, about 3.2:1 against white (the outline of a control needs 3:1, WCAG 1.4.11). Figma: the "M2B/Checkbox" component. Code: `libs/ui/checkbox` (`border-muted-foreground/80`). Where it is used, the tap area around the 16 px box is at least 24 px (WCAG 2.5.8), with a wrapping label or padding.
  - **Alert with a button:** the text keeps room on the right, so it never runs under the button: 72 px for "Open" (`pe-18` in the code) and 96 px for "Undo" (`pe-24`).
  - **Map marker:** "M2B/Map marker", with the properties Kind, Selected and Label. Kind=Step: a numbered circle in `primary` with a 2 px border in `primary-foreground`, 28 px; selected: 36 px and reversed, `background` with a 2 px border and the number in `primary`. Kind=Everyday (#143): a lettered rounded square (6 px radius), `background` with a 2 px `primary` border and the letter in `primary`; selected: 36 px (8 px radius) and reversed, `primary` with a `primary-foreground` border. Code: `src/app/place-marker.ts` (`markerClass`), used by the map pins (a Leaflet `divIcon`), the place card and the list.
  - **Card with a footer:** no padding under the footer, so its `muted` band reaches the bottom edge of the card. The kit's Card keeps 12 px there; the code has none (`has-data-[slot=card-footer]:pb-0` in `libs/ui/card`). Figma: padding bottom 0 on the place card on screen 14.
  - **Table row:** a selected row (a pass that fits the student) is `muted` at 50 % instead of `muted`, so the grey text in it keeps 4.5:1 (WCAG 1.4.3); on full `muted` it was about 4.3:1. No hover colour, since the rows cannot be clicked. Figma: the fill of the selected Table Row on screen 13. Code: `libs/ui/table` (`data-[state=selected]:bg-muted/50`).
- **Desktop layout:** one centred column of 640 px; the intake form sits in a card of 560 px; the step states are a two-column grid; the guide moves the official source, facts and sources into a side column. Tablet widths use the same centred column.
