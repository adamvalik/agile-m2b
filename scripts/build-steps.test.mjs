// Tests for the step data build (#44) and place data build (#130).
// Run with `npm run test:scripts`.
//
// Each test builds from a temporary content folder with copies of the real
// schemas and writes into temporary output files.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  mkdtempSync,
  mkdirSync,
  copyFileSync,
  writeFileSync,
  readFileSync,
  existsSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSteps } from './build-steps.mjs';

const realContent = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'content');
const realSchema = join(realContent, 'step.schema.json');
const realPlaceSchema = join(realContent, 'place.schema.json');
const today = new Date('2026-11-22T12:00:00Z');

function validStep(overrides = {}) {
  return {
    $schema: '../step.schema.json',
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

function validPlace(overrides = {}) {
  const day = [{ from: '08:30', to: '13:00' }];
  return {
    $schema: '../place.schema.json',
    name: 'Agenzia delle Entrate, Bolzano office',
    category: 'office',
    steps: ['tax-code'],
    address: 'Piazza Giorgio Ambrosoli 24, 39100 Bolzano',
    coordinates: { lat: 46.4983, lon: 11.3548 },
    openingHours: {
      appointment: 'required',
      days: { mon: day, tue: day, wed: day, thu: day, fri: day, sat: [], sun: [] },
    },
    sources: [{ title: 'Agenzia delle Entrate', url: 'https://www.agenziaentrate.gov.it/' }],
    lastChecked: '2026-11-17',
    ...overrides,
  };
}

/**
 * Builds from a content folder with the given step files and, if given, place files;
 * returns the result and both output paths.
 */
function buildWith(files, places) {
  const dir = mkdtempSync(join(tmpdir(), 'build-steps-'));
  copyFileSync(realSchema, join(dir, 'step.schema.json'));
  writeFiles(join(dir, 'steps'), files);
  if (places) {
    copyFileSync(realPlaceSchema, join(dir, 'place.schema.json'));
    writeFiles(join(dir, 'places'), places);
  }
  const outFile = join(dir, 'steps.generated.ts');
  const placesOutFile = join(dir, 'places.generated.ts');
  return {
    result: buildSteps({ contentDir: dir, outFile, placesOutFile, today }),
    outFile,
    placesOutFile,
  };
}

/** Writes the files; a name such as "health/pharmacy.json" puts the file in a subfolder. */
function writeFiles(folder, files) {
  mkdirSync(folder);
  for (const [name, content] of Object.entries(files)) {
    const path = join(folder, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, JSON.stringify(content, null, 2));
  }
}

/** Reads the step array back out of a generated module. */
function readData(outFile) {
  const text = readFileSync(outFile, 'utf8');
  const json = text.slice(text.indexOf('= ') + 2, text.lastIndexOf(';'));
  return JSON.parse(json);
}

test('writes every step with its id, sorted by id', () => {
  const { result, outFile } = buildWith({
    'tax-code.json': validStep(),
    'bank-account.json': validStep({ title: 'Open a bank account', optional: true }),
  });

  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.ids, ['bank-account', 'tax-code']);
  const data = readData(outFile);
  assert.deepEqual(
    data.map((s) => [s.id, s.title]),
    [
      ['bank-account', 'Open a bank account'],
      ['tax-code', 'Get your tax code'],
    ],
  );
});

test('leaves out the $schema line of the step file', () => {
  const { outFile } = buildWith({ 'tax-code.json': validStep() });

  assert.equal('$schema' in readData(outFile)[0], false);
});

test('keeps the source, last-checked date and guide as written', () => {
  const step = validStep();
  const { outFile } = buildWith({ 'tax-code.json': step });
  const written = readData(outFile)[0];

  assert.deepEqual(written.sources, step.sources);
  assert.equal(written.lastChecked, step.lastChecked);
  assert.deepEqual(written.guide, step.guide);
});

test('types the data as Step so the TypeScript build checks it too', () => {
  const { outFile } = buildWith({ 'tax-code.json': validStep() });
  const text = readFileSync(outFile, 'utf8');

  assert.match(text, /import type \{ Step \} from '\.\/step';/);
  assert.match(text, /export const stepData: readonly Step\[\] = /);
});

test('writes an empty list when there are no step files yet', () => {
  const { result, outFile } = buildWith({});

  assert.deepEqual(result.errors, []);
  assert.deepEqual(readData(outFile), []);
});

test('writes nothing when a step file fails the content check', () => {
  const broken = validStep();
  delete broken.sources;
  const { result, outFile, placesOutFile } = buildWith({ 'tax-code.json': broken });

  assert.ok(result.errors.some((e) => e.includes('missing required field "sources"')));
  assert.equal(existsSync(outFile), false);
  assert.equal(existsSync(placesOutFile), false);
});

test('writes every place with its id, sorted by id, without the $schema line', () => {
  const { result, placesOutFile } = buildWith(
    { 'tax-code.json': validStep() },
    {
      'agenzia-entrate-bressanone.json': validPlace({ name: 'Agenzia delle Entrate, Bressanone' }),
      'agenzia-entrate-bolzano.json': validPlace(),
    },
  );

  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.placeIds, ['agenzia-entrate-bolzano', 'agenzia-entrate-bressanone']);
  const data = readData(placesOutFile);
  assert.deepEqual(
    data.map((p) => p.id),
    ['agenzia-entrate-bolzano', 'agenzia-entrate-bressanone'],
  );
  assert.equal('$schema' in data[0], false);
  assert.deepEqual(data[0].openingHours, validPlace().openingHours);
});

test('types the place data as Place so the TypeScript build checks it too', () => {
  const { placesOutFile } = buildWith({ 'tax-code.json': validStep() }, { 'a.json': validPlace() });
  const text = readFileSync(placesOutFile, 'utf8');

  assert.match(text, /import type \{ Place \} from '\.\/place';/);
  assert.match(text, /export const placeData: readonly Place\[\] = /);
});

test('writes an empty place list when there is no places folder', () => {
  const { result, placesOutFile } = buildWith({ 'tax-code.json': validStep() });

  assert.deepEqual(result.errors, []);
  assert.deepEqual(readData(placesOutFile), []);
});

test('writes nothing when a place file fails the content check', () => {
  const { result, outFile, placesOutFile } = buildWith(
    { 'tax-code.json': validStep() },
    { 'agenzia-entrate-bolzano.json': validPlace({ steps: ['tax-cod'] }) },
  );

  assert.ok(result.errors.some((e) => e.includes('"steps[0]" is "tax-cod"')));
  assert.equal(existsSync(outFile), false);
  assert.equal(existsSync(placesOutFile), false);
});

test('writes the days Monday first and keeps closed and unknown days', () => {
  const day = [{ from: '08:30', to: '13:00' }];
  const place = validPlace({
    openingHours: {
      appointment: 'none',
      days: { sun: [], fri: day, mon: day, sat: [], wed: null, thu: day, tue: [] },
    },
  });
  const { placesOutFile } = buildWith({ 'tax-code.json': validStep() }, { 'a.json': place });
  const { days } = readData(placesOutFile)[0].openingHours;

  assert.deepEqual(days, { mon: day, tue: [], wed: null, thu: day, fri: day, sat: [], sun: [] });
  assert.deepEqual(Object.keys(days), ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);
});

test('keeps unknown opening hours as null', () => {
  const { placesOutFile } = buildWith(
    { 'tax-code.json': validStep() },
    { 'a.json': validPlace({ openingHours: null }) },
  );

  assert.equal(readData(placesOutFile)[0].openingHours, null);
});

test('writes places from folders inside places/ with the file name as id', () => {
  const { result, placesOutFile } = buildWith(
    { 'tax-code.json': validStep() },
    { 'offices/bolzano/agenzia-entrate-bolzano.json': validPlace() },
  );

  assert.deepEqual(result.errors, []);
  assert.deepEqual(
    readData(placesOutFile).map((p) => p.id),
    ['agenzia-entrate-bolzano'],
  );
});
