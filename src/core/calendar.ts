// A step's deadline as an entry in the student's own calendar (#127, #135): a calendar file
// (.ics) for any calendar app, and a link that opens a new event in Google Calendar.
//
// Both are made on the device from the step and the arrival date, and nothing here sends
// anything: the file is plain text the app offers as a download, and the link sends the step
// and its date to Google only when the student taps it.

import { formatArrivalDate, toIsoDate } from './arrival-date';
import { dueDate } from './checklist-items';
import type { Step } from './step';

/** The parts of a step a calendar entry needs. */
export type CalendarStep = Pick<Step, 'id' | 'title' | 'deadline' | 'sources'>;

/** One all-day calendar entry on the last day of a step's deadline. */
export interface DeadlineEvent {
  readonly stepId: string;
  readonly title: string;
  /** The due date, as a local calendar day. */
  readonly date: Date;
  /** Plain text with line breaks: how the date was counted, the official source, who made it. */
  readonly description: string;
  /** The step's main official source. */
  readonly sourceUrl: string;
}

const APP_DOMAIN = 'm2b-agile.vercel.app';

/**
 * The calendar entry for a step's deadline, or null when the step has no due date. The date is
 * the one the checklist shows, from `dueDate()`.
 */
export function deadlineEvent(step: CalendarStep, arrival: Date | null): DeadlineEvent | null {
  const date = dueDate(step, arrival);
  if (!step.deadline || !date) return null;

  const source = step.sources[0];
  return {
    stepId: step.id,
    title: `Deadline: ${step.title}`,
    date,
    // addWorkingDays() skips only Sundays. Public holidays do not count either (Ministry of the
    // Interior), so around a holiday the date is a few days early, never late.
    description: [
      `Last day: ${formatArrivalDate(date)} after ${step.deadline.workingDays} working days, counting Saturdays but not Sundays. Public holidays are not skipped, so the official last day may be later.`,
      '',
      'Follow the official source, which comes first:',
      source.title,
      source.url,
      '',
      'Made by students, not an official unibz service.',
    ].join('\n'),
    sourceUrl: source.url,
  };
}

/**
 * A link that opens Google Calendar with a new all-day event: the title, the date and the
 * description filled in. Google adds its own default reminders.
 */
export function googleCalendarLink(event: DeadlineEvent): string {
  const params = [
    ['action', 'TEMPLATE'],
    ['text', event.title],
    ['dates', `${compactDate(event.date)}/${compactDate(nextDay(event.date))}`],
    ['details', event.description],
  ];
  const query = params.map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&');
  return `https://calendar.google.com/calendar/render?${query}`;
}

export interface CalendarFileOptions {
  /** When the file is made, for its DTSTAMP line. */
  readonly now: Date;
  /** true adds two reminders at 9:00: three days before and one day before the deadline. */
  readonly reminders: boolean;
}

/**
 * A calendar file (.ics, RFC 5545) with the deadline as an all-day event, for Apple Calendar,
 * Outlook and other calendar apps. The UID depends only on the step and the date, so adding the
 * same deadline twice gives the same event.
 */
export function calendarFile(
  event: DeadlineEvent,
  { now, reminders }: CalendarFileOptions,
): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//M2B//First weeks in Bolzano//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event.stepId}-${compactDate(event.date)}@${APP_DOMAIN}`,
    `DTSTAMP:${utcTimestamp(now)}`,
    `DTSTART;VALUE=DATE:${compactDate(event.date)}`,
    `DTEND;VALUE=DATE:${compactDate(nextDay(event.date))}`,
    `SUMMARY:${escapeText(event.title)}`,
    `DESCRIPTION:${escapeText(event.description)}`,
    `URL:${event.sourceUrl}`,
    'TRANSP:TRANSPARENT',
    ...(reminders ? [...reminder(event, '-P2DT15H'), ...reminder(event, '-PT15H')] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(foldLine).join('\r\n') + '\r\n';
}

/** The name to save the calendar file under, for example "residence-permit-deadline.ics". */
export function calendarFileName(event: DeadlineEvent): string {
  return `${event.stepId}-deadline.ics`;
}

/**
 * A reminder before an all-day event. The trigger counts back from midnight at the start of the
 * deadline day: -PT15H is 9:00 the day before, -P2DT15H is 9:00 three days before.
 */
function reminder(event: DeadlineEvent, trigger: string): string[] {
  return [
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(event.title)}`,
    `TRIGGER:${trigger}`,
    'END:VALARM',
  ];
}

/** A local calendar day as YYYYMMDD. */
function compactDate(date: Date): string {
  return toIsoDate(date).replaceAll('-', '');
}

function nextDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
}

/** A moment in UTC as YYYYMMDDTHHMMSSZ. */
function utcTimestamp(date: Date): string {
  return date
    .toISOString()
    .replace(/\.\d{3}Z$/, 'Z')
    .replace(/[-:]/g, '');
}

/** Escapes a TEXT value: backslashes, semicolons, commas and line breaks. */
function escapeText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/**
 * Folds a line longer than 75 bytes (UTF-8) into several, each continuation starting with a
 * space. It never splits a character, nor an escape such as "\n" or "\,", which the standard
 * allows but some calendar apps may read wrongly.
 */
function foldLine(line: string): string {
  const parts: string[] = [];
  let part = '';
  let bytes = 0;
  for (const piece of line.match(/\\.|./gsu) ?? []) {
    const size = utf8Size(piece);
    const limit = parts.length === 0 ? 75 : 74; // a continuation line starts with a space
    if (bytes + size > limit) {
      parts.push(part);
      part = '';
      bytes = 0;
    }
    part += piece;
    bytes += size;
  }
  parts.push(part);
  return parts.join('\r\n ');
}

/** The length of a text in UTF-8 bytes. */
function utf8Size(text: string): number {
  let size = 0;
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0;
    size += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }
  return size;
}

/** What the browser says about itself, as `navigator` gives it. */
export interface BrowserInfo {
  readonly userAgent: string;
  readonly maxTouchPoints: number;
}

/**
 * Whether the browser is Safari on an iPhone or iPad. Safari there adds a calendar file to
 * Calendar only when the link does not ask to save it (the `download` attribute); with it, the
 * file just goes to Downloads (#127). iPadOS says it is a Mac, so a Mac with touch counts too.
 * Other browsers on iOS (Chrome, Firefox, Edge) and in-app browsers keep the download.
 */
export function isIosSafari({ userAgent, maxTouchPoints }: BrowserInfo): boolean {
  const ios =
    /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);
  const otherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(userAgent);
  return ios && /Safari\//.test(userAgent) && !otherBrowser;
}
