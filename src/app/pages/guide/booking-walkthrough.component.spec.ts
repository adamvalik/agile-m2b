import { type ComponentFixture, TestBed } from '@angular/core/testing';
import type { Walkthrough } from '../../../core/step';
import { BookingWalkthrough } from './booking-walkthrough.component';

const walkthrough: Walkthrough = {
  url: 'https://www.agenziaentrate.gov.it/portale/prenota-un-appuntamento',
  lastChecked: '2026-12-05',
  before: ['The booking site is in Italian only.'],
  items: [
    {
      page: 'Scelta servizio (choose the service)',
      label: 'Prima richiesta di codice fiscale',
      meaning: 'first request for a tax code',
      do: 'Tick it.',
    },
    {
      page: 'Recapito utente (contact details)',
      label: 'Motivo di richiesta appuntamento',
      meaning: 'reason for the appointment',
      do: 'Write the reason.',
      tip: 'Use plain letters only.',
    },
    {
      page: 'Recapito utente (contact details)',
      label: 'Numero di prenotazione',
      meaning: 'booking number',
      do: 'Bring the email.',
      unknown: 'Which number the officer asks for.',
    },
  ],
};

async function open(): Promise<ComponentFixture<BookingWalkthrough>> {
  const fixture = TestBed.createComponent(BookingWalkthrough);
  fixture.componentRef.setInput('walkthrough', walkthrough);
  await fixture.whenStable();
  return fixture;
}

const buttonNamed = (page: HTMLElement, text: string) =>
  [...page.querySelectorAll('button')].find((b) => b.textContent?.includes(text));

async function press(fixture: ComponentFixture<BookingWalkthrough>, text: string): Promise<void> {
  buttonNamed(fixture.nativeElement, text)?.click();
  await fixture.whenStable();
}

describe('BookingWalkthrough', () => {
  it('shows what to know first and links to the booking site', async () => {
    const page = (await open()).nativeElement as HTMLElement;

    expect(page.querySelector('h2')?.textContent).toContain('Book online, field by field');
    expect(page.textContent).toContain('The booking site is in Italian only.');
    const link = page.querySelector('a[target="_blank"]');
    expect(link?.getAttribute('href')).toBe(walkthrough.url);
    expect(link?.textContent).toContain('(opens in a new tab)');
  });

  it('shows its own last-checked date, apart from the step', async () => {
    const page = (await open()).nativeElement as HTMLElement;

    expect(page.textContent).toContain('Booking site last checked on 5 December 2026.');
  });

  it('shows one field at a time, with its page, meaning and what to do', async () => {
    const page = (await open()).nativeElement as HTMLElement;

    const label = page.querySelector('h3');
    expect(label?.textContent?.trim()).toBe('Prima richiesta di codice fiscale');
    expect(label?.getAttribute('lang')).toBe('it');
    expect(page.textContent).toContain('Page 1 of 2: Scelta servizio (choose the service)');
    expect(page.textContent).toContain('Means: first request for a tax code');
    expect(page.textContent).toContain('Tick it.');
    expect(page.textContent).toContain('1 of 3');
    expect(page.textContent).not.toContain('Motivo di richiesta appuntamento');
  });

  it('moves with Next and Back, and Back is off on the first field', async () => {
    const fixture = await open();
    const page = fixture.nativeElement as HTMLElement;
    expect(buttonNamed(page, 'Back')?.disabled).toBe(true);

    await press(fixture, 'Next');
    expect(page.querySelector('h3')?.textContent).toContain('Motivo di richiesta appuntamento');
    expect(page.textContent).toContain('Page 2 of 2');
    expect(page.textContent).toContain('Tip: Use plain letters only.');
    expect(buttonNamed(page, 'Back')?.disabled).toBe(false);

    await press(fixture, 'Back');
    expect(page.querySelector('h3')?.textContent).toContain('Prima richiesta di codice fiscale');
  });

  it('marks an unknown fact as unknown', async () => {
    const fixture = await open();
    await press(fixture, 'Next');
    await press(fixture, 'Next');
    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelector('[hlmBadge]')?.textContent).toContain('Unknown');
    expect(page.textContent).toContain('Which number the officer asks for.');
  });

  it('offers to start again on the last field', async () => {
    const fixture = await open();
    await press(fixture, 'Next');
    await press(fixture, 'Next');
    const page = fixture.nativeElement as HTMLElement;
    expect(buttonNamed(page, 'Next')).toBeUndefined();

    await press(fixture, 'Start again');
    expect(page.querySelector('h3')?.textContent).toContain('Prima richiesta di codice fiscale');
  });

  it('reads out the new field while the focus stays on the button', async () => {
    const page = (await open()).nativeElement as HTMLElement;

    const live = page.querySelector('[aria-live="polite"]');
    expect(live?.querySelector('h3')).not.toBeNull();
    expect(live?.querySelector('button')).toBeNull();
  });
});
