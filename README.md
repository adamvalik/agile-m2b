# M2B: first weeks in Bolzano

A web app that gives incoming exchange students at unibz one clear, ordered overview of their first weeks in Bolzano.

Team M2B's project for the Agile Processes course at the Free University of Bozen-Bolzano (unibz), autumn 2026.

**Live app:** [m2b-agile.vercel.app](https://m2b-agile.vercel.app/) (public, no login; updated on every merge to `main`)

## Why

unibz welcomed a record 196 incoming exchange students this winter semester ([l'Adige, Oct 2026](https://www.ladige.it/progetti/unibz-wird-immer-internationaler-so-viele-austauschstudierende-wie-noch-nie-sgsitjmm)). In their first weeks they face official steps that depend on each other: tax code (codice fiscale), transport pass, SIM card, bank account and, for non-EU students, the residence permit. The information exists, but it is spread across websites, offices, a PDF guide and chat groups, often only in Italian or German, and much of it arrives too late. Students who arranged the tax code from home had no delay; those who found out on arrival waited up to two weeks.

More in the [Product Vision](product-vision.md) and the [research](research/README.md).

## What we are building

**First release (MVP):**

- A short intake: EU or non-EU, and arrival date. No account, no name, no documents.
- A personal checklist of the official steps, in the right order, that adapts to those answers.
- A short step-by-step guide for each step, with its official source and the date we last checked it.
- A clear sign of what can start from home, what has a deadline and what waits on another step.
- Marking steps as done, saved only on the student's own device.

**Principles we keep:**

| Principle | What it means in practice |
| --- | --- |
| No account, no personal data | The app asks only for EU or non-EU status and arrival date |
| Progress stays on the device | Answers and done marks are stored in the browser, never sent anywhere |
| Correct information first | Every step shows its official source and a last-checked date; anything unconfirmed is marked unknown |
| Content without code | Each step is an editable content file, so the information can stay current after our course ends |
| Alongside official sources | We point students to official pages and offices; we do not replace them or act on their behalf |

## Tech stack

| Part | Choice |
| --- | --- |
| Framework | [Angular](https://angular.dev/) with TypeScript, a single-page app |
| UI | [Tailwind CSS](https://tailwindcss.com/) v4 and [spartan/ui](https://www.spartan.ng/) components, matching the [Figma screens](design/README.md) |
| App logic | Plain TypeScript in `src/core/`, data in `localStorage` | 
| Step and place content | Editable files in `content/steps/` and `content/places/`, checked and turned into data at build time |
| Hosting | [Vercel](https://vercel.com/) | 
| Later backend | A small TypeScript API, for example on [Render](https://render.com/) | 

## Run locally

You need Node.js 22.22.3+ or 24.15+ (required by Angular 22). The repository pins Node.js 24 in `.nvmrc`; with [nvm](https://github.com/nvm-sh/nvm), run `nvm install` once and `nvm use` in each new terminal.

```bash
npm install      # once, and after pulling dependency changes; also activates the commit hook
npm start              # dev server at http://localhost:4200, reloads on save
npm test               # unit tests (Vitest)
npm run build          # production build in dist/agile-m2b/browser
npm run check:content  # check the step and place files in content/ (also runs before start and build)
npm run test:scripts   # tests for the content check
```

Where code goes:

| Folder | What lives there | 
| --- | --- | 
| `src/app/` | Angular components and pages (UI) | 
| `libs/ui/` | spartan/ui components, copied into the repo so we can change them, imported as `@spartan-ng/helm/<name>` | 
| `src/core/` | Checklist logic, answers and progress in `localStorage` | 
| `content/` | Step and place files, and their schemas | 
| `scripts/` | Content check and build step | 

To add another spartan/ui component (see the [list](https://www.spartan.ng/components)), for example a badge:

```bash
npm install --no-save @spartan-ng/cli   # the generator, kept out of package.json because it pulls in Nx
npx ng g @spartan-ng/cli:ui badge       # copies it into libs/ui/ and adds its path to tsconfig.json
```

## Deployment

The [`app` workflow](.github/workflows/app.yml) runs the unit tests and the build on every pull request and every push to `main`. If they pass, it deploys with the Vercel CLI: a pull request gets a preview link (in the workflow summary and the PR's "Deployments"), and a merge to `main` updates the live app at [m2b-agile.vercel.app](https://m2b-agile.vercel.app/). Vercel's own Git integration is switched off in [vercel.json](vercel.json), so deploys never depend on who wrote the commit.

## Edit a step

Every step in the checklist is one JSON file in [`content/steps/`](content/steps/). The file name is the step's id: `tax-code.json` is the step `tax-code`. Changing a step needs no code.

Facts come first: check them against the official sources and note them in [`research/step-facts/`](research/step-facts/). Anything an official source does not confirm stays out of the guide or is marked `unknown`. Point to official pages, and don't name or recommend a company or provider where students have a choice, such as a bank or mobile operator. Naming one is fine only when it is the official way to do the step, like Poste Italiane for the residence permit kit.

| Field | What it means |
| --- | --- |
| `title` | Short action shown on the checklist, for example "Get your tax code" (up to 80 characters) |
| `appliesTo` | Who sees the step: `eu`, `non-eu` or both |
| `optional` | `true` if students can skip it, like the SIM card |
| `startFromHome` | `true` if it can start before travelling; the guide then needs `fromHome`, otherwise `afterArrival` |
| `requires` | Ids of steps that must come first, each `confirmed` or `unknown` (`unknown` is not shown as a firm requirement); `[]` if none |
| `deadline` | `null`, or the number of `workingDays` and what it `countsFrom` (`arrival` or `schengen-entry`) |
| `sources` | Official pages, each with a title and an `https://` link; the first is shown as the main source |
| `lastChecked` | Date the facts were last checked against the sources, as `YYYY-MM-DD` |
| `guide` | What the student reads: `whatItIs`, `bring`, `fromHome` or `afterArrival`, `commonMistakes`, `whatComesNext`. Short items in plain English; in `bring`, add `"optional": true` to items only some students need |
| `passes` | Only in `transport-pass.json`: the passes for the price table, in the order to show them. Each has a `name`, `price` and `period` as shown, an `ageLimit` (`26` for "under 26", `null` if none), `highlight` with the stays (`semester`, `year`) to highlight it for EU (`eu`) and non-EU (`non-eu`) students, and `whoCanGetIt`. An empty list means never, like the Flex Pass. With an age answer, a highlighted U26 pass replaces the passes without an age limit for students under 26, and only passes without an age limit are highlighted for 26 or older. Every stay needs at least one highlighted pass for EU and for non-EU students |
| `walkthrough` | Only in `tax-code.json`: the booking site, field by field (#15). `url` is the page where the booking starts, `lastChecked` the date the walkthrough was last checked against the booking site (apart from the step's own date), `before` what to know before starting, and `items` the fields and choices in the order the site shows them. Each has the `page` (its Italian name with the meaning in brackets), the `label` exactly as the site writes it, its English `meaning`, what to `do`, and optionally a `tip` and an `unknown` (something our sources do not answer, shown as unknown). The guide shows one at a time |

The full rules are in [`content/step.schema.json`](content/step.schema.json).

To make a change:

1. **New step:** copy [`content/templates/step.template.json`](content/templates/step.template.json) to `content/steps/<id>.json` (on GitHub: **Add file** → **Create new file**, then paste the template). Replace every `<...>` placeholder, set `requires` to real step ids or `[]`, and delete the guide section you don't need (`fromHome` or `afterArrival`, depending on `startFromHome`). **Existing step:** open its file.
2. Edit the fields and set `lastChecked` to the day you checked the sources. In VS Code, the `$schema` line at the top gives autocomplete and marks mistakes.
3. Open a pull request. On GitHub this works in the browser: click the pencil icon, edit, then **Commit changes** → **Create a new branch** → **Propose changes**. Use a commit message such as `fix(content): update tax code office hours`, or `feat(content): add sim-card step` for a new step.
4. Check the PR's preview link (see [Deployment](#deployment)) and ask a teammate to review. CI checks every step file and names the file and field if something is missing; to check before you push, run `npm run check:content`. After the merge, the live app updates.

## Add a place

Every place on the map is one JSON file in [`content/places/`](content/places/), or in any folder inside it, such as `content/places/offices/`. The file name is the place's id: `agenzia-entrate-bolzano.json` is the place `agenzia-entrate-bolzano`, so each file name may be used only once, in all folders together. Folders only keep the files tidy: nothing is taken from them, not even the category. An office can list the steps done there, and the guide of each of those steps links to it. Everyday places (unibz buildings, student residences, shops, pharmacies, stations, places to get a bike) list no steps: they show on their own map layer and never as official steps.

As for steps, facts come first: check the address and opening hours against an official source. A fact no source confirms is `null` (or `"unknown"` for `appointment`), and the app shows it as unknown. The directions link is made from the coordinates, so it needs no field.

| Field | What it means |
| --- | --- |
| `name` | Name on the map and in the list, as close to the official name as possible (up to 80 characters) |
| `category` | `office` for an office, such as one where a step is done. For everyday places: `unibz` (university buildings and services), `housing` (student residences), `groceries` (supermarkets and food markets), `shopping` (other shops, for example for household things), `health` (pharmacies, hospitals, doctors), `transport` (train and bus stations, the airport bus) or `bike` (places to rent, buy or repair a bike) |
| `steps` | Ids of the steps done here, for example `["tax-code"]`. Only an `office` lists steps: `[]` for an office where no step is done, and always for everyday places |
| `address` | Street and number, postcode and town, for example `"Piazza Giorgio Ambrosoli 24, 39100 Bolzano"`; `null` if no source confirms it |
| `coordinates` | Where the pin goes: `lat` and `lon` in decimal degrees, for example `{ "lat": 46.4983, "lon": 11.3548 }`. On [openstreetmap.org](https://www.openstreetmap.org/), right-click the place and choose **Show address** to see them. They must be in South Tyrol |
| `openingHours` | `null` if no source gives the hours. Otherwise `appointment`, `days` and, if needed, `notes` (see below) |
| `sources` | Official pages with the address and opening hours, each with a title and an `https://` link; the first is shown as the main source |
| `lastChecked` | Date the facts were last checked against the sources, as `YYYY-MM-DD` |

Opening hours:

- `appointment`: `required` (by appointment only), `possible` (walk in, but booking saves time), `none` (just walk in) or `unknown`.
- `days`: all seven days of the week, `mon` to `sun`. Each day is a list of time slots in order, `[]` if the place is closed that day, or `null` if no source gives that day. A day left out fails the check, so the app never shows a day as closed unless a source says so. A slot has `from` and `to` in 24-hour time, such as `"08:30"`. Add `"by": ["phone"]` to a slot that is by phone only, or `"by": ["phone", "video"]` for phone or video call; leave `by` out for in person.
- `notes`: what the days cannot say, one short line each, such as "Closed on public holidays." or summer hours.

For example, an office that is open on Monday and Tuesday morning, on Wednesday morning and afternoon, on Thursday only by phone or video call, closed at the weekend, and whose Friday hours no source gives:

```json
"days": {
  "mon": [{ "from": "08:30", "to": "13:00" }],
  "tue": [{ "from": "08:30", "to": "13:00" }],
  "wed": [
    { "from": "08:00", "to": "13:00" },
    { "from": "13:30", "to": "15:00" }
  ],
  "thu": [{ "from": "08:30", "to": "13:00", "by": ["phone", "video"] }],
  "fri": null,
  "sat": [],
  "sun": []
}
```

The full rules are in [`content/place.schema.json`](content/place.schema.json).

To add a place, copy [`content/templates/place.template.json`](content/templates/place.template.json) to `content/places/<id>.json` (or into any folder inside `content/places/`), replace every `<...>` placeholder, set `steps` and all seven days, and set `lastChecked` to the day you checked the sources. Then open a pull request as for a step (steps 3 and 4 above), with a commit message such as `feat(content): add agenzia-entrate-bolzano place`. CI checks every place file too: a missing field, a missing or misspelt day, a file name used twice, a step id with no step file, coordinates outside South Tyrol (often `lat` and `lon` the wrong way round), or a time slot that closes before it opens or overlaps the one before it.

## How we work

We work in Scrum with three sprints in five weeks: Sprint 2 is one week, the others two.

| Sprint | Dates | Goal |
| --- | --- | --- |
| 1 | 11 to 25 November | Public app with intake and a personal, ordered checklist built from checked facts ([plan](sprints/sprint-1-plan.md)) |
| 2 | 26 November to 2 December | Mark steps as done and see a personal timeline of the first weeks, tested with students in Bolzano ([plan](sprints/sprint-2-plan.md), [review](sprints/sprint-2-review.md), [retrospective](sprints/sprint-2-retrospective.md)) |
| 3 | 3 to 16 December | Find the places for each step on a map, add deadlines to a calendar and get through the tax code booking page, tested with students in Bolzano ([plan](sprints/sprint-3-plan.md), [review](sprints/sprint-3-review.md), [retrospective](sprints/sprint-3-retrospective.md)) |

- **Backlog and task board:** [M2B Agile Processes](https://github.com/users/adamvalik/projects/1) on GitHub Projects. Stories (label `story`) and their tasks (sub-issues, label `task`) are issues in this repository, with priority (P0 to P2) and estimates in story points on stories; see [CONTRIBUTING.md](CONTRIBUTING.md#issues-and-the-board).
- **Workflow:** Product Backlog → Sprint Backlog → In progress → In review → Ready for acceptance → Done. In review is for tasks with an open pull request; Ready for acceptance is for finished stories waiting for the Product Owner to accept them at the Sprint Review.
- **Definition of Done:** [definition-of-done.md](definition-of-done.md), reviewed at every retrospective.
- **Changes:** every change goes through a pull request; `main` requires one approval from another team member and passing checks, and reviewers are requested automatically. Commit messages follow Conventional Commits, checked locally and in CI. Details, including the few exceptions, in [CONTRIBUTING.md](CONTRIBUTING.md).
- **Testing:** we can test only with students who are already in Bolzano, so value before arrival is checked indirectly.
- **Coordination:** a WhatsApp group for quick questions, GitHub for everything that should last.
- **Meetings:** decisions and next steps from every team meeting go into the [meeting log](sprints/meeting-log.md).

## Team

| Member | Role |
| --- | --- |
| Adam | Team lead, PM, anything that is needed |
| Laurel | Backend, QA |
| Tom | UI/UX |
| Richard | Backend |

## Repository layout

| Path | What it holds |
| --- | --- |
| [src/](src/) | The Angular app (`src/app/`) and plain TypeScript logic (`src/core/`) |
| [content/](content/) | Step and place files, their schemas and templates; see [Edit a step](#edit-a-step) and [Add a place](#add-a-place) |
| [libs/ui/](libs/ui/) | spartan/ui components used by the app |
| [design/](design/README.md) | Link to the Figma file and exported screens |
| [scripts/](scripts/) | Build-time scripts, such as the content check |
| [public/](public/) | Static files served as they are (favicon) |
| [project-context.md](project-context.md) | Team project context (Deliverable 1) |
| [product-vision.md](product-vision.md) | Product Vision (Deliverable 2) |
| [deliverables/](deliverables/) | PDF versions of submitted deliverables |
| [research/](research/) | Desk research, online coding sheet, competitor research, anonymised interview notes |
| [sprints/](sprints/) | Sprint plans, the [meeting log](sprints/meeting-log.md), and later reviews and retrospectives |
| [definition-of-done.md](definition-of-done.md) | Team Definition of Done and its change log |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Commit format and one-time setup |
