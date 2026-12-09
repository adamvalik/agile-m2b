# scripts

Node.js scripts that run outside the app, for example before the build.

## Content check (`check-content.mjs`, #45, #130)

Checks every step file in `content/steps/` against [content/step.schema.json](../content/step.schema.json), and every place file in `content/places/` against [content/place.schema.json](../content/place.schema.json), and stops with the file and field name when something is wrong.

```bash
npm run check:content   # check the step and place files
npm run test:scripts    # run the tests for the check
```

It runs automatically:

- before `npm start`, `npm test` and `npm run build`, as the first part of the data build below, so a broken step or place file also stops the Vercel build
- in CI, as the "Step content check" step of the [`app` workflow](../.github/workflows/app.yml), on every pull request and every push to `main`

What it checks in step files:

| Check | Example message |
| --- | --- |
| Every field the schema requires is there, including a source and a last-checked date | `content/steps/tax-code.json: missing required field "sources"` |
| Lists that must not be empty have at least one item | `content/steps/tax-code.json: "sources" must have at least 1 item` |
| Formats: links start with `https://`, dates are `YYYY-MM-DD`, ids are lowercase with hyphens | `content/steps/tax-code.json: "lastChecked" must be a date written as YYYY-MM-DD` |
| `lastChecked` is a real date and not in the future | `content/steps/tax-code.json: "lastChecked" is "2026-02-30", which is not a real date` |
| No misspelt or unknown fields | `content/steps/tax-code.json: unknown field "lastchecked"` |
| The file name is a valid step id | `content/steps/Tax_Code.json: file name "Tax_Code.json" is not a valid step id` |
| Every step in `requires` has its own file, and is not the step itself | `content/steps/transport-pass.json: "requires[0].step" is "tax-cod", but there is no file content/steps/tax-cod.json` |
| `requires` links do not form a loop | `content/steps: the "requires" links form a loop: residence-permit -> tax-code -> residence-permit` |
| Each pass in `passes` has a name, price, period, age limit, the stays to highlight it for (EU and non-EU) and who can get it | `content/steps/transport-pass.json: missing required field "passes[0].ageLimit"` |
| Pass names are not used twice | `content/steps/transport-pass.json: "passes[1].name" is "Flex Pass", which an earlier pass already uses` |
| Every stay has at least one highlighted pass for EU and for non-EU students, so the price table always highlights something | `content/steps/transport-pass.json: "passes": no pass has "semester" in "highlight.non-eu", so nothing would be highlighted for that stay` |
| The booking `walkthrough` has a link, its own last-checked date (a real date, not in the future), what to know before starting, and at least one field, each with its page, label, meaning and what to do | `content/steps/tax-code.json: missing required field "walkthrough.items[0].do"` |

What it checks in place files (#130), on top of the same checks for required fields, formats, `lastChecked`, unknown fields and the file name:

| Check | Example message |
| --- | --- |
| Every field is there, also when its value is unknown (`null`) | `content/places/agenzia-entrate-bolzano.json: missing required field "coordinates"` |
| All seven days `mon` to `sun` are there, `[]` if closed and `null` if unknown, so a closed day is never just assumed | `content/places/agenzia-entrate-bolzano.json: missing required field "openingHours.days.sat" (write [] if the place is closed that day, or null if no source gives it)` |
| A misspelt day fails | `content/places/agenzia-entrate-bolzano.json: unknown field "openingHours.days.sta" (check the spelling against content/place.schema.json)` |
| A file name is used only once, also across folders, since it is the place's id | `content/places/bressanone/agenzia-entrate.json: file name "agenzia-entrate.json" is also used by content/places/bolzano/agenzia-entrate.json: the file name is the place id, so it must be unique across all folders` |
| Everyday places list no steps, so they are never shown as official steps | `content/places/a-shop.json: "steps" must be [] for a "shopping" place: only "office" places belong to steps` |
| Every step in `steps` has its own file | `content/places/agenzia-entrate-bolzano.json: "steps[0]" is "tax-cod", but there is no file content/steps/tax-cod.json` |
| The coordinates are in South Tyrol, which catches `lat` and `lon` the wrong way round | `content/places/agenzia-entrate-bolzano.json: "coordinates" (lat 11.3548, lon 46.4983) is outside South Tyrol: check that lat and lon are not the wrong way round` |
| Times are `HH:MM` in 24-hour time | `content/places/agenzia-entrate-bolzano.json: "openingHours.days.mon[0].from" must be a time written as HH:MM in 24-hour time, for example 08:30` |
| A time slot closes after it opens | `content/places/agenzia-entrate-bolzano.json: "openingHours.days.tue[0]" closes at 08:30, which is not later than it opens (13:00)` |
| The slots of a day are in time order and do not overlap | `content/places/agenzia-entrate-bolzano.json: "openingHours.days.wed[1]" opens at 12:00, before the slot before it closes (13:00): list the slots in time order, without overlaps` |

An empty or missing `content/steps/` folder only prints a warning, so the build keeps working until the first step files arrive (#50). Places are optional: a missing or empty `content/places/` folder passes with no warning, and the map simply has no places. Place files can be in any folders inside `content/places/`; nothing is taken from the folder names. Step files are read only from `content/steps/` itself. Files in `content/templates/` are not checked.

`checkContent()` is exported, so the data build (#44) can reuse it instead of reading the files a second time.

## Step and place data build (`build-steps.mjs`, #44, #130)

Turns the step and place files into the data the app shows, so editing and merging a step or place file updates the deployed app with no code change.

```bash
npm run build:steps     # check the files, then write src/core/steps.generated.ts and src/core/places.generated.ts
```

It runs the content check first and writes nothing if any step or place file is wrong. Otherwise it writes:

- `src/core/steps.generated.ts`: every step with its `id` (the file name), sorted by id, without the `$schema` line, typed as `Step` from [src/core/step.ts](../src/core/step.ts) so the TypeScript build checks the data once more
- `src/core/places.generated.ts`: the same for every place, from all folders inside `content/places/`, typed as `Place` from [src/core/place.ts](../src/core/place.ts); an empty list if there are no place files. The days of the opening hours are written Monday first, whatever their order in the file

It runs automatically before `npm start`, `npm test`, `npm run watch` and `npm run build` (npm `pre` scripts), so Vercel and CI always build from the current files. The generated files are not committed (they are in `.gitignore`). `ng serve` does not watch `content/`: after editing a step or place file, restart `npm start` to see the change.

App code reads the steps through `loadSteps()` in [src/core/steps.ts](../src/core/steps.ts), or `inject(STEPS)` in a component ([src/app/steps.ts](../src/app/steps.ts)). The page `/steps` lists every loaded step with its main source and last-checked date. Places come from `loadPlaces()` in [src/core/places.ts](../src/core/places.ts).
