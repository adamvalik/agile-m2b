#!/usr/bin/env node
// Checks every step file in content/steps/ against content/step.schema.json (#45),
// and every place file in content/places/ against content/place.schema.json (#130).
//
// Run it with `npm run check:content`. It also runs automatically before
// `npm start` and `npm run build`, and in CI, so a step or place file with a
// missing field (for example no source or no last-checked date) can never be deployed.
//
// On top of the schemas it checks what a schema cannot:
// - the file name is a valid step or place id
// - lastChecked (and a walkthrough's lastChecked) is a real date and not in the future
// - every step in `requires` exists and is not the step itself
// - `requires` has no cycles (a step cannot wait for itself through others)
// - `passes` (#87): each name only once, and every stay has at least one highlighted pass
//   for EU and for non-EU students
// - places (#130): a file name is used only once, also across the folders inside
//   content/places/; only an "office" lists steps (everyday places list none), every
//   step in `steps` exists, the coordinates are in South Tyrol, and the time slots of a
//   day close after they open and are in order without overlaps
//
// checkContent() is exported so the step data build (#44) can reuse it.

import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { basename, join, relative, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';

const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** A box around South Tyrol, where every unibz campus is. */
const REGION = { lat: { min: 46.2, max: 47.1 }, lon: { min: 10.3, max: 12.5 } };

/**
 * Checks all step files in `<contentDir>/steps/` and all place files in `<contentDir>/places/`.
 *
 * @param {object} [options]
 * @param {string} [options.contentDir] Folder that holds the schemas, steps/ and places/.
 * @param {Date} [options.today] Used to reject lastChecked dates in the future.
 * @returns {{ steps: Record<string, object>, places: Record<string, object>, errors: string[], warnings: string[] }}
 *   `steps` and `places` hold the valid files by id. `errors` is empty when everything is fine.
 */
export function checkContent({ contentDir = defaultContentDir(), today = new Date() } = {}) {
  const errors = [];
  const warnings = [];
  const steps = {};
  const places = {};

  const schemaPath = join(contentDir, 'step.schema.json');
  const stepsDir = join(contentDir, 'steps');

  if (!existsSync(schemaPath)) {
    return { steps, places, errors: [`${shown(schemaPath)}: schema file not found`], warnings };
  }
  const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
  const stays = schema.definitions?.stayList?.items?.enum ?? [];
  const statuses = schema.definitions?.pass?.properties?.highlight?.required ?? [];

  if (!existsSync(stepsDir)) {
    warnings.push(`${shown(stepsDir)}: folder not found, so there are no step files to check`);
    return { steps, places, errors, warnings };
  }

  const stepIds = readContentFiles({
    dir: stepsDir,
    kind: 'step',
    example: 'tax-code.json',
    schema,
    schemaFile: 'content/step.schema.json',
    check: (step) => (step.passes ? checkPasses(step.passes, statuses, stays) : []),
    today,
    into: steps,
    errors,
  });
  if (stepIds.length === 0) {
    warnings.push(`${shown(stepsDir)}: no step files yet`);
  }

  // Links between steps can only be checked once every file has been read.
  const ids = new Set(stepIds);
  for (const [id, step] of Object.entries(steps)) {
    step.requires.forEach((link, index) => {
      const where = `${shown(join(stepsDir, `${id}.json`))}: "requires[${index}].step"`;
      if (link.step === id) {
        errors.push(`${where} is "${id}", the step itself`);
      } else if (!ids.has(link.step)) {
        errors.push(
          `${where} is "${link.step}", but there is no file content/steps/${link.step}.json`,
        );
      }
    });
  }

  const cycle = findCycle(steps);
  if (cycle) {
    errors.push(`content/steps: the "requires" links form a loop: ${cycle.join(' -> ')}`);
  }

  // Places are optional: without a content/places/ folder there is simply nothing on the map.
  const placesDir = join(contentDir, 'places');
  if (existsSync(placesDir)) {
    const placeSchemaPath = join(contentDir, 'place.schema.json');
    if (!existsSync(placeSchemaPath)) {
      errors.push(`${shown(placeSchemaPath)}: schema file not found`);
    } else {
      readContentFiles({
        dir: placesDir,
        // Place files may sit in any folders inside places/, only to keep them tidy:
        // nothing (id, category or anything else) is taken from the folders.
        recursive: true,
        kind: 'place',
        example: 'agenzia-entrate-bolzano.json',
        schema: JSON.parse(readFileSync(placeSchemaPath, 'utf8')),
        schemaFile: 'content/place.schema.json',
        check: (place) => checkPlace(place, ids),
        today,
        into: places,
        errors,
      });
    }
  }

  return { steps, places, errors, warnings };
}

/**
 * Reads and checks every .json file in `dir`, and with `recursive` also in the folders inside
 * it. The id is always the file name without .json, whatever folder the file is in. Valid
 * files go into `into` by id, problems into `errors`. Returns the ids of all files read,
 * valid or not.
 */
function readContentFiles({
  dir,
  recursive = false,
  kind,
  example,
  schema,
  schemaFile,
  check,
  today,
  into,
  errors,
}) {
  const validate = new Ajv({ allErrors: true }).compile(schema);
  const paths = readdirSync(dir, { recursive, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
    .map((entry) => join(entry.parentPath, entry.name))
    .sort();
  const seen = new Map(); // id -> where the first file with that id is

  for (const path of paths) {
    const where = shown(path);
    const name = basename(path);
    const id = name.slice(0, -'.json'.length);
    const fileErrors = [];

    if (!ID_PATTERN.test(id)) {
      fileErrors.push(
        `file name "${name}" is not a valid ${kind} id: use lowercase words joined by hyphens, for example ${example}`,
      );
    }
    if (seen.has(id)) {
      fileErrors.push(
        `file name "${name}" is also used by ${seen.get(id)}: the file name is the ${kind} id, so it must be unique across all folders`,
      );
    } else {
      seen.set(id, where);
    }

    let data;
    try {
      data = JSON.parse(readFileSync(path, 'utf8'));
    } catch (error) {
      errors.push(`${where}: not valid JSON (${error.message})`);
      continue;
    }

    if (!validate(data)) {
      fileErrors.push(...describeSchemaErrors(validate.errors, schemaFile));
    } else {
      fileErrors.push(...check(data));
    }

    if (typeof data?.lastChecked === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.lastChecked)) {
      const problem = checkDate(data.lastChecked, today);
      if (problem) fileErrors.push(`"lastChecked" ${problem}`);
    }
    const walkthroughChecked = data?.walkthrough?.lastChecked;
    if (typeof walkthroughChecked === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(walkthroughChecked)) {
      const problem = checkDate(walkthroughChecked, today);
      if (problem) fileErrors.push(`"walkthrough.lastChecked" ${problem}`);
    }

    if (fileErrors.length > 0) {
      errors.push(...unique(fileErrors).map((message) => `${where}: ${message}`));
    } else {
      into[id] = data;
    }
  }

  return [...seen.keys()];
}

/** Turns Ajv errors into short messages that name the field. */
export function describeSchemaErrors(ajvErrors = [], schemaFile = 'content/step.schema.json') {
  const messages = [];
  for (const error of ajvErrors) {
    const field = fieldName(error.instancePath);
    switch (error.keyword) {
      case 'required': {
        const missing = error.params.missingProperty;
        const full = field ? `${field}.${missing}` : missing;
        // Every day must be there, so a closed day is never just assumed.
        const hint =
          field === 'openingHours.days'
            ? ' (write [] if the place is closed that day, or null if no source gives it)'
            : '';
        messages.push(`missing required field "${full}"${hint}`);
        break;
      }
      case 'additionalProperties':
        messages.push(
          `unknown field "${field ? `${field}.` : ''}${error.params.additionalProperty}" (check the spelling against ${schemaFile})`,
        );
        break;
      case 'minItems':
        messages.push(`"${field}" must have at least ${error.params.limit} item(s)`);
        break;
      case 'uniqueItems':
        messages.push(`"${field}" lists the same item twice`);
        break;
      case 'minLength':
        messages.push(`"${field}" must not be empty`);
        break;
      case 'maxLength':
        messages.push(`"${field}" must be at most ${error.params.limit} characters`);
        break;
      case 'type':
        // A field that may be null has two types, for example "string or null".
        messages.push(
          `"${field}" must be of type ${String(error.params.type).replaceAll(',', ' or ')}`,
        );
        break;
      case 'enum':
        messages.push(`"${field}" must be one of: ${error.params.allowedValues.join(', ')}`);
        break;
      case 'pattern':
        messages.push(`"${field}" ${patternHint(field)}`);
        break;
      case 'if':
        // Reported through the "required" error that comes with it.
        break;
      default:
        messages.push(`"${field || '(file)'}" ${error.message}`);
    }
  }
  return messages;
}

function fieldName(instancePath) {
  // "/sources/0/url" -> "sources[0].url"
  return instancePath
    .split('/')
    .filter(Boolean)
    .map((part) => (/^\d+$/.test(part) ? `[${part}]` : `.${part}`))
    .join('')
    .replace(/^\./, '');
}

function patternHint(field) {
  if (field === 'lastChecked' || field.endsWith('.lastChecked')) {
    return 'must be a date written as YYYY-MM-DD';
  }
  if (field.endsWith('.url')) return 'must be a full link starting with https://';
  if (field.endsWith('.step') || /^steps\[\d+\]$/.test(field)) {
    return 'must be a step id: lowercase words joined by hyphens';
  }
  if (field.endsWith('.from') || field.endsWith('.to')) {
    return 'must be a time written as HH:MM in 24-hour time, for example 08:30';
  }
  return 'has the wrong format';
}

function checkDate(value, today) {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const real =
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  if (!real) return `is "${value}", which is not a real date`;

  const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  // One day of slack, so a date written in a time zone ahead of UTC still passes.
  if (date.getTime() > todayUtc + 24 * 60 * 60 * 1000) {
    return `is "${value}", which is in the future`;
  }
  return null;
}

function checkPasses(passes, statuses, stays) {
  const problems = [];
  const names = new Set();
  passes.forEach((pass, index) => {
    if (names.has(pass.name)) {
      problems.push(
        `"passes[${index}].name" is "${pass.name}", which an earlier pass already uses`,
      );
    }
    names.add(pass.name);
  });
  for (const status of statuses) {
    for (const stay of stays) {
      if (!passes.some((pass) => pass.highlight[status].includes(stay))) {
        problems.push(
          `"passes": no pass has "${stay}" in "highlight.${status}", so nothing would be highlighted for that stay`,
        );
      }
    }
  }
  return problems;
}

function checkPlace(place, stepIds) {
  const problems = [];

  if (place.category !== 'office' && place.steps.length > 0) {
    problems.push(
      `"steps" must be [] for a "${place.category}" place: only "office" places belong to steps`,
    );
  }
  place.steps.forEach((id, index) => {
    if (!stepIds.has(id)) {
      problems.push(`"steps[${index}]" is "${id}", but there is no file content/steps/${id}.json`);
    }
  });

  const { lat, lon } = place.coordinates;
  if (
    lat < REGION.lat.min ||
    lat > REGION.lat.max ||
    lon < REGION.lon.min ||
    lon > REGION.lon.max
  ) {
    problems.push(
      `"coordinates" (lat ${lat}, lon ${lon}) is outside South Tyrol: check that lat and lon are not the wrong way round`,
    );
  }

  for (const [day, slots] of Object.entries(place.openingHours?.days ?? {})) {
    (slots ?? []).forEach((slot, index) => {
      const field = `openingHours.days.${day}[${index}]`;
      if (slot.to <= slot.from) {
        problems.push(
          `"${field}" closes at ${slot.to}, which is not later than it opens (${slot.from})`,
        );
      }
      const previous = slots[index - 1];
      if (previous && slot.from < previous.to) {
        problems.push(
          `"${field}" opens at ${slot.from}, before the slot before it closes (${previous.to}): list the slots in time order, without overlaps`,
        );
      }
    });
  }

  return problems;
}

function findCycle(steps) {
  const state = {}; // undefined = not visited, 1 = on the current path, 2 = done
  const path = [];

  const visit = (id) => {
    if (state[id] === 2 || !steps[id]) return null;
    if (state[id] === 1) return [...path.slice(path.indexOf(id)), id];
    state[id] = 1;
    path.push(id);
    for (const link of steps[id].requires) {
      if (link.step === id) continue; // reported separately
      const cycle = visit(link.step);
      if (cycle) return cycle;
    }
    path.pop();
    state[id] = 2;
    return null;
  };

  for (const id of Object.keys(steps).sort()) {
    const cycle = visit(id);
    if (cycle) return cycle;
  }
  return null;
}

function shown(path) {
  return relative(process.cwd(), path) || path;
}

function unique(list) {
  return [...new Set(list)];
}

function defaultContentDir() {
  return resolve(dirname(fileURLToPath(import.meta.url)), '..', 'content');
}

// Run as a command: print the result and exit with 1 if anything is wrong.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { steps, places, errors, warnings } = checkContent();
  for (const warning of warnings) console.warn(`Warning: ${warning}`);
  if (errors.length > 0) {
    console.error(`Content check failed with ${errors.length} problem(s):`);
    for (const error of errors) console.error(`  - ${error}`);
    process.exit(1);
  }
  const stepCount = Object.keys(steps).length;
  const placeCount = Object.keys(places).length;
  console.log(
    `Content check passed: ${stepCount} step file(s) in content/steps, ${placeCount} place file(s) in content/places.`,
  );
}
