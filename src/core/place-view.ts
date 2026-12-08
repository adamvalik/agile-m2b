// What the place card on the map page shows about a place (#133, part of #23): whether to book,
// the opening hours day by day and a link for directions. A fact that no source gives is shown
// as unknown, never as "closed" or "no" (Definition of Done, point 12).

import type { Appointment, Coordinates, OpeningHours, TimeSlot, Weekday } from './place';
import { WEEKDAYS } from './place';

/** Short day names for the opening hours, starting on Monday. */
export const WEEKDAY_NAMES: Readonly<Record<Weekday, string>> = {
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
  sun: 'Sun',
};

/** One day of the opening hours on the place card. */
export interface DayHours {
  readonly day: Weekday;
  /** "Mon" to "Sun". */
  readonly name: string;
  /** One line per slot, such as ["08:00–13:00", "13:30–15:00"], or ["Closed"] or ["Unknown"]. */
  readonly lines: readonly string[];
  /** False when no source gives the hours for this day. */
  readonly known: boolean;
}

/**
 * One time slot as "08:30–13:00", with "by phone" or "by phone or video call" when it is not in
 * person.
 */
export function formatSlot(slot: TimeSlot): string {
  const time = `${slot.from}–${slot.to}`;
  if (!slot.by || slot.by.length === 0) return time;
  const ways = slot.by.map((way) => (way === 'phone' ? 'phone' : 'video call'));
  return `${time} by ${ways.join(' or ')}`;
}

/**
 * The opening hours for every day of the week, Monday first, with one line per slot. A day
 * without slots is "Closed"; a day no source gives (null) is "Unknown".
 */
export function openingHoursByDay(hours: OpeningHours): DayHours[] {
  return WEEKDAYS.map((day) => {
    const slots = hours.days[day];
    const name = WEEKDAY_NAMES[day];
    if (slots === null) return { day, name, lines: ['Unknown'], known: false };
    if (slots.length === 0) return { day, name, lines: ['Closed'], known: true };
    return { day, name, lines: slots.map(formatSlot), known: true };
  });
}

/**
 * Whether the student has to book, for the badge on the place card. A place without opening
 * hours gets the label for "unknown".
 */
export function appointmentLabel(appointment: Appointment | undefined): string {
  switch (appointment) {
    case 'required':
      return 'By appointment only';
    case 'possible':
      return 'Walk in, or book to save time';
    case 'none':
      return 'Walk in, no booking needed';
    case 'unknown':
    case undefined:
      return 'Booking: unknown';
  }
}

/**
 * A Google Maps link with directions to the place. Only the place's coordinates go into the
 * link, nothing about the student; Google Maps picks the starting point itself when the student
 * opens it.
 */
export function directionsLink({ lat, lon }: Coordinates): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`;
}
