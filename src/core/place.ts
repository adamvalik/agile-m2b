// Types for one place on the map, matching content/place.schema.json (#130).
// The place data itself is generated from content/places/ at build time.

import type { Source } from './step';

/**
 * "office" is an office, such as one where a step is done; only offices list steps. The
 * others are everyday places, shown on their own map layer and never as official steps.
 */
export type PlaceCategory =
  'office' | 'unibz' | 'housing' | 'groceries' | 'shopping' | 'health' | 'transport' | 'bike';

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

/** The days of the week in the order to show them, starting on Monday. */
export const WEEKDAYS: readonly Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

/**
 * "required": by appointment only. "possible": walk in, but booking saves time.
 * "none": just walk in. "unknown": no source says.
 */
export type Appointment = 'required' | 'possible' | 'none' | 'unknown';

export interface TimeSlot {
  /** Opening time as HH:MM, for example "08:30". */
  readonly from: string;
  /** Closing time as HH:MM, always later than `from`. */
  readonly to: string;
  /** Only when the slot is not in person: by phone, or by phone or video call. */
  readonly by?: readonly ('phone' | 'video')[];
}

export interface OpeningHours {
  readonly appointment: Appointment;
  /**
   * Every day of the week: its time slots in order, [] if closed, null if no source gives that
   * day. A place file may leave out closed days; the build writes them as [].
   */
  readonly days: Readonly<Record<Weekday, readonly TimeSlot[] | null>>;
  /** Anything the days cannot say, one line each. */
  readonly notes?: readonly string[];
}

export interface Coordinates {
  readonly lat: number;
  readonly lon: number;
}

export interface Place {
  /** The file name without .json, for example "agenzia-entrate-bolzano". */
  readonly id: string;
  readonly name: string;
  readonly category: PlaceCategory;
  /** Ids of the steps done here; can be empty for an office, always empty for everyday places. */
  readonly steps: readonly string[];
  /** null if no source confirms it. */
  readonly address: string | null;
  readonly coordinates: Coordinates;
  /** null if no source gives the hours. */
  readonly openingHours: OpeningHours | null;
  /** Official sources; the first one is the main source. */
  readonly sources: readonly Source[];
  /** Date the facts were last checked, as YYYY-MM-DD. */
  readonly lastChecked: string;
}
