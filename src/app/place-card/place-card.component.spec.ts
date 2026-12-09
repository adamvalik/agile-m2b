import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { Place } from '../../core/place';
import type { Step } from '../../core/step';
import type { PlaceForSteps } from '../../core/step-places';
import { PlaceCard } from './place-card.component';

const morning = [{ from: '08:30', to: '13:00' }];

const agenzia: Place = {
  id: 'agenzia-entrate-bolzano',
  name: 'Agenzia delle Entrate, Bolzano office',
  category: 'office',
  steps: ['tax-code'],
  address: 'Piazza Giorgio Ambrosoli 24, 39100 Bolzano',
  coordinates: { lat: 46.4983, lon: 11.3548 },
  openingHours: {
    appointment: 'required',
    days: {
      mon: morning,
      tue: morning,
      wed: [
        { from: '08:00', to: '13:00' },
        { from: '13:30', to: '15:00' },
      ],
      thu: [{ from: '08:30', to: '13:00', by: ['phone', 'video'] }],
      fri: morning,
      sat: null,
      sun: [],
    },
    notes: ['Closed on public holidays.'],
  },
  sources: [{ title: 'Agenzia delle Entrate, Bolzano office', url: 'https://example.org/agenzia' }],
  lastChecked: '2026-11-17',
};

const step = (id: string, title: string) => ({ id, title }) as Step;
const taxCode = step('tax-code', 'Get your tax code (codice fiscale)');
const transportPass = step('transport-pass', 'Get your transport pass');

function open(entry: PlaceForSteps<Step>, label = '1'): ComponentFixture<PlaceCard> {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(PlaceCard);
  fixture.componentRef.setInput('entry', entry);
  fixture.componentRef.setInput('label', label);
  fixture.detectChanges();
  return fixture;
}

const text = (fixture: ComponentFixture<PlaceCard>): string =>
  (fixture.nativeElement.textContent ?? '').replace(/\s+/g, ' ');

describe('PlaceCard', () => {
  it('names the place, its number and the student step done there', () => {
    const fixture = open({ place: agenzia, steps: [taxCode] }, '2');

    const title = fixture.nativeElement.querySelector('h2');
    expect(title.textContent.trim()).toBe('Agenzia delle Entrate, Bolzano office');
    expect(text(fixture)).toContain('For your step: Get your tax code (codice fiscale)');
    expect(fixture.nativeElement.querySelector('[hlmCardAction] span').textContent).toBe('2');
  });

  it('shows whether to book, the address and the hours for all seven days', () => {
    const fixture = open({ place: agenzia, steps: [taxCode] });

    expect(text(fixture)).toContain('By appointment only');
    expect(text(fixture)).toContain('Piazza Giorgio Ambrosoli 24, 39100 Bolzano');
    const rows = Array.from(
      fixture.nativeElement.querySelectorAll('dt') as NodeListOf<Element>,
    ).map((dt) => {
      const lines = Array.from(dt.nextElementSibling?.querySelectorAll('span') ?? []);
      return `${dt.textContent?.trim()} ${lines.map((line) => line.textContent?.trim()).join(' / ')}`;
    });
    expect(rows).toEqual([
      'Mon 08:30\u201313:00',
      'Tue 08:30\u201313:00',
      'Wed 08:00\u201313:00 / 13:30\u201315:00',
      'Thu 08:30\u201313:00 by phone or video call',
      'Fri 08:30\u201313:00',
      'Sat Unknown',
      'Sun Closed',
    ]);
    expect(text(fixture)).toContain('Closed on public holidays.');
  });

  it('says that the address, the opening hours and booking are unknown when no source gives them', () => {
    const fixture = open({
      place: { ...agenzia, address: null, openingHours: null },
      steps: [taxCode],
    });

    expect(text(fixture)).toContain('Address unknown');
    expect(fixture.nativeElement.querySelector('h3 + p')?.textContent?.trim()).toBe('Unknown');
    expect(fixture.nativeElement.querySelector('[hlmBadge]')?.textContent?.trim()).toBe(
      'Booking: unknown',
    );
  });

  it('links the source with the last-checked date', () => {
    const fixture = open({ place: agenzia, steps: [taxCode] });

    const source = fixture.nativeElement.querySelector('a[href="https://example.org/agenzia"]');
    expect(source?.getAttribute('target')).toBe('_blank');
    expect(text(fixture)).toContain(
      'Source: Agenzia delle Entrate, Bolzano office (opens in a new tab).',
    );
    expect(text(fixture)).toContain('Last checked 17 November 2026.');
  });

  it('links each step to its guide', () => {
    const fixture = open({ place: agenzia, steps: [taxCode] });

    const link = fixture.nativeElement.querySelector('[hlmCardDescription] a');
    expect(link?.getAttribute('href')).toBe('/steps/tax-code');
    expect(link?.textContent).toBe('Get your tax code (codice fiscale)');
  });

  it('links to directions in Google Maps with the coordinates only', () => {
    const fixture = open({ place: agenzia, steps: [taxCode] });

    const links = fixture.nativeElement.querySelectorAll('a[hlmBtn]');
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute('href')).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=46.4983,11.3548',
    );
    expect(links[0].getAttribute('target')).toBe('_blank');
    expect(links[0].textContent).toContain('Directions in Google Maps');
  });

  it('names and links every step when several steps are done at one place', () => {
    const fixture = open({ place: agenzia, steps: [taxCode, transportPass] });

    expect(text(fixture)).toContain(
      'For your steps: Get your tax code (codice fiscale), Get your transport pass',
    );
    const guides = Array.from(
      fixture.nativeElement.querySelectorAll('[hlmCardDescription] a') as NodeListOf<Element>,
    ).map((a) => a.getAttribute('href'));
    expect(guides).toEqual(['/steps/tax-code', '/steps/transport-pass']);
  });

  it('can move the focus to the place name', () => {
    const fixture = open({ place: agenzia, steps: [taxCode] });

    fixture.componentInstance.focusTitle();

    expect(document.activeElement).toBe(fixture.nativeElement.querySelector('h2'));
  });

  it('names the category of an everyday place in place of steps, with a square, lettered marker', () => {
    const shop: Place = {
      ...agenzia,
      id: 'a-shop',
      name: 'A shop',
      category: 'groceries',
      steps: [],
      openingHours: { ...agenzia.openingHours!, appointment: 'none' },
    };
    const fixture = open({ place: shop, steps: [] }, 'B');

    expect(text(fixture)).toContain('Everyday place: Groceries');
    expect(text(fixture)).not.toContain('For your');
    const marker = fixture.nativeElement.querySelector('[hlmCardAction] span');
    expect(marker.textContent).toBe('B');
    expect(marker.className).toContain('rounded-md');
    // A shop needs no booking, so the card leaves that out.
    expect(text(fixture)).not.toContain('Walk in');
    expect(fixture.nativeElement.querySelector('[hlmBadge]')).toBeNull();
  });

  it('still says whether to book at an everyday place when booking matters', () => {
    const fixture = open({ place: { ...agenzia, category: 'unibz', steps: [] }, steps: [] }, 'A');

    expect(text(fixture)).toContain('By appointment only');
  });
});
