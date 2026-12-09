import { type ComponentFixture, TestBed } from '@angular/core/testing';
import type { DeadlineEvent } from '../../core/calendar';
import { TODAY } from '../today';
import { AddToCalendar } from './add-to-calendar.component';

const event: DeadlineEvent = {
  stepId: 'residence-permit',
  title: 'Deadline: Request your residence permit',
  date: new Date(2027, 2, 10),
  description: 'Last day: 10 March 2027.\n\nFollow the official source, which comes first.',
  sourceUrl: 'https://www.poliziadistato.it/',
};

async function open(): Promise<ComponentFixture<AddToCalendar>> {
  TestBed.configureTestingModule({
    providers: [{ provide: TODAY, useValue: () => new Date(Date.UTC(2027, 1, 20, 12, 0, 0)) }],
  });
  const fixture = TestBed.createComponent(AddToCalendar);
  fixture.componentRef.setInput('event', event);
  await fixture.whenStable();
  return fixture;
}

async function render(): Promise<HTMLElement> {
  return (await open()).nativeElement as HTMLElement;
}

const linkNamed = (page: HTMLElement, text: string) =>
  [...page.querySelectorAll('a')].find((a) => a.textContent?.includes(text));

/** The calendar file behind the .ics link, as text. */
const fileText = (page: HTMLElement) => {
  const href = linkNamed(page, 'Other calendars')?.getAttribute('href') ?? '';
  return decodeURIComponent(href.replace(/^data:text\/calendar;charset=utf-8,/, ''));
};

describe('AddToCalendar', () => {
  it('opens a new Google Calendar event in a new tab and says so', async () => {
    const page = await render();
    const link = linkNamed(page, 'Add to Google Calendar');

    expect(link?.getAttribute('href')).toMatch(/^https:\/\/calendar\.google\.com\/calendar\//);
    expect(link?.getAttribute('href')).toContain('dates=20270310%2F20270311');
    expect(link?.getAttribute('target')).toBe('_blank');
    expect(link?.textContent).toContain('opens in a new tab');
    const note = page.querySelector(`#${link?.getAttribute('aria-describedby')}`);
    expect(note?.textContent).toContain('Google Calendar opens in a new tab');
  });

  it('offers the calendar file as a download made on the device', async () => {
    const page = await render();
    const link = linkNamed(page, 'Other calendars (.ics)');

    expect(link?.getAttribute('download')).toBe('residence-permit-deadline.ics');
    expect(link?.getAttribute('href')).toMatch(/^data:text\/calendar;/);
    expect(link?.getAttribute('target')).toBeNull();
    expect(fileText(page)).toContain('DTSTART;VALUE=DATE:20270310');
    expect(fileText(page)).toContain('DTSTAMP:20270220T120000Z');
  });

  it('adds the reminders to the file unless the student turns them off', async () => {
    const fixture = await open();
    const page = fixture.nativeElement as HTMLElement;
    expect(fileText(page).match(/BEGIN:VALARM/g)).toHaveLength(2);

    const box = page.querySelector<HTMLButtonElement>('[role="checkbox"]');
    expect(box?.getAttribute('aria-checked')).toBe('true');
    box?.click();
    await fixture.whenStable();

    expect(box?.getAttribute('aria-checked')).toBe('false');
    expect(fileText(page)).not.toContain('BEGIN:VALARM');
  });

  it('names the reminder checkbox by its label', async () => {
    const page = await render();
    const label = page.querySelector('label');

    expect(label?.querySelector('[role="checkbox"]')).not.toBeNull();
    expect(label?.textContent).toContain('Reminders in the file: 3 days and 1 day before, at 9:00');
  });

  it('says the due date', async () => {
    const page = await render();

    expect(page.querySelector('h2')?.textContent).toContain('Add the deadline to your calendar');
    expect(page.textContent).toContain('An all-day entry on Wed 10 March');
  });
});
