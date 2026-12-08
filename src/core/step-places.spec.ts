import type { Answers } from './answers';
import { buildChecklist, type ChecklistStep } from './checklist';
import type { Place } from './place';
import { loadPlaces } from './places';
import type { StepLink } from './step';
import { type PlaceForSteps, placesForSteps } from './step-places';
import { loadSteps } from './steps';

function step(id: string, fields: Partial<ChecklistStep> = {}): ChecklistStep {
  return {
    id,
    appliesTo: ['eu', 'non-eu'],
    optional: false,
    requires: [],
    deadline: null,
    ...fields,
  };
}

const confirmed = (id: string): StepLink => ({ step: id, status: 'confirmed' });

/** The five official steps, as in checklist.spec.ts (unknown links left out). */
const officialSteps = [
  step('bank-account', {
    optional: true,
    requires: [confirmed('tax-code'), confirmed('residence-permit')],
  }),
  step('residence-permit', {
    appliesTo: ['non-eu'],
    deadline: { workingDays: 8, countsFrom: 'arrival' },
  }),
  step('sim-card', { optional: true }),
  step('tax-code'),
  step('transport-pass', { requires: [confirmed('tax-code')] }),
];

function place(id: string, steps: string[], overrides: Partial<Place> = {}): Place {
  return {
    id,
    name: `Place ${id}`,
    category: 'office',
    steps,
    address: null,
    coordinates: { lat: 46.4983, lon: 11.3548 },
    openingHours: null,
    sources: [{ title: 'Official page', url: 'https://example.org/' }],
    lastChecked: '2026-12-07',
    ...overrides,
  };
}

/** Sorted by id, like loadPlaces(). */
const places = [
  place('agenzia-entrate', ['tax-code']),
  place('bank-branch', ['bank-account']),
  place('parking-office', ['parking-permit']),
  place('post-office', ['sim-card', 'residence-permit']),
  place('questura', ['residence-permit']),
  place('service-desk', ['transport-pass']),
  place('town-hall', []),
  place('unibz-main-building', [], { category: 'unibz' }),
];

const checklistFor = (status: Answers['status']) => buildChecklist(officialSteps, { status });

/** Each place as "place-id: step-id, step-id". */
function summary(result: readonly PlaceForSteps[]): string[] {
  return result.map(({ place, steps }) => `${place.id}: ${steps.map((s) => s.id).join(', ')}`);
}

describe('placesForSteps', () => {
  it('gives an EU student the places for their steps in checklist order, without the residence permit', () => {
    expect(summary(placesForSteps(places, checklistFor('eu')))).toEqual([
      'agenzia-entrate: tax-code',
      'service-desk: transport-pass',
      'bank-branch: bank-account',
      'post-office: sim-card',
    ]);
  });

  it('gives a non-EU student the residence permit places first, with every step of a shared office', () => {
    expect(summary(placesForSteps(places, checklistFor('non-eu')))).toEqual([
      'post-office: residence-permit, sim-card',
      'questura: residence-permit',
      'agenzia-entrate: tax-code',
      'service-desk: transport-pass',
      'bank-branch: bank-account',
    ]);
  });

  it('never gives everyday places, offices without steps or offices for steps not on the checklist', () => {
    for (const status of ['eu', 'non-eu'] as const) {
      const ids = placesForSteps(places, checklistFor(status)).map((entry) => entry.place.id);

      expect(ids).not.toContain('unibz-main-building');
      expect(ids).not.toContain('town-hall');
      expect(ids).not.toContain('parking-office');
    }
  });

  it('filters by several steps, in checklist order whatever the order of the filter', () => {
    const result = placesForSteps(places, checklistFor('eu'), ['transport-pass', 'tax-code']);

    expect(summary(result)).toEqual(['agenzia-entrate: tax-code', 'service-desk: transport-pass']);
  });

  it('lists only the filtered steps on a shared office', () => {
    const result = placesForSteps(places, checklistFor('non-eu'), ['sim-card']);

    expect(summary(result)).toEqual(['post-office: sim-card']);
  });

  it('finds no places for a filtered step that is not on the checklist', () => {
    expect(placesForSteps(places, checklistFor('eu'), ['residence-permit'])).toEqual([]);
    expect(placesForSteps(places, checklistFor('eu'), ['parking-permit'])).toEqual([]);
  });

  it('keeps the other filtered steps when one of them is not on the checklist', () => {
    const result = placesForSteps(places, checklistFor('eu'), ['residence-permit', 'sim-card']);

    expect(summary(result)).toEqual(['post-office: sim-card']);
  });

  it('shows no places for an empty filter, and every step without a filter', () => {
    expect(placesForSteps(places, checklistFor('non-eu'), [])).toEqual([]);
    expect(placesForSteps(places, checklistFor('non-eu'))).toHaveLength(5);
  });

  it('keeps the order of the places for the same step', () => {
    const reversed = [...places].reverse();
    const result = placesForSteps(reversed, checklistFor('non-eu'), ['residence-permit']);

    expect(result.map((entry) => entry.place.id)).toEqual(['questura', 'post-office']);
  });

  it('returns the checklist steps themselves', () => {
    const checklist = checklistFor('eu');
    const [first] = placesForSteps(places, checklist);

    expect(first.steps[0]).toBe(checklist[0]);
    expect(first.place).toBe(places[0]);
  });

  it('gives no places for an empty checklist', () => {
    expect(placesForSteps(places, [])).toEqual([]);
  });

  it('links the generated places only to steps on the student checklist', () => {
    for (const status of ['eu', 'non-eu'] as const) {
      const checklist = buildChecklist(loadSteps(), { status });
      const onChecklist = new Set(checklist.map((s) => s.id));

      for (const { place, steps } of placesForSteps(loadPlaces(), checklist)) {
        expect(place.category).toBe('office');
        expect(steps.length).toBeGreaterThan(0);
        for (const s of steps)
          expect(onChecklist.has(s.id) && place.steps.includes(s.id)).toBe(true);
      }
    }
  });
});
