import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { type Answers, saveAnswers } from '../../../core/answers';
import type { Place } from '../../../core/place';
import type { Step } from '../../../core/step';
import { PLACES } from '../../places';
import { STEPS } from '../../steps';
import { MapPage } from './map.component';

function step(id: string, title: string, fields: Partial<Step> = {}): Step {
  return {
    id,
    title,
    appliesTo: ['eu', 'non-eu'],
    optional: false,
    startFromHome: false,
    requires: [],
    deadline: null,
    sources: [{ title: 'Official page', url: 'https://example.org/' }],
    lastChecked: '2026-11-17',
    guide: { whatItIs: [], bring: [], commonMistakes: [], whatComesNext: [] },
    ...fields,
  };
}

const steps: Step[] = [
  step('residence-permit', 'Request your residence permit', { appliesTo: ['non-eu'] }),
  step('tax-code', 'Get your tax code (codice fiscale)'),
  step('transport-pass', 'Get your transport pass', {
    requires: [{ step: 'tax-code', status: 'confirmed' }],
  }),
];

function place(id: string, name: string, placeSteps: string[], lat: number): Place {
  return {
    id,
    name,
    category: 'office',
    steps: placeSteps,
    address: null,
    coordinates: { lat, lon: 11.35 },
    openingHours: null,
    sources: [{ title: 'Official page', url: `https://example.org/${id}` }],
    lastChecked: '2026-12-05',
  };
}

/** Sorted by id, like loadPlaces(). */
const places: Place[] = [
  place('agenzia-entrate-bolzano', 'Agenzia delle Entrate, Bolzano office', ['tax-code'], 46.498),
  place(
    'infopoint-bus-station',
    'südtirolmobil Infopoint, Bolzano bus station',
    ['transport-pass'],
    46.497,
  ),
  place('infopoint-renon', 'südtirolmobil Infopoint, Renon cable car', ['transport-pass'], 46.496),
  place('questura-bolzano', 'Questura, Bolzano', ['residence-permit'], 46.495),
  { ...place('unibz-main-building', 'unibz main building', [], 46.499), category: 'unibz' },
  { ...place('a-bike-shop', 'A bike shop', [], 46.494), category: 'bike' },
  { ...place('a-supermarket', 'A supermarket', [], 46.493), category: 'groceries' },
];

const answers: Answers = { status: 'eu', arrivalDate: '2027-03-01', stay: 'semester' };

async function open(
  options: { status?: Answers['status']; places?: Place[] } = {},
): Promise<ComponentFixture<MapPage>> {
  saveAnswers({ ...answers, status: options.status ?? answers.status });
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: STEPS, useValue: steps },
      { provide: PLACES, useValue: options.places ?? places },
    ],
  });
  const fixture = TestBed.createComponent(MapPage);
  await fixture.whenStable();
  return fixture;
}

/** Opens the page through the router, like the links from the checklist and the guides (#161). */
async function openAt(url: string): Promise<RouterTestingHarness> {
  saveAnswers(answers);
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: 'map', component: MapPage }], withComponentInputBinding()),
      { provide: STEPS, useValue: steps },
      { provide: PLACES, useValue: places },
    ],
  });
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url, MapPage);
  await harness.fixture.whenStable();
  return harness;
}

function listButtons(fixture: ComponentFixture<unknown>): HTMLButtonElement[] {
  return Array.from(
    fixture.nativeElement.querySelectorAll('section[aria-labelledby="step-places"] button'),
  );
}

function everydayButtons(fixture: ComponentFixture<unknown>): HTMLButtonElement[] {
  return Array.from(
    fixture.nativeElement.querySelectorAll('section[aria-labelledby="everyday-list"] button'),
  );
}

/** The "Show everyday places" checkbox. */
const everydaySwitch = (fixture: ComponentFixture<unknown>): HTMLButtonElement =>
  fixture.nativeElement.querySelector('#everyday-places');

/** A list row as "number name steps". */
function rowText(button: HTMLButtonElement): string {
  return Array.from(button.querySelectorAll('span'))
    .filter((span) => span.children.length === 0)
    .map((span) => span.textContent?.trim())
    .join(' ');
}

const cardTitle = (fixture: ComponentFixture<MapPage>): string =>
  fixture.nativeElement.querySelector('app-place-card h2')?.textContent?.trim() ?? '';

describe('MapPage', () => {
  beforeEach(() => localStorage.clear());

  it('lists the places for the student steps in checklist order, numbered, without other places', async () => {
    const fixture = await open();

    const rows = listButtons(fixture).map(rowText);
    expect(rows).toEqual([
      '1 Agenzia delle Entrate, Bolzano office Get your tax code (codice fiscale)',
      '2 südtirolmobil Infopoint, Bolzano bus station Get your transport pass',
      '3 südtirolmobil Infopoint, Renon cable car Get your transport pass',
    ]);
    expect(fixture.nativeElement.textContent).toContain('Places for your steps (3)');
  });

  it('gives a non-EU student the residence permit place first', async () => {
    const fixture = await open({ status: 'non-eu' });

    expect(listButtons(fixture)[0].textContent).toContain('Questura, Bolzano');
    expect(listButtons(fixture)).toHaveLength(4);
  });

  it('shows the card of the first place at the start', async () => {
    const fixture = await open();

    expect(cardTitle(fixture)).toBe('Agenzia delle Entrate, Bolzano office');
    expect(listButtons(fixture).map((b) => b.getAttribute('aria-pressed'))).toEqual([
      'true',
      'false',
      'false',
    ]);
  });

  it('shows the card of a place picked in the list and moves the focus to its name', async () => {
    const fixture = await open();

    listButtons(fixture)[2].click();
    await fixture.whenStable();

    expect(cardTitle(fixture)).toBe('südtirolmobil Infopoint, Renon cable car');
    expect(listButtons(fixture)[2].getAttribute('aria-pressed')).toBe('true');
    expect(document.activeElement).toBe(fixture.nativeElement.querySelector('app-place-card h2'));
  });

  it('filters the places by step, and numbers them again from 1', async () => {
    const fixture = await open();

    fixture.componentInstance['filter'].set('transport-pass');
    await fixture.whenStable();

    const rows = listButtons(fixture).map(rowText);
    expect(rows).toEqual([
      '1 südtirolmobil Infopoint, Bolzano bus station Get your transport pass',
      '2 südtirolmobil Infopoint, Renon cable car Get your transport pass',
    ]);
    expect(cardTitle(fixture)).toBe('südtirolmobil Infopoint, Bolzano bus station');
  });

  it('starts the filter at the step from a link like /map?step=transport-pass', async () => {
    const harness = await openAt('/map?step=transport-pass');

    expect(listButtons(harness.fixture).map(rowText)).toEqual([
      '1 südtirolmobil Infopoint, Bolzano bus station Get your transport pass',
      '2 südtirolmobil Infopoint, Renon cable car Get your transport pass',
    ]);
    expect(harness.routeNativeElement?.querySelector('#place-filter')?.textContent).toContain(
      'Get your transport pass',
    );
  });

  it('lets the student show all the steps again after a link to one step', async () => {
    const harness = await openAt('/map?step=transport-pass');

    harness.routeDebugElement?.componentInstance['filter'].set('all');
    await harness.fixture.whenStable();

    expect(listButtons(harness.fixture)).toHaveLength(3);
  });

  it('shows all the student steps when the linked step has no places for them', async () => {
    // Not on the checklist of an EU student.
    const harness = await openAt('/map?step=residence-permit');
    expect(listButtons(harness.fixture)).toHaveLength(3);
    expect(harness.routeNativeElement?.querySelector('#place-filter')?.textContent).toContain(
      'All your steps',
    );

    await harness.navigateByUrl('/map?step=no-such-step');
    await harness.fixture.whenStable();
    expect(listButtons(harness.fixture)).toHaveLength(3);
  });

  it('offers only the steps that have places in the filter, labelled with the step title', async () => {
    const fixture = await open();
    const page = fixture.componentInstance;

    expect(page['filterSteps'].map((s) => s.id)).toEqual(['tax-code', 'transport-pass']);
    expect(page['filterLabel']('all')).toBe('All your steps');
    expect(page['filterLabel']('tax-code')).toBe('Get your tax code (codice fiscale)');
    expect(fixture.nativeElement.querySelector('label[for="place-filter"]')?.textContent).toContain(
      'Show places for',
    );
  });

  it('says what the map service sees, and that the app never asks where the student is', async () => {
    const fixture = await open();

    expect(fixture.nativeElement.textContent).toContain(
      'Their server sees your IP address and the part of the map you look at, but not your answers or your progress.',
    );
  });

  it('says so when there are no places for the student steps yet', async () => {
    const fixture = await open({ places: [] });

    expect(fixture.nativeElement.textContent).toContain(
      'We have not added the places for your steps yet.',
    );
    expect(fixture.nativeElement.querySelector('app-place-map')).toBeNull();
    expect(everydaySwitch(fixture)).toBeNull();
  });

  describe('everyday places layer (#143)', () => {
    it('starts with the layer off, so only the places for the steps show', async () => {
      const fixture = await open();

      expect(everydaySwitch(fixture).getAttribute('aria-checked')).toBe('false');
      expect(everydayButtons(fixture)).toHaveLength(0);
      expect(fixture.componentInstance['pins']()).toHaveLength(3);
    });

    it('shows the everyday places by category, lettered, in their own list when switched on', async () => {
      const fixture = await open();

      everydaySwitch(fixture).click();
      await fixture.whenStable();

      expect(everydayButtons(fixture).map(rowText)).toEqual([
        'A unibz main building unibz',
        'B A supermarket Groceries',
        'C A bike shop Bike',
      ]);
      expect(fixture.nativeElement.textContent).toContain('Everyday places (3)');
      // The places for the steps keep their numbers and their own list.
      expect(listButtons(fixture)).toHaveLength(3);
      const pins = fixture.componentInstance['pins']();
      expect(pins.map((pin) => pin.label)).toEqual(['1', '2', '3', 'A', 'B', 'C']);
      expect(pins.filter((pin) => pin.everyday)).toHaveLength(3);
    });

    it('never shows an everyday place as a place for a step', async () => {
      const fixture = await open();
      everydaySwitch(fixture).click();
      await fixture.whenStable();

      const stepRows = listButtons(fixture).map(rowText).join(' ');
      expect(stepRows).not.toContain('unibz main building');
      expect(stepRows).not.toContain('A bike shop');
    });

    it('shows the card of an everyday place picked in the list, with its category', async () => {
      const fixture = await open();
      everydaySwitch(fixture).click();
      await fixture.whenStable();

      everydayButtons(fixture)[2].click();
      await fixture.whenStable();

      expect(cardTitle(fixture)).toBe('A bike shop');
      const card = fixture.nativeElement.querySelector('app-place-card');
      expect(card.textContent).toContain('Everyday place: Bike');
      expect(card.querySelector('[hlmCardAction] span').textContent).toBe('C');
      expect(everydayButtons(fixture)[2].getAttribute('aria-pressed')).toBe('true');
    });

    it('goes back to the first place for a step when the layer is switched off with an everyday place open', async () => {
      const fixture = await open();
      everydaySwitch(fixture).click();
      await fixture.whenStable();
      everydayButtons(fixture)[0].click();
      await fixture.whenStable();

      everydaySwitch(fixture).click();
      await fixture.whenStable();

      expect(everydayButtons(fixture)).toHaveLength(0);
      expect(cardTitle(fixture)).toBe('Agenzia delle Entrate, Bolzano office');
    });

    it('keeps the step filter for the offices only', async () => {
      const fixture = await open();
      everydaySwitch(fixture).click();
      fixture.componentInstance['filter'].set('tax-code');
      await fixture.whenStable();

      expect(listButtons(fixture)).toHaveLength(1);
      expect(everydayButtons(fixture)).toHaveLength(3);
    });

    it('starts with the layer on when no step has a place, so the map is not empty', async () => {
      const everydayOnly = places.filter((p) => p.category !== 'office');
      const fixture = await open({ places: everydayOnly });

      expect(fixture.nativeElement.textContent).toContain(
        'We have not added the places for your steps yet.',
      );
      expect(everydaySwitch(fixture).getAttribute('aria-checked')).toBe('true');
      expect(fixture.nativeElement.querySelector('app-place-map')).not.toBeNull();
      expect(everydayButtons(fixture)).toHaveLength(3);
      expect(cardTitle(fixture)).toBe('unibz main building');
    });

    it('describes the switch and says everyday places are not steps', async () => {
      const fixture = await open();

      expect(everydaySwitch(fixture).getAttribute('aria-describedby')).toBe('everyday-places-hint');
      expect(fixture.nativeElement.querySelector('#everyday-places-hint').textContent).toContain(
        'they are not steps on your checklist',
      );
    });
  });
});
