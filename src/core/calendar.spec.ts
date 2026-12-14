import {
  type CalendarStep,
  type DeadlineEvent,
  calendarFile,
  calendarFileName,
  deadlineEvent,
  googleCalendarLink,
  isIosSafari,
} from './calendar';
import { dueDate } from './checklist-items';

const permit: CalendarStep = {
  id: 'residence-permit',
  title: 'Request your residence permit (permesso di soggiorno)',
  deadline: { workingDays: 8, countsFrom: 'arrival' },
  sources: [
    {
      title: 'Polizia di Stato: Il rilascio del permesso di soggiorno (Italian)',
      url: 'https://www.poliziadistato.it/articolo/225',
    },
    { title: 'Poste Italiane: Permessi di soggiorno (Italian)', url: 'https://www.poste.it/' },
  ],
};

/** The design's example: a non-EU student arriving on Mon 1 March 2027 (design/README.md). */
const arrival = new Date(2027, 2, 1);
const now = new Date(Date.UTC(2026, 11, 5, 14, 30, 0));

const description = [
  'Last day: Wed 10 March 2027 after 8 working days, counting Saturdays but not Sundays. Public holidays are not skipped, so the official last day may be later.',
  '',
  'Follow the official source, which comes first:',
  'Polizia di Stato: Il rilascio del permesso di soggiorno (Italian)',
  'https://www.poliziadistato.it/articolo/225',
  '',
  'Made by students, not an official unibz service.',
].join('\n');

function eventFor(step: CalendarStep = permit, from: Date = arrival): DeadlineEvent {
  const event = deadlineEvent(step, from);
  if (!event) throw new Error(`no calendar event for ${step.id}`);
  return event;
}

/** The logical lines of a calendar file, with folded lines joined again. */
function unfold(ics: string): string[] {
  return ics.replace(/\r\n /g, '').split('\r\n').slice(0, -1);
}

/** The value of the first line with this property name, for example "DTSTART". */
function property(ics: string, name: string): string | undefined {
  const line = unfold(ics).find((l) => l.startsWith(`${name}:`) || l.startsWith(`${name};`));
  return line?.slice(line.indexOf(':') + 1);
}

/** Undoes the escaping of a TEXT value. */
function unescapeText(text: string | undefined): string | undefined {
  return text?.replace(/\\([\\;,n])/g, (_, char: string) => (char === 'n' ? '\n' : char));
}

describe('deadlineEvent', () => {
  it('puts the event on the due date the checklist shows', () => {
    const event = eventFor();

    expect(event.date).toEqual(new Date(2027, 2, 10));
    expect(event.date).toEqual(dueDate(permit, arrival));
  });

  it('gives the step title after "Deadline:"', () => {
    expect(eventFor().title).toBe(
      'Deadline: Request your residence permit (permesso di soggiorno)',
    );
  });

  it('says how the date was counted, names the main official source and who made it', () => {
    const event = eventFor();

    expect(event.description).toBe(description);
    expect(event.sourceUrl).toBe('https://www.poliziadistato.it/articolo/225');
    expect(event.description).not.toContain('poste.it');
  });

  it('gives no event for a step without a deadline', () => {
    expect(deadlineEvent({ ...permit, deadline: null }, arrival)).toBeNull();
  });

  it('gives no event for a deadline that counts from entry into the Schengen area', () => {
    const step = { ...permit, deadline: { workingDays: 8, countsFrom: 'schengen-entry' as const } };

    expect(deadlineEvent(step, arrival)).toBeNull();
  });

  it('gives no event without an arrival date', () => {
    expect(deadlineEvent(permit, null)).toBeNull();
  });
});

describe('googleCalendarLink', () => {
  it('opens a new event in Google Calendar', () => {
    const url = new URL(googleCalendarLink(eventFor()));

    expect(`${url.origin}${url.pathname}`).toBe('https://calendar.google.com/calendar/render');
    expect(url.searchParams.get('action')).toBe('TEMPLATE');
  });

  it('fills in an all-day event on the due date', () => {
    const url = new URL(googleCalendarLink(eventFor()));

    expect(url.searchParams.get('dates')).toBe('20270310/20270311');
  });

  it('ends an all-day event on the last day of the year in the new year', () => {
    // Tue 22 December 2026 plus 8 days, skipping only Sundays, is Thu 31 December.
    const url = new URL(googleCalendarLink(eventFor(permit, new Date(2026, 11, 22))));

    expect(url.searchParams.get('dates')).toBe('20261231/20270101');
  });

  it('fills in the title and the description with the source link', () => {
    const url = new URL(googleCalendarLink(eventFor()));

    expect(url.searchParams.get('text')).toBe(eventFor().title);
    expect(url.searchParams.get('details')).toBe(description);
  });

  it('keeps characters that have a meaning in a link, such as & and #', () => {
    const url = new URL(googleCalendarLink(eventFor({ ...permit, title: 'Bank & SIM #1 + more' })));

    expect(url.searchParams.get('text')).toBe('Deadline: Bank & SIM #1 + more');
  });
});

describe('calendarFile', () => {
  const ics = calendarFile(eventFor(), { now, reminders: false });

  it('is a calendar with one event', () => {
    const lines = unfold(ics);

    expect(lines.slice(0, 2)).toEqual(['BEGIN:VCALENDAR', 'VERSION:2.0']);
    expect(lines.at(-1)).toBe('END:VCALENDAR');
    expect(lines.filter((l) => l === 'BEGIN:VEVENT')).toHaveLength(1);
  });

  it('is an all-day event on the due date', () => {
    expect(unfold(ics)).toContain('DTSTART;VALUE=DATE:20270310');
    expect(unfold(ics)).toContain('DTEND;VALUE=DATE:20270311');
  });

  it('ends an all-day event on the last day of the year in the new year', () => {
    const file = calendarFile(eventFor(permit, new Date(2026, 11, 22)), { now, reminders: false });

    expect(property(file, 'DTSTART')).toBe('20261231');
    expect(property(file, 'DTEND')).toBe('20270101');
  });

  it('has the title, the description and the source link', () => {
    expect(unescapeText(property(ics, 'SUMMARY'))).toBe(eventFor().title);
    expect(unescapeText(property(ics, 'DESCRIPTION'))).toBe(description);
    expect(property(ics, 'URL')).toBe('https://www.poliziadistato.it/articolo/225');
  });

  it('escapes commas, semicolons, backslashes and line breaks in the text', () => {
    const file = calendarFile(eventFor({ ...permit, title: 'Tax code; ID, form \\ AA4' }), {
      now,
      reminders: false,
    });

    expect(property(file, 'SUMMARY')).toBe('Deadline: Tax code\\; ID\\, form \\\\ AA4');
    expect(property(file, 'DESCRIPTION')).toContain('may be later.\\n\\nFollow');
  });

  it('with reminders, reminds at 9:00 three days and one day before', () => {
    const file = calendarFile(eventFor(), { now, reminders: true });
    const triggers = unfold(file).filter((l) => l.startsWith('TRIGGER:'));

    expect(triggers).toEqual(['TRIGGER:-P2DT15H', 'TRIGGER:-PT15H']);
    expect(unfold(file).filter((l) => l === 'BEGIN:VALARM')).toHaveLength(2);
  });

  it('without reminders, has none', () => {
    expect(ics).not.toContain('VALARM');
  });

  it('is stamped with the time it was made, in UTC', () => {
    expect(property(ics, 'DTSTAMP')).toBe('20261205T143000Z');
  });

  it('gives the same deadline the same id, whenever the file is made', () => {
    const later = calendarFile(eventFor(), { now: new Date(), reminders: true });

    expect(property(ics, 'UID')).toBe('residence-permit-20270310@m2b-agile.vercel.app');
    expect(property(later, 'UID')).toBe(property(ics, 'UID'));
  });

  it('ends every line with CRLF and folds lines longer than 75 bytes', () => {
    const encoder = new TextEncoder();

    expect(ics.endsWith('\r\n')).toBe(true);
    expect(ics).not.toMatch(/[^\r]\n/);
    for (const line of ics.split('\r\n')) {
      expect(encoder.encode(line).length).toBeLessThanOrEqual(75);
    }
  });

  it('folds lines without splitting an escape such as \\n or \\,', () => {
    const commas = calendarFile(eventFor({ ...permit, title: 'a,'.repeat(60) }), {
      now,
      reminders: false,
    });

    for (const file of [ics, commas]) {
      for (const line of file.split('\r\n')) {
        // An odd number of backslashes at the end of a line would be half of an escape.
        expect((/\\*$/.exec(line)?.[0].length ?? 0) % 2).toBe(0);
      }
    }
    expect(unescapeText(property(commas, 'SUMMARY'))).toBe(`Deadline: ${'a,'.repeat(60)}`);
  });

  it('folds lines without splitting a character of more than one byte', () => {
    const title = 'Südtirolmobil Service Desk: Abo für Studierende '.repeat(4);
    const file = calendarFile(eventFor({ ...permit, title }), { now, reminders: false });
    const encoder = new TextEncoder();

    for (const line of file.split('\r\n')) {
      expect(encoder.encode(line).length).toBeLessThanOrEqual(75);
    }
    expect(unescapeText(property(file, 'SUMMARY'))).toBe(`Deadline: ${title}`);
  });
});

describe('calendarFileName', () => {
  it('names the file after the step', () => {
    expect(calendarFileName(eventFor())).toBe('residence-permit-deadline.ics');
  });
});

describe('isIosSafari', () => {
  const iphoneSafari =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
  const macSafari =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15';
  const iphoneChrome =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1';
  const iphoneInstagram =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 357.0.0.25.101';
  const androidChrome =
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';

  it('is true for Safari on an iPhone, and on an iPad that says it is a Mac', () => {
    expect(isIosSafari({ userAgent: iphoneSafari, maxTouchPoints: 5 })).toBe(true);
    expect(isIosSafari({ userAgent: macSafari, maxTouchPoints: 5 })).toBe(true);
  });

  it('is false for Safari on a Mac', () => {
    expect(isIosSafari({ userAgent: macSafari, maxTouchPoints: 0 })).toBe(false);
  });

  it('is false for other browsers on an iPhone and for Android', () => {
    expect(isIosSafari({ userAgent: iphoneChrome, maxTouchPoints: 5 })).toBe(false);
    expect(isIosSafari({ userAgent: iphoneInstagram, maxTouchPoints: 5 })).toBe(false);
    expect(isIosSafari({ userAgent: androidChrome, maxTouchPoints: 5 })).toBe(false);
  });
});
