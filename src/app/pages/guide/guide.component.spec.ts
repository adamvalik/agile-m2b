import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { saveAnswers } from '../../../core/answers';
import { loadDone, saveDone } from '../../../core/progress';
import type { Step } from '../../../core/step';
import { STEPS } from '../../steps';
import { Guide } from './guide.component';

const taxCode: Step = {
  id: 'tax-code',
  title: 'Get your tax code (codice fiscale)',
  appliesTo: ['eu', 'non-eu'],
  optional: false,
  startFromHome: true,
  requires: [],
  deadline: null,
  sources: [
    { title: 'Agenzia delle Entrate', url: 'https://www.agenziaentrate.gov.it/' },
    { title: 'Bolzano office', url: 'https://example.org/bolzano' },
  ],
  lastChecked: '2026-11-17',
  guide: {
    whatItIs: ['A 16-character code that identifies you.'],
    bring: [{ text: 'Your passport or ID card' }],
    fromHome: ['Ask the Italian consulate.'],
    afterArrival: ['Book an appointment online.'],
    commonMistakes: ['Going without an appointment.'],
    whatComesNext: ['Get your transport pass.'],
  },
};

const transportPass: Step = {
  ...taxCode,
  id: 'transport-pass',
  title: 'Get your transport pass',
  requires: [{ step: 'tax-code', status: 'confirmed' }],
  passes: [
    {
      name: 'U26 Fix30 Pass',
      price: '€21',
      period: '30 days',
      ageLimit: 26,
      highlight: { eu: ['semester'], 'non-eu': [] },
      whoCanGetIt: 'Live in the EU. Italian tax code.',
    },
    {
      name: 'Fix30 Pass',
      price: '€39',
      period: '30 days',
      ageLimit: null,
      highlight: { eu: ['semester'], 'non-eu': ['semester', 'year'] },
      whoCanGetIt: 'Anyone with an Italian tax code.',
    },
    {
      name: 'Fix365 Pass',
      price: '€250',
      period: 'One year',
      ageLimit: null,
      highlight: { eu: ['year'], 'non-eu': [] },
      whoCanGetIt: 'Live in the EU. Italian tax code.',
    },
  ],
};

const residencePermit: Step = {
  ...taxCode,
  id: 'residence-permit',
  title: 'Request your residence permit',
  appliesTo: ['non-eu'],
  startFromHome: false,
  deadline: { workingDays: 8, countsFrom: 'arrival' },
  guide: { ...taxCode.guide, fromHome: undefined },
};

async function open(id: string): Promise<ComponentFixture<Guide>> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: STEPS, useValue: [residencePermit, taxCode, transportPass] },
    ],
  });
  const fixture = TestBed.createComponent(Guide);
  fixture.componentRef.setInput('id', id);
  await fixture.whenStable();
  return fixture;
}

async function render(id: string): Promise<HTMLElement> {
  return (await open(id)).nativeElement as HTMLElement;
}

const buttonNamed = (page: HTMLElement, text: string) =>
  [...page.querySelectorAll('button')].find((b) => b.textContent?.includes(text));

const headings = (page: HTMLElement) =>
  [...page.querySelectorAll('h2')].map((h) => h.textContent?.trim());

/** The rows of the price table, as pass name and whether it is marked "Fits you". */
const priceRows = (page: HTMLElement) =>
  [...page.querySelectorAll('tbody tr')].map((row) => ({
    text: row.textContent ?? '',
    fits: row.getAttribute('data-state') === 'selected' && !!row.textContent?.includes('Fits you'),
  }));
const fitting = (page: HTMLElement) =>
  priceRows(page)
    .filter((row) => row.fits)
    .map((row) => row.text.match(/^\s*(.+? Pass)/)?.[1]);

describe('Guide', () => {
  beforeEach(() => localStorage.clear());

  it('shows the step with its official source and last-checked date', async () => {
    const page = await render('tax-code');

    expect(page.querySelector('h1')?.textContent).toContain('Get your tax code');
    expect(page.textContent).toContain('Agenzia delle Entrate. Last checked: 17 November 2026.');
    expect(page.querySelector('a[target="_blank"]')?.getAttribute('href')).toBe(
      'https://www.agenziaentrate.gov.it/',
    );
    expect(TestBed.inject(Title).getTitle()).toBe(
      'Get your tax code (codice fiscale) | First weeks in Bolzano',
    );
  });

  it('shows every section of the guide and lists all sources', async () => {
    const page = await render('tax-code');

    expect(headings(page)).toEqual([
      'Official source',
      'What it is',
      'From home',
      'After you arrive',
      'What to bring',
      'Common mistakes',
      'What comes next',
      'Sources',
    ]);
    expect(page.textContent).toContain('Your passport or ID card');
    expect(page.querySelectorAll('section:last-of-type li')).toHaveLength(2);
  });

  it('says which steps wait for this one', async () => {
    const page = await render('tax-code');

    expect(page.textContent).toContain('Needed for: transport pass');
  });

  it('shows the due date when the student has an arrival date', async () => {
    saveAnswers({ status: 'non-eu', arrivalDate: '2027-03-01', stay: 'semester' });
    const page = await render('residence-permit');

    expect(page.textContent).toContain('Due Wed 10 March');
    expect(headings(page)).not.toContain('From home');
  });

  describe('calendar (#136)', () => {
    const calendarButton = (page: HTMLElement) =>
      [...page.querySelectorAll('button')].find((b) => b.textContent?.includes('Add to calendar'));

    it('offers to add the deadline to a calendar next to the due chip', async () => {
      saveAnswers({ status: 'non-eu', arrivalDate: '2027-03-01', stay: 'semester' });
      const page = await render('residence-permit');
      const button = calendarButton(page);

      expect(button).toBeDefined();
      expect(button?.closest('li')?.textContent).toContain('Due ');
    });

    it('offers no calendar without an arrival date', async () => {
      const page = await render('residence-permit');

      expect(calendarButton(page)).toBeUndefined();
    });

    it('offers no calendar for a step without a deadline', async () => {
      saveAnswers({ status: 'non-eu', arrivalDate: '2027-03-01', stay: 'semester' });
      const page = await render('tax-code');

      expect(calendarButton(page)).toBeUndefined();
    });

    it('hides the calendar once the step is done', async () => {
      saveAnswers({ status: 'non-eu', arrivalDate: '2027-03-01', stay: 'semester' });
      saveDone(new Set(['residence-permit']));
      const page = await render('residence-permit');

      expect(calendarButton(page)).toBeUndefined();
    });
  });

  it('says so when the step does not exist', async () => {
    const page = await render('no-such-step');

    expect(page.querySelector('h1')?.textContent).toContain('Step not found');
    expect(page.querySelector('a[href="/checklist"]')).not.toBeNull();
  });

  describe('price table (#89)', () => {
    it('lists every pass with its price, period and who can get it', async () => {
      const page = await render('transport-pass');

      expect(headings(page)).toContain('Passes and prices');
      const rows = priceRows(page);
      expect(rows).toHaveLength(3);
      expect(rows[0].text).toContain('U26 Fix30 Pass');
      expect(rows[0].text).toContain('€21');
      expect(rows[0].text).toContain('30 days');
      expect(rows[0].text).toContain('Live in the EU. Italian tax code.');
    });

    it('marks nothing without answers and links to the questions', async () => {
      const page = await render('transport-pass');

      expect(fitting(page)).toEqual([]);
      expect(page.querySelector('section a[href="/intake"]')?.textContent).toContain(
        'Answer a few quick questions',
      );
    });

    it('marks the passes for the stay and age', async () => {
      saveAnswers({ status: 'eu', arrivalDate: '2027-03-01', stay: 'semester', under26: 'yes' });
      const page = await render('transport-pass');

      expect(fitting(page)).toEqual(['U26 Fix30 Pass']);
      expect(page.textContent).toContain('your answers: EU citizen, one semester, under 26.');
    });

    it('marks by stay only without an age answer', async () => {
      saveAnswers({ status: 'eu', arrivalDate: '2027-03-01', stay: 'semester' });
      const page = await render('transport-pass');

      expect(fitting(page)).toEqual(['U26 Fix30 Pass', 'Fix30 Pass']);
    });

    it('tells non-EU students to ask about the passes for EU residents', async () => {
      saveAnswers({ status: 'non-eu', arrivalDate: '2027-03-01', stay: 'year', under26: 'yes' });
      const page = await render('transport-pass');

      expect(fitting(page)).toEqual(['Fix30 Pass']);
      expect(priceRows(page)[0].text).toContain(
        'Ask the südtirolmobil Service Desk if you qualify.',
      );
    });

    it('shows no price table on a guide without passes', async () => {
      const page = await render('tax-code');

      expect(headings(page)).not.toContain('Passes and prices');
      expect(page.querySelector('table')).toBeNull();
    });
  });

  describe('marking the step done', () => {
    // The page is attached to the document so focus can move; detach it even when a test fails.
    let attached: HTMLElement | undefined;
    afterEach(() => {
      attached?.remove();
      attached = undefined;
    });

    it('marks the step done, saves it and moves focus to Undo', async () => {
      const fixture = await open('tax-code');
      const page = fixture.nativeElement as HTMLElement;
      document.body.append(page);
      attached = page;

      buttonNamed(page, 'Mark as done')!.click();
      await fixture.whenStable();

      expect(buttonNamed(page, 'Mark as done')).toBeUndefined();
      expect(page.textContent).toContain('Saved on this device only.');
      expect([...loadDone()]).toEqual(['tax-code']);
      expect(document.activeElement).toBe(buttonNamed(page, 'Undo'));
    });

    it('shows a step marked earlier as done, and undoes the mark', async () => {
      saveDone(new Set(['tax-code', 'transport-pass']));
      const fixture = await open('tax-code');
      const page = fixture.nativeElement as HTMLElement;
      document.body.append(page);
      attached = page;
      expect(page.textContent).toContain('Done');

      buttonNamed(page, 'Undo')!.click();
      await fixture.whenStable();

      expect(page.textContent).not.toContain('Saved on this device only.');
      expect([...loadDone()]).toEqual(['transport-pass']);
      expect(document.activeElement).toBe(buttonNamed(page, 'Mark as done'));
    });
  });

  it('says so when the mark could not be saved', async () => {
    const fixture = await open('tax-code');
    const page = fixture.nativeElement as HTMLElement;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    buttonNamed(page, 'Mark as done')!.click();
    await fixture.whenStable();
    vi.restoreAllMocks();

    expect(page.textContent).toContain('Not saved');
    expect(page.textContent).not.toContain('Saved on this device only.');
  });
});
