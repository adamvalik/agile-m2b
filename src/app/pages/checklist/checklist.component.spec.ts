import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { type Answers, saveAnswers } from '../../../core/answers';
import type { Place } from '../../../core/place';
import type { Step } from '../../../core/step';
import { loadDone, saveDone } from '../../../core/progress';
import { PLACES } from '../../places';
import { STEPS } from '../../steps';
import { TODAY } from '../../today';
import { Checklist } from './checklist.component';

function step(fields: Partial<Step> & Pick<Step, 'id' | 'title'>): Step {
  return {
    appliesTo: ['eu', 'non-eu'],
    optional: false,
    startFromHome: false,
    requires: [],
    deadline: null,
    sources: [{ title: 'Official page', url: 'https://example.org/' }],
    lastChecked: '2026-11-17',
    guide: { whatItIs: ['.'], bring: [{ text: '.' }], commonMistakes: ['.'], whatComesNext: ['.'] },
    ...fields,
  };
}

/** The five official steps, sorted by id like the generated step data. */
const steps: Step[] = [
  step({
    id: 'bank-account',
    title: 'Open an Italian bank account',
    optional: true,
    requires: [
      { step: 'tax-code', status: 'confirmed' },
      { step: 'residence-permit', status: 'confirmed' },
    ],
  }),
  step({
    id: 'residence-permit',
    title: 'Request your residence permit (permesso di soggiorno)',
    appliesTo: ['non-eu'],
    deadline: { workingDays: 8, countsFrom: 'arrival' },
  }),
  step({
    id: 'sim-card',
    title: 'Get an Italian SIM card',
    optional: true,
    requires: [{ step: 'tax-code', status: 'unknown' }],
  }),
  step({
    id: 'tax-code',
    title: 'Get your tax code (codice fiscale)',
    startFromHome: true,
    requires: [{ step: 'residence-permit', status: 'unknown' }],
  }),
  step({
    id: 'transport-pass',
    title: 'Get your transport pass',
    startFromHome: true,
    requires: [{ step: 'tax-code', status: 'confirmed' }],
  }),
];

/** Arrival is on Mon 1 March 2027 in every test; by default today is Wed 3 March, in the first week. */
const FIRST_WEEK = new Date(2027, 2, 3);
const BEFORE_ARRIVAL = new Date(2027, 1, 18);
const AFTER_DUE_DATE = new Date(2027, 2, 11);

/** An office for the residence permit only, so it is on the map of non-EU students only. */
const questura: Place = {
  id: 'questura-bolzano',
  name: 'Questura di Bolzano',
  category: 'office',
  steps: ['residence-permit'],
  address: null,
  coordinates: { lat: 46.4983, lon: 11.3548 },
  openingHours: null,
  sources: [{ title: 'Official page', url: 'https://example.org/' }],
  lastChecked: '2026-12-01',
};

async function open(
  today = FIRST_WEEK,
  places: Place[] = [],
): Promise<ComponentFixture<Checklist>> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: STEPS, useValue: steps },
      { provide: PLACES, useValue: places },
      { provide: TODAY, useValue: () => today },
    ],
  });
  const fixture = TestBed.createComponent(Checklist);
  await fixture.whenStable();
  return fixture;
}

async function render(
  answers: Answers | null,
  done: string[] = [],
  today = FIRST_WEEK,
  places: Place[] = [],
): Promise<HTMLElement> {
  localStorage.clear();
  if (answers) saveAnswers(answers);
  saveDone(new Set(done));
  return (await open(today, places)).nativeElement as HTMLElement;
}

const rows = (page: HTMLElement) =>
  [...page.querySelectorAll('li[data-step] a')] as HTMLAnchorElement[];
const boxes = (page: HTMLElement) =>
  [...page.querySelectorAll('li[data-step] [role="checkbox"]')] as HTMLButtonElement[];
const timelinePoints = (page: HTMLElement) =>
  [...page.querySelectorAll('ol[aria-label="Your timeline"] > li')].map((point) =>
    point.querySelector('p, h2')?.textContent?.trim(),
  );
const titles = (page: HTMLElement) =>
  rows(page).map((row) => row.querySelector('span span')?.textContent?.trim());

describe('Checklist', () => {
  afterEach(() => localStorage.clear());

  it('shows the answers with a way to change them', async () => {
    const page = await render({ status: 'non-eu', arrivalDate: '2027-03-01', stay: 'semester' });
    const summary = page.querySelector('section')!;

    expect(summary.textContent).toContain('Non-EU citizen');
    expect(summary.textContent).toContain(
      'Arrived Mon 1 March 2027, 2 days ago, staying one semester',
    );
    expect(summary.querySelector('a')?.getAttribute('href')).toBe('/intake');
    expect(summary.querySelector('a')?.textContent).toContain('Change');
  });

  it('shows a full-year stay in the answers', async () => {
    const page = await render({ status: 'eu', arrivalDate: '2027-03-01', stay: 'year' });

    expect(page.querySelector('section')?.textContent).toContain('staying a full year');
  });

  it('shows an EU student the steps without the residence permit, tax code first', async () => {
    const page = await render({ status: 'eu', arrivalDate: '2027-03-01', stay: 'semester' });

    expect(titles(page)).toEqual([
      'Get your tax code (codice fiscale)',
      'Get your transport pass',
      'Open an Italian bank account',
      'Get an Italian SIM card',
    ]);
  });

  it('shows a non-EU student the residence permit with its due date', async () => {
    const page = await render({ status: 'non-eu', arrivalDate: '2027-03-01', stay: 'semester' });
    const permit = rows(page)[0];

    expect(titles(page)[0]).toBe('Request your residence permit (permesso di soggiorno)');
    expect(permit.textContent).toContain('Due Wed 10 March');
    expect(titles(page).indexOf('Get your tax code (codice fiscale)')).toBeLessThan(
      titles(page).indexOf('Get your transport pass'),
    );
  });

  it('marks exactly one step as next, and the steps that wait or are optional', async () => {
    const page = await render({ status: 'eu', arrivalDate: '2027-03-01', stay: 'semester' });
    const badges = rows(page).map((row) =>
      [...row.querySelectorAll('[data-slot="badge"]')].map((b) => b.textContent?.trim()),
    );

    expect(badges).toEqual([['Next'], ['Waiting'], ['Optional'], ['Optional']]);
    expect(rows(page)[1].textContent).toContain('Waits for: tax code.');
  });

  it('opens the guide of each step', async () => {
    const page = await render({ status: 'eu', arrivalDate: '2027-03-01', stay: 'semester' });

    expect(rows(page).map((row) => row.getAttribute('href'))).toEqual([
      '/steps/tax-code',
      '/steps/transport-pass',
      '/steps/bank-account',
      '/steps/sim-card',
    ]);
  });

  it('builds the list from the latest saved answers', async () => {
    let page = await render({ status: 'eu', arrivalDate: '2027-03-01', stay: 'semester' });
    expect(titles(page)).not.toContain('Request your residence permit (permesso di soggiorno)');

    TestBed.resetTestingModule();
    page = await render({ status: 'non-eu', arrivalDate: '2027-03-01', stay: 'semester' });
    expect(titles(page)).toContain('Request your residence permit (permesso di soggiorno)');
  });

  it('shows the privacy note with a way to clear the data', async () => {
    const page = await render({ status: 'eu', arrivalDate: '2027-03-01', stay: 'semester' });

    expect(page.querySelector('app-clear-data')?.textContent).toContain('Clear my data');
  });

  it('points to the intake when there are no answers', async () => {
    const page = await render(null);

    expect(rows(page)).toHaveLength(0);
    expect(page.querySelector('a[href="/intake"]')?.textContent).toContain('Answer the questions');
  });

  describe('link to the map (#134)', () => {
    const mapLink = (page: HTMLElement) => page.querySelector('a[href="/map"]');

    it('links to the map when it has a place for one of the steps', async () => {
      const page = await render(
        { status: 'non-eu', arrivalDate: '2027-03-01', stay: 'semester' },
        [],
        FIRST_WEEK,
        [questura],
      );

      expect(mapLink(page)?.textContent).toContain('Where to go: your offices on a map');
    });

    it('leaves the link out when no place is for a step on the checklist', async () => {
      const page = await render(
        { status: 'eu', arrivalDate: '2027-03-01', stay: 'semester' },
        [],
        FIRST_WEEK,
        [questura],
      );

      expect(mapLink(page)).toBeNull();
    });
  });

  describe('progress summary', () => {
    const progress = (page: HTMLElement) =>
      page.querySelector('section[aria-labelledby="progress-count"]') as HTMLElement;

    it('counts the required steps done and names the next step with a link to its guide', async () => {
      const page = await render({ status: 'non-eu', arrivalDate: '2027-03-01', stay: 'semester' }, [
        'residence-permit',
        'sim-card',
      ]);
      const summary = progress(page);

      expect(summary.querySelector('#progress-count')?.textContent?.trim()).toBe(
        '1 of 3 required steps done',
      );
      expect(summary.textContent).toContain('Your next step');
      expect(summary.textContent).toContain('Get your tax code (codice fiscale)');
      expect(summary.querySelector('a')?.getAttribute('href')).toBe('/steps/tax-code');
    });

    it('names no next step once every required step is done', async () => {
      const page = await render({ status: 'eu', arrivalDate: '2027-03-01', stay: 'semester' }, [
        'tax-code',
        'transport-pass',
      ]);

      expect(progress(page).textContent).toContain('All 2 required steps done');
      expect(progress(page).textContent).not.toContain('Your next step');
    });
  });

  describe('marking steps done', () => {
    const eu: Answers = { status: 'eu', arrivalDate: '2027-03-01', stay: 'semester' };
    const count = (page: HTMLElement) => page.querySelector('#progress-count')?.textContent?.trim();

    it('gives every row a checkbox named after its own step', async () => {
      const page = await render(eu);
      const names = boxes(page).map((box) => {
        const labels = (box.getAttribute('aria-labelledby') ?? '').split(' ');
        return labels
          .map((id) => page.querySelector(`[id="${id}"]`)?.textContent?.trim())
          .join(' ');
      });

      expect(names).toEqual([
        'Done: Get your tax code (codice fiscale)',
        'Done: Get your transport pass',
        'Done: Open an Italian bank account',
        'Done: Get an Italian SIM card',
      ]);
      expect(boxes(page).every((box) => box.getAttribute('aria-checked') === 'false')).toBe(true);
    });

    it('picks up marks made in another tab before the next change', async () => {
      localStorage.clear();
      saveAnswers(eu);
      const fixture = await open();
      const page = fixture.nativeElement as HTMLElement;

      // Another tab marks the tax code done.
      saveDone(new Set(['tax-code']));
      window.dispatchEvent(new StorageEvent('storage', { key: 'm2b.progress' }));
      await fixture.whenStable();
      expect(boxes(page)[0].getAttribute('aria-checked')).toBe('true');

      boxes(page)[1].click();
      await fixture.whenStable();
      expect([...loadDone()].sort()).toEqual(['tax-code', 'transport-pass']);
    });

    it('marks a step done, updates the count and saves the mark on the device', async () => {
      localStorage.clear();
      saveAnswers(eu);
      const fixture = await open();
      const page = fixture.nativeElement as HTMLElement;

      boxes(page)[0].click();
      await fixture.whenStable();

      expect(boxes(page)[0].getAttribute('aria-checked')).toBe('true');
      expect(rows(page)[0].textContent).toContain('Done');
      expect(rows(page)[0].textContent).not.toContain('Start from home.');
      expect(count(page)).toBe('1 of 2 required steps done');
      expect(
        page.querySelector('section[aria-labelledby="progress-count"] a')?.getAttribute('href'),
      ).toBe('/steps/transport-pass');
      expect([...loadDone()]).toEqual(['tax-code']);
    });

    it('unmarks a step done', async () => {
      localStorage.clear();
      saveAnswers(eu);
      saveDone(new Set(['tax-code']));
      const fixture = await open();
      const page = fixture.nativeElement as HTMLElement;
      expect(count(page)).toBe('1 of 2 required steps done');

      boxes(page)[0].click();
      await fixture.whenStable();

      expect(boxes(page)[0].getAttribute('aria-checked')).toBe('false');
      expect(count(page)).toBe('0 of 2 required steps done');
      expect([...loadDone()]).toEqual([]);
    });

    it('keeps the marks after a reload', async () => {
      localStorage.clear();
      saveAnswers(eu);
      const page = (await open()).nativeElement as HTMLElement;
      boxes(page)[0].click();

      TestBed.resetTestingModule();
      const reloaded = (await open()).nativeElement as HTMLElement;

      expect(boxes(reloaded)[0].getAttribute('aria-checked')).toBe('true');
      expect(count(reloaded)).toBe('1 of 2 required steps done');
    });

    it('keeps the checkbox outside the link, so marking a step does not open its guide', async () => {
      const page = await render(eu);

      expect(rows(page).some((row) => row.querySelector('[role="checkbox"]'))).toBe(false);
    });
  });

  describe('timeline', () => {
    const nonEu: Answers = { status: 'non-eu', arrivalDate: '2027-03-01', stay: 'semester' };

    it('counts down to arrival and puts the steps from home first before the arrival date', async () => {
      const page = await render(nonEu, [], BEFORE_ARRIVAL);

      expect(page.querySelector('section')?.textContent).toContain('11 days until you arrive');
      expect(page.querySelector('section')?.textContent).toContain(
        'Non-EU citizen, arriving Mon 1 March 2027, staying one semester',
      );
      expect(timelinePoints(page)).toEqual([
        'Today, Thu 18 February',
        'Before you travel',
        'Mon 1 March: you arrive in Bolzano',
        'In your first week',
        'Later or when you need it',
      ]);
      expect(titles(page).slice(0, 3)).toEqual([
        'Get your tax code (codice fiscale)',
        'Get your transport pass',
        'Request your residence permit (permesso di soggiorno)',
      ]);
      expect(rows(page)[0].textContent).toContain('Next');
    });

    it('shows the arrival day as a band between the steps from home and the first week', async () => {
      const page = await render(nonEu, [], BEFORE_ARRIVAL);

      const band = page.querySelector('[data-arrival]');
      expect(band?.textContent).toContain('Mon 1 March: you arrive in Bolzano');
      expect(band?.textContent).toContain('In 11 days');
      expect(band?.querySelector('p')?.classList).toContain('font-semibold');
    });

    it('gives the permit its latest date, how it is counted and the days left', async () => {
      const page = await render(nonEu, [], BEFORE_ARRIVAL);
      const permit = rows(page)[2];

      expect(permit.textContent).toContain(
        'By Wed 10 March: 8 working days after you arrive, counting Saturdays.',
      );
      expect(permit.textContent).toContain('Due Wed 10 March');
      expect(permit.textContent).toContain('20 days left');
    });

    it('drops the before-arrival part from the arrival date on', async () => {
      const page = await render(nonEu);

      expect(page.textContent).not.toContain('Before you travel');
      expect(page.textContent).not.toContain('until you arrive');
      expect(page.textContent).not.toContain('Start from home.');
      expect(page.textContent).not.toContain('After you arrive.');
      expect(timelinePoints(page)).toEqual([
        'Mon 1 March: you arrived in Bolzano',
        'Today, Wed 3 March',
        'In your first week',
        'Later or when you need it',
      ]);
    });

    it('marks a step past its deadline as overdue, in "Since you arrived"', async () => {
      const page = await render(nonEu, ['tax-code'], AFTER_DUE_DATE);
      const permit = rows(page)[0];

      expect(timelinePoints(page)).toContain('Since you arrived');
      expect(permit.textContent).toContain('Overdue');
      expect(permit.textContent).not.toContain('Due Wed 10 March');
      expect(permit.textContent).toContain('Was due Wed 10 March');
    });

    it('keeps a done step in its phase without a due date', async () => {
      const page = await render(nonEu, ['residence-permit'], AFTER_DUE_DATE);

      expect(rows(page)[0].textContent).toContain('Done');
      expect(rows(page)[0].textContent).not.toContain('Overdue');
    });
  });
});
