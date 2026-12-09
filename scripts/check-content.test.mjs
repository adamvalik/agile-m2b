// Tests for the content check of step files (#45) and place files (#130).
// Run with `npm run test:scripts`.
//
// Each test writes step and place files into a temporary content folder next to a
// copy of the real schemas, so the tests always use the current schemas.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkContent } from './check-content.mjs';

const realContent = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'content');
const realSchema = join(realContent, 'step.schema.json');
const realPlaceSchema = join(realContent, 'place.schema.json');
const today = new Date('2026-11-17T12:00:00Z');

function validStep(overrides = {}) {
  return {
    title: 'Get your tax code',
    appliesTo: ['eu', 'non-eu'],
    optional: false,
    startFromHome: true,
    requires: [],
    deadline: null,
    sources: [{ title: 'Agenzia delle Entrate', url: 'https://www.agenziaentrate.gov.it/' }],
    lastChecked: '2026-11-17',
    guide: {
      whatItIs: ['The tax code identifies you in Italy.'],
      bring: [{ text: 'Passport or ID card' }],
      fromHome: ['Ask the Italian consulate.'],
      commonMistakes: ['Going to the office without an appointment.'],
      whatComesNext: ['Order the transport pass.'],
    },
    ...overrides,
  };
}

function without(object, key) {
  const copy = { ...object };
  delete copy[key];
  return copy;
}

/**
 * Creates a content folder with the given step files ({ "tax-code.json": object or raw string })
 * and, if `places` is given, a places/ folder with those place files and the place schema.
 */
function contentWith(files, places, { placeSchema = true } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'content-check-'));
  copyFileSync(realSchema, join(dir, 'step.schema.json'));
  writeFiles(join(dir, 'steps'), files);
  if (places) {
    if (placeSchema) copyFileSync(realPlaceSchema, join(dir, 'place.schema.json'));
    writeFiles(join(dir, 'places'), places);
  }
  return dir;
}

/** Writes the files; a name such as "health/pharmacy.json" puts the file in a subfolder. */
function writeFiles(folder, files) {
  mkdirSync(folder);
  for (const [name, content] of Object.entries(files)) {
    const text = typeof content === 'string' ? content : JSON.stringify(content, null, 2);
    const path = join(folder, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
}

function run(files, places, options) {
  const dir = contentWith(files, places, options);
  try {
    return checkContent({ contentDir: dir, today });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function assertError(result, ...parts) {
  const found = result.errors.some((error) => parts.every((part) => error.includes(part)));
  assert.ok(
    found,
    `expected an error containing ${JSON.stringify(parts)}, got:\n${result.errors.join('\n')}`,
  );
}

test('a complete step file passes', () => {
  const result = run({ 'tax-code.json': validStep() });
  assert.deepEqual(result.errors, []);
  assert.deepEqual(Object.keys(result.steps), ['tax-code']);
});

test('the template shape with requires and a deadline passes', () => {
  const result = run({
    'tax-code.json': validStep(),
    'residence-permit.json': validStep({
      title: 'Request your residence permit',
      appliesTo: ['non-eu'],
      startFromHome: false,
      deadline: { workingDays: 8, countsFrom: 'arrival' },
      guide: {
        ...without(validStep().guide, 'fromHome'),
        afterArrival: ['Go to the post office.'],
      },
    }),
    'transport-pass.json': validStep({
      requires: [
        { step: 'tax-code', status: 'confirmed' },
        { step: 'residence-permit', status: 'unknown' },
      ],
    }),
  });
  assert.deepEqual(result.errors, []);
  assert.equal(Object.keys(result.steps).length, 3);
});

test('fails when a step has no sources field', () => {
  const result = run({ 'tax-code.json': without(validStep(), 'sources') });
  assertError(result, 'tax-code.json', 'missing required field "sources"');
  assert.deepEqual(result.steps, {});
});

test('fails when sources is an empty list', () => {
  const result = run({ 'tax-code.json': validStep({ sources: [] }) });
  assertError(result, 'tax-code.json', '"sources" must have at least 1 item');
});

test('fails when a source has no link', () => {
  const result = run({
    'tax-code.json': validStep({ sources: [{ title: 'Agenzia delle Entrate' }] }),
  });
  assertError(result, 'missing required field "sources[0].url"');
});

test('fails when a source link is not https', () => {
  const result = run({
    'tax-code.json': validStep({ sources: [{ title: 'Agenzia', url: 'http://example.org' }] }),
  });
  assertError(result, '"sources[0].url" must be a full link starting with https://');
});

test('fails when a step has no last-checked date', () => {
  const result = run({ 'tax-code.json': without(validStep(), 'lastChecked') });
  assertError(result, 'tax-code.json', 'missing required field "lastChecked"');
});

test('fails when the last-checked date has the wrong format', () => {
  const result = run({ 'tax-code.json': validStep({ lastChecked: '17.11.2026' }) });
  assertError(result, '"lastChecked" must be a date written as YYYY-MM-DD');
});

test('fails when the last-checked date does not exist', () => {
  const result = run({ 'tax-code.json': validStep({ lastChecked: '2026-02-30' }) });
  assertError(result, '"lastChecked" is "2026-02-30", which is not a real date');
});

test('fails when the last-checked date is in the future', () => {
  const result = run({ 'tax-code.json': validStep({ lastChecked: '2027-01-01' }) });
  assertError(result, '"lastChecked" is "2027-01-01", which is in the future');
});

test('names every missing field, not only the first', () => {
  const result = run({ 'tax-code.json': without(without(validStep(), 'sources'), 'lastChecked') });
  assertError(result, '"sources"');
  assertError(result, '"lastChecked"');
});

test('fails when the guide section required by startFromHome is missing', () => {
  const result = run({
    'tax-code.json': validStep({ guide: without(validStep().guide, 'fromHome') }),
  });
  assertError(result, 'missing required field "guide.fromHome"');
});

test('fails on a misspelt field', () => {
  const result = run({ 'tax-code.json': { ...validStep(), lastchecked: '2026-11-17' } });
  assertError(result, 'unknown field "lastchecked"');
});

test('fails on a wrong enum value', () => {
  const result = run({ 'tax-code.json': validStep({ appliesTo: ['EU'] }) });
  assertError(result, '"appliesTo[0]" must be one of: eu, non-eu');
});

test('fails when a file is not valid JSON', () => {
  const result = run({ 'tax-code.json': '{ "title": "Get your tax code", }' });
  assertError(result, 'tax-code.json', 'not valid JSON');
});

test('fails when the file name is not a valid step id', () => {
  const result = run({ 'Tax_Code.json': validStep() });
  assertError(result, 'Tax_Code.json', 'not a valid step id');
});

test('fails when requires points to a step that does not exist', () => {
  const result = run({
    'transport-pass.json': validStep({ requires: [{ step: 'tax-cod', status: 'confirmed' }] }),
  });
  assertError(
    result,
    'transport-pass.json',
    '"requires[0].step" is "tax-cod"',
    'no file content/steps/tax-cod.json',
  );
});

test('fails when a step requires itself', () => {
  const result = run({
    'tax-code.json': validStep({ requires: [{ step: 'tax-code', status: 'confirmed' }] }),
  });
  assertError(result, '"requires[0].step" is "tax-code", the step itself');
});

test('fails when requires links form a loop', () => {
  const result = run({
    'tax-code.json': validStep({ requires: [{ step: 'residence-permit', status: 'unknown' }] }),
    'residence-permit.json': validStep({ requires: [{ step: 'tax-code', status: 'confirmed' }] }),
  });
  assertError(result, 'loop', 'residence-permit -> tax-code -> residence-permit');
});

test('only the broken file is left out of the result', () => {
  const result = run({
    'tax-code.json': validStep(),
    'sim-card.json': without(validStep(), 'sources'),
  });
  assert.deepEqual(Object.keys(result.steps), ['tax-code']);
  assert.equal(result.errors.length, 1);
});

test('an empty steps folder passes with a warning', () => {
  const result = run({});
  assert.deepEqual(result.errors, []);
  assert.match(result.warnings.join('\n'), /no step files yet/);
});

test('ignores files that are not JSON', () => {
  const result = run({ 'tax-code.json': validStep(), 'notes.md': '# notes' });
  assert.deepEqual(result.errors, []);
});

function pass(overrides = {}) {
  return {
    name: 'Fix30 Pass',
    price: '€39',
    period: '30 days from the day it is issued',
    ageLimit: null,
    highlight: { eu: ['semester', 'year'], 'non-eu': ['semester', 'year'] },
    whoCanGetIt: 'Anyone with an Italian tax code.',
    ...overrides,
  };
}

test('a step with a highlighted pass for every status and stay passes', () => {
  const result = run({
    'transport-pass.json': validStep({
      passes: [
        pass({
          name: 'U26 Fix30 Pass',
          ageLimit: 26,
          highlight: { eu: ['semester'], 'non-eu': [] },
        }),
        pass({ name: 'Fix30 Pass', highlight: { eu: ['year'], 'non-eu': ['semester', 'year'] } }),
        pass({ name: 'Flex Pass', highlight: { eu: [], 'non-eu': [] } }),
      ],
    }),
  });
  assert.deepEqual(result.errors, []);
});

test('fails when passes is an empty list', () => {
  const result = run({ 'transport-pass.json': validStep({ passes: [] }) });
  assertError(result, '"passes" must have at least 1 item');
});

test('fails when a pass has no age limit', () => {
  const result = run({
    'transport-pass.json': validStep({ passes: [without(pass(), 'ageLimit')] }),
  });
  assertError(result, 'transport-pass.json', 'missing required field "passes[0].ageLimit"');
});

test('fails when a pass is highlighted for an unknown stay', () => {
  const result = run({
    'transport-pass.json': validStep({
      passes: [pass({ highlight: { eu: ['month'], 'non-eu': ['semester', 'year'] } })],
    }),
  });
  assertError(result, '"passes[0].highlight.eu[0]" must be one of: semester, year');
});

test('fails when a pass has no list for non-EU students', () => {
  const result = run({
    'transport-pass.json': validStep({
      passes: [pass({ highlight: { eu: ['semester', 'year'] } })],
    }),
  });
  assertError(result, 'missing required field "passes[0].highlight.non-eu"');
});

test('fails when two passes have the same name', () => {
  const result = run({ 'transport-pass.json': validStep({ passes: [pass(), pass()] }) });
  assertError(result, '"passes[1].name" is "Fix30 Pass", which an earlier pass already uses');
});

test('fails when no pass is highlighted for a stay', () => {
  const result = run({
    'transport-pass.json': validStep({
      passes: [pass({ highlight: { eu: ['semester', 'year'], 'non-eu': ['year'] } })],
    }),
  });
  assertError(result, '"passes": no pass has "semester" in "highlight.non-eu"');
  assert.deepEqual(result.steps, {});
});

// Places (#130)

function walkthrough(item = {}) {
  return {
    url: 'https://www.agenziaentrate.gov.it/portale/prenota-un-appuntamento',
    lastChecked: '2026-11-17',
    before: ['The booking site is in Italian only.'],
    items: [
      {
        page: 'Scelta servizio (choose the service)',
        label: 'Prima richiesta di codice fiscale',
        meaning: 'first request for a tax code',
        do: 'Tick it.',
        ...item,
      },
    ],
  };
}

test('a step with a booking walkthrough passes', () => {
  const result = run({
    'tax-code.json': validStep({
      walkthrough: walkthrough({ tip: 'A tip.', unknown: 'Something unknown.' }),
    }),
  });
  assert.deepEqual(result.errors, []);
});

test('fails when a walkthrough has no fields', () => {
  const result = run({
    'tax-code.json': validStep({ walkthrough: { ...walkthrough(), items: [] } }),
  });
  assertError(result, '"walkthrough.items" must have at least 1 item');
});

test('fails when a walkthrough field does not say what to do', () => {
  const result = run({
    'tax-code.json': validStep({
      walkthrough: { ...walkthrough(), items: [without(walkthrough().items[0], 'do')] },
    }),
  });
  assertError(result, 'missing required field "walkthrough.items[0].do"');
});

test('fails when a walkthrough has no last-checked date', () => {
  const result = run({
    'tax-code.json': validStep({ walkthrough: without(walkthrough(), 'lastChecked') }),
  });
  assertError(result, 'missing required field "walkthrough.lastChecked"');
});

test('fails when the walkthrough last-checked date is not YYYY-MM-DD', () => {
  const result = run({
    'tax-code.json': validStep({ walkthrough: { ...walkthrough(), lastChecked: '5.12.2026' } }),
  });
  assertError(result, '"walkthrough.lastChecked" must be a date written as YYYY-MM-DD');
});

test('fails when the walkthrough last-checked date is in the future', () => {
  const result = run({
    'tax-code.json': validStep({ walkthrough: { ...walkthrough(), lastChecked: '2027-01-01' } }),
  });
  assertError(result, '"walkthrough.lastChecked" is "2027-01-01", which is in the future');
});

test('fails when the walkthrough link is not https', () => {
  const result = run({
    'tax-code.json': validStep({ walkthrough: { ...walkthrough(), url: 'http://example.org' } }),
  });
  assertError(result, '"walkthrough.url" must be a full link starting with https://');
});

function slot(from, to, extra = {}) {
  return { from, to, ...extra };
}

function validPlace(overrides = {}) {
  return {
    name: 'Agenzia delle Entrate, Bolzano office',
    category: 'office',
    steps: ['tax-code'],
    address: 'Piazza Giorgio Ambrosoli 24, 39100 Bolzano',
    coordinates: { lat: 46.4983, lon: 11.3548 },
    openingHours: {
      appointment: 'required',
      days: {
        mon: [slot('08:30', '13:00')],
        tue: [slot('08:30', '13:00')],
        wed: [slot('08:00', '13:00'), slot('13:30', '15:00')],
        thu: [slot('08:30', '13:00', { by: ['phone', 'video'] })],
        fri: [slot('08:30', '13:00')],
        sat: [],
        sun: [],
      },
    },
    sources: [{ title: 'Agenzia delle Entrate', url: 'https://www.agenziaentrate.gov.it/' }],
    lastChecked: '2026-11-17',
    ...overrides,
  };
}

function withDays(days) {
  const hours = validPlace().openingHours;
  return validPlace({ openingHours: { ...hours, days: { ...hours.days, ...days } } });
}

/** Checks the given place files next to a valid tax-code step. */
function runPlaces(places, options) {
  return run({ 'tax-code.json': validStep() }, places, options);
}

test('a complete place file passes', () => {
  const result = runPlaces({ 'agenzia-entrate-bolzano.json': validPlace() });
  assert.deepEqual(result.errors, []);
  assert.deepEqual(Object.keys(result.places), ['agenzia-entrate-bolzano']);
});

test('no places folder passes with no places and no warning', () => {
  const result = run({ 'tax-code.json': validStep() });
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.places, {});
  assert.deepEqual(result.warnings, []);
});

test('an empty places folder passes', () => {
  const result = runPlaces({});
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.places, {});
});

test('unknown facts written as null or "unknown" pass', () => {
  const result = runPlaces({
    'no-address.json': validPlace({ address: null, openingHours: null }),
    'one-day-unknown.json': validPlace({
      openingHours: {
        ...withDays({ fri: null }).openingHours,
        appointment: 'unknown',
        notes: ['Closed on public holidays.'],
      },
    }),
  });
  assert.deepEqual(result.errors, []);
  assert.equal(Object.keys(result.places).length, 2);
});

for (const field of [
  'name',
  'category',
  'steps',
  'address',
  'coordinates',
  'openingHours',
  'sources',
  'lastChecked',
]) {
  test(`fails when a place has no ${field} field`, () => {
    const result = runPlaces({ 'agenzia-entrate-bolzano.json': without(validPlace(), field) });
    assertError(result, 'agenzia-entrate-bolzano.json', `missing required field "${field}"`);
    assert.deepEqual(result.places, {});
  });
}

test('fails on a day left out, so a closed day is never just assumed', () => {
  const place = validPlace();
  const days = without(place.openingHours.days, 'sat');
  const result = runPlaces({
    'agenzia-entrate-bolzano.json': validPlace({ openingHours: { ...place.openingHours, days } }),
  });
  assertError(
    result,
    'missing required field "openingHours.days.sat" (write [] if the place is closed that day, or null if no source gives it)',
  );
});

test('a day that no source gives passes as null', () => {
  const result = runPlaces({ 'agenzia-entrate-bolzano.json': withDays({ fri: null }) });
  assert.deepEqual(result.errors, []);
});

test('fails on a misspelt day', () => {
  const result = runPlaces({ 'agenzia-entrate-bolzano.json': withDays({ sta: [] }) });
  assertError(result, 'unknown field "openingHours.days.sta"');
});

test('fails when the opening hours have no appointment field', () => {
  const result = runPlaces({
    'agenzia-entrate-bolzano.json': validPlace({
      openingHours: without(validPlace().openingHours, 'appointment'),
    }),
  });
  assertError(result, 'missing required field "openingHours.appointment"');
});

test('fails when the coordinates have no longitude', () => {
  const result = runPlaces({
    'agenzia-entrate-bolzano.json': validPlace({ coordinates: { lat: 46.4983 } }),
  });
  assertError(result, 'missing required field "coordinates.lon"');
});

test('fails when a place has no sources', () => {
  const result = runPlaces({ 'agenzia-entrate-bolzano.json': validPlace({ sources: [] }) });
  assertError(result, '"sources" must have at least 1 item');
});

test('fails on a misspelt place field and names the place schema', () => {
  const result = runPlaces({
    'agenzia-entrate-bolzano.json': { ...without(validPlace(), 'address'), adress: 'Via' },
  });
  assertError(
    result,
    'unknown field "adress" (check the spelling against content/place.schema.json)',
  );
});

test('fails on an unknown category', () => {
  const result = runPlaces({ 'agenzia-entrate-bolzano.json': validPlace({ category: 'shop' }) });
  assertError(
    result,
    '"category" must be one of: office, unibz, housing, groceries, shopping, health, transport, bike',
  );
});

test('fails when the address is not text or null', () => {
  const result = runPlaces({ 'agenzia-entrate-bolzano.json': validPlace({ address: 24 }) });
  assertError(result, '"address" must be of type string or null');
});

test('an office with no steps passes', () => {
  const result = runPlaces({
    'comune-bolzano.json': validPlace({ name: 'Comune di Bolzano', steps: [] }),
  });
  assert.deepEqual(result.errors, []);
  assert.deepEqual(Object.keys(result.places), ['comune-bolzano']);
});

const everyday = ['unibz', 'housing', 'groceries', 'shopping', 'health', 'transport', 'bike'];

test('a place of every everyday category with no steps passes', () => {
  const places = Object.fromEntries(
    everyday.map((category) => [`a-${category}.json`, validPlace({ category, steps: [] })]),
  );
  const result = runPlaces(places);
  assert.deepEqual(result.errors, []);
  assert.equal(Object.keys(result.places).length, everyday.length);
});

test('fails when an everyday place lists a step', () => {
  const result = runPlaces({ 'a-shop.json': validPlace({ category: 'shopping' }) });
  assertError(result, '"steps" must be [] for a "shopping" place');
});

test('fails when a place lists a step that does not exist', () => {
  const result = runPlaces({ 'agenzia-entrate-bolzano.json': validPlace({ steps: ['tax-cod'] }) });
  assertError(
    result,
    'agenzia-entrate-bolzano.json',
    '"steps[0]" is "tax-cod", but there is no file content/steps/tax-cod.json',
  );
  assert.deepEqual(result.places, {});
});

test('fails when a place lists the same step twice', () => {
  const result = runPlaces({
    'agenzia-entrate-bolzano.json': validPlace({ steps: ['tax-code', 'tax-code'] }),
  });
  assertError(result, '"steps" lists the same item twice');
});

test('fails when a step id in steps has the wrong format', () => {
  const result = runPlaces({ 'agenzia-entrate-bolzano.json': validPlace({ steps: ['Tax Code'] }) });
  assertError(result, '"steps[0]" must be a step id');
});

test('fails when lat and lon are the wrong way round', () => {
  const result = runPlaces({
    'agenzia-entrate-bolzano.json': validPlace({ coordinates: { lat: 11.3548, lon: 46.4983 } }),
  });
  assertError(result, '"coordinates" (lat 11.3548, lon 46.4983) is outside South Tyrol');
});

test('fails when a time is not written as HH:MM', () => {
  const result = runPlaces({
    'agenzia-entrate-bolzano.json': withDays({ mon: [slot('8.30', '13:00')] }),
  });
  assertError(result, '"openingHours.days.mon[0].from" must be a time written as HH:MM');
});

test('fails when a slot closes before it opens', () => {
  const result = runPlaces({
    'agenzia-entrate-bolzano.json': withDays({ tue: [slot('13:00', '08:30')] }),
  });
  assertError(
    result,
    '"openingHours.days.tue[0]" closes at 08:30, which is not later than it opens (13:00)',
  );
});

test('fails when slots overlap or are out of order', () => {
  const result = runPlaces({
    'agenzia-entrate-bolzano.json': withDays({
      wed: [slot('08:30', '13:00'), slot('12:00', '15:00')],
    }),
  });
  assertError(
    result,
    '"openingHours.days.wed[1]" opens at 12:00, before the slot before it closes (13:00)',
  );
});

test('slots that meet without a break pass', () => {
  const result = runPlaces({
    'agenzia-entrate-bolzano.json': withDays({
      wed: [slot('08:30', '13:00'), slot('13:00', '15:00', { by: ['phone'] })],
    }),
  });
  assert.deepEqual(result.errors, []);
});

test('fails on a way of contact other than phone or video', () => {
  const result = runPlaces({
    'agenzia-entrate-bolzano.json': withDays({ thu: [slot('08:30', '13:00', { by: ['email'] })] }),
  });
  assertError(result, '"openingHours.days.thu[0].by[0]" must be one of: phone, video');
});

test('fails when a place was last checked in the future', () => {
  const result = runPlaces({
    'agenzia-entrate-bolzano.json': validPlace({ lastChecked: '2027-01-01' }),
  });
  assertError(
    result,
    'agenzia-entrate-bolzano.json',
    '"lastChecked" is "2027-01-01", which is in the future',
  );
});

test('fails when the file name is not a valid place id', () => {
  const result = runPlaces({ 'Agenzia Bolzano.json': validPlace() });
  assertError(result, 'Agenzia Bolzano.json', 'not a valid place id');
});

test('a broken place file leaves the steps and the other places alone', () => {
  const result = runPlaces({
    'agenzia-entrate-bolzano.json': validPlace(),
    'broken.json': without(validPlace(), 'coordinates'),
  });
  assert.deepEqual(Object.keys(result.steps), ['tax-code']);
  assert.deepEqual(Object.keys(result.places), ['agenzia-entrate-bolzano']);
  assert.equal(result.errors.length, 1);
});

test('fails when there are place files but no place schema', () => {
  const result = runPlaces(
    { 'agenzia-entrate-bolzano.json': validPlace() },
    { placeSchema: false },
  );
  assertError(result, 'place.schema.json: schema file not found');
});

test('reads place files from any folders inside places/, with the file name as id', () => {
  const result = runPlaces({
    'agenzia-entrate-bolzano.json': validPlace(),
    'offices/bressanone/agenzia-entrate-bressanone.json': validPlace(),
    'everyday/a/b/c/pharmacy-centre.json': validPlace({ category: 'health', steps: [] }),
  });
  assert.deepEqual(result.errors, []);
  assert.deepEqual(Object.keys(result.places).sort(), [
    'agenzia-entrate-bolzano',
    'agenzia-entrate-bressanone',
    'pharmacy-centre',
  ]);
});

test('takes nothing from the folder name, not even the category', () => {
  const result = runPlaces({
    'health/a-supermarket.json': validPlace({ category: 'groceries', steps: [] }),
    'shopping/a-step-office.json': validPlace(),
  });
  assert.deepEqual(result.errors, []);
  assert.equal(result.places['a-supermarket'].category, 'groceries');
  assert.equal(result.places['a-step-office'].category, 'office');
});

test('fails when two place files in different folders have the same name', () => {
  const result = runPlaces({
    'bolzano/agenzia-entrate.json': validPlace(),
    'bressanone/agenzia-entrate.json': validPlace(),
  });
  assertError(
    result,
    'bressanone',
    'file name "agenzia-entrate.json" is also used by',
    'must be unique across all folders',
  );
  assert.equal(result.errors.length, 1);
});

test('names the subfolder in the error for a broken place file', () => {
  const result = runPlaces({ 'health/pharmacy.json': without(validPlace(), 'coordinates') });
  assertError(
    result,
    join('places', 'health', 'pharmacy.json'),
    'missing required field "coordinates"',
  );
});

test('still reads step files only from steps/ itself, not from folders inside it', () => {
  const result = run({ 'tax-code.json': validStep(), 'drafts/sim-card.json': validStep() });
  assert.deepEqual(Object.keys(result.steps), ['tax-code']);
});
