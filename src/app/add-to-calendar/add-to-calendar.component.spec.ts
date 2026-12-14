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

/** Opens the popover; its content is rendered in an overlay at the end of the page. */
async function openPopover(fixture: ComponentFixture<AddToCalendar>): Promise<HTMLElement> {
  trigger(fixture.nativeElement as HTMLElement)?.click();
  await fixture.whenStable();
  const content = document.querySelector<HTMLElement>('[data-slot="popover-content"]');
  if (!content) throw new Error('The popover did not open');
  return content;
}

async function render(): Promise<HTMLElement> {
  return openPopover(await open());
}

const trigger = (page: HTMLElement) =>
  [...page.querySelectorAll('button')].find((b) => b.textContent?.includes('Add to calendar'));

const linkNamed = (page: HTMLElement, text: string) =>
  [...page.querySelectorAll('a')].find((a) => a.textContent?.includes(text));

/** The calendar file behind the .ics link. */
const fileBehind = (page: HTMLElement): Blob => {
  const blob = files.get(linkNamed(page, 'Other calendars')?.getAttribute('href') ?? '');
  if (!blob) throw new Error('The .ics link has no file behind it');
  return blob;
};

/** The files that have a blob URL now; a revoked URL is removed. */
const files = new Map<string, Blob>();

describe('AddToCalendar', () => {
  beforeEach(() => {
    files.clear();
    let count = 0;
    vi.spyOn(URL, 'createObjectURL').mockImplementation((file) => {
      const url = `blob:test/${++count}`;
      files.set(url, file as Blob);
      return url;
    });
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation((url) => void files.delete(url));
  });

  afterEach(() => vi.restoreAllMocks());

  it('shows only a small button until the student opens it', async () => {
    const fixture = await open();
    const page = fixture.nativeElement as HTMLElement;

    expect(trigger(page)?.textContent).toContain('the deadline on Wed 10 March');
    expect(trigger(page)?.getAttribute('aria-expanded')).toBe('false');
    expect(document.querySelector('[data-slot="popover-content"]')).toBeNull();
  });

  it('opens a new Google Calendar event in a new tab and says so', async () => {
    const page = await render();
    const link = linkNamed(page, 'Add to Google Calendar');

    expect(link?.getAttribute('href')).toMatch(/^https:\/\/calendar\.google\.com\/calendar\//);
    expect(link?.getAttribute('href')).toContain('dates=20270310%2F20270311');
    expect(link?.getAttribute('target')).toBe('_blank');
    expect(link?.textContent).toContain('opens in a new tab');
    const note = document.getElementById(link?.getAttribute('aria-describedby') ?? '');
    expect(note?.textContent).toContain(
      'Opens Google Calendar in a new tab and sends it the step and the date',
    );
  });

  it('offers the calendar file as a download made on the device', async () => {
    const page = await render();
    const link = linkNamed(page, 'Other calendars (.ics)');

    expect(link?.getAttribute('download')).toBe('residence-permit-deadline.ics');
    // Safari on iPhone does not open a calendar file from a data URL (#127).
    expect(link?.getAttribute('href')).toMatch(/^blob:/);
    expect(fileBehind(page).type).toBe('text/calendar;charset=utf-8');
    expect(link?.getAttribute('target')).toBeNull();
    const text = await fileBehind(page).text();
    expect(text).toContain('DTSTART;VALUE=DATE:20270310');
    expect(text).toContain('DTSTAMP:20270220T120000Z');
    expect(page.textContent).toContain('Made on this device');
  });

  describe('on an iPhone (#127)', () => {
    const iphone = (browser: string) =>
      `Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ${browser} Mobile/15E148 Safari/604.1`;

    const pretendToBe = (userAgent: string) =>
      Object.defineProperty(navigator, 'userAgent', { configurable: true, value: userAgent });

    // Back to the test browser's own user agent, from its prototype.
    afterEach(() => delete (navigator as { userAgent?: string }).userAgent);

    it('opens the file in Calendar on Safari, instead of only saving it', async () => {
      pretendToBe(iphone('Version/18.1'));
      const page = await render();
      const link = linkNamed(page, 'Other calendars (.ics)');

      expect(link?.hasAttribute('download')).toBe(false);
      expect(link?.getAttribute('href')).toMatch(/^blob:/);
    });
  });

  it('adds the reminders to the file unless the student turns them off', async () => {
    const fixture = await open();
    const page = await openPopover(fixture);
    expect((await fileBehind(page).text()).match(/BEGIN:VALARM/g)).toHaveLength(2);

    const box = page.querySelector<HTMLButtonElement>('[role="checkbox"]');
    expect(box?.getAttribute('aria-checked')).toBe('true');
    box?.click();
    await fixture.whenStable();

    expect(box?.getAttribute('aria-checked')).toBe('false');
    expect(await fileBehind(page).text()).not.toContain('BEGIN:VALARM');
    expect(files.size).toBe(1);
  });

  it('frees the calendar file when the button is gone', async () => {
    const fixture = await open();
    expect(files.size).toBe(1);

    fixture.destroy();
    expect(files.size).toBe(0);
  });

  it('names the reminder checkbox by its label', async () => {
    const page = await render();
    const label = page.querySelector('label');

    expect(label?.querySelector('[role="checkbox"]')).not.toBeNull();
    expect(label?.textContent).toContain('Reminders in the file: 3 days and 1 day before, at 9:00');
  });

  it('says the due date', async () => {
    const page = await render();

    expect(page.textContent).toContain('Add the deadline on Wed 10 March');
  });
});
