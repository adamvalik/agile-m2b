import { fromIsoDate } from './arrival-date';
import type { ChecklistItem, ItemStep } from './checklist-items';

/**
 * The phases of the timeline (#12, design/mobile/11-timeline-before-arrival.png):
 * - `before-travel`: required steps that can start from home, only before the arrival date
 * - `first-week`: required steps to do in Bolzano; after the arrival date, also the steps that
 *   could have started from home. After the first week the screen calls it "Since you arrived".
 * - `later`: optional steps, done when the student needs them
 */
export type Phase = 'before-travel' | 'first-week' | 'later';

/** The phases in the order the timeline shows them. */
export const PHASES: readonly Phase[] = ['before-travel', 'first-week', 'later'];

/** Days in the first week, counting the arrival day. */
const FIRST_WEEK_DAYS = 7;

export interface TimelineEntry<T extends ItemStep = ItemStep> {
  readonly item: ChecklistItem<T>;
  readonly phase: Phase;
  /** Calendar days from today to the due date: 0 on the day itself, below 0 once it has passed. Null without a due date or once the step is done. */
  readonly daysLeft: number | null;
  /** The due date has passed and the step is not done. */
  readonly overdue: boolean;
}

export interface TimelinePhase<T extends ItemStep = ItemStep> {
  readonly phase: Phase;
  readonly entries: readonly TimelineEntry<T>[];
}

export interface Timeline<T extends ItemStep = ItemStep> {
  /** Calendar days from today to the arrival date: 11 means "in 11 days", -10 means "10 days ago". */
  readonly daysUntilArrival: number;
  /** Today is the arrival date or later, so the before-travel phase is gone. */
  readonly arrived: boolean;
  /** The first 7 days, counting the arrival day, are over: "In your first week" becomes "Since you arrived". */
  readonly firstWeekOver: boolean;
  /** The phases with at least one step, in timeline order. */
  readonly phases: readonly TimelinePhase<T>[];
  /**
   * What to do now: required steps that are neither done nor waiting, in the current phase
   * (before travel until the arrival date, then the first week), plus any overdue step.
   * Done steps are never here (#13).
   */
  readonly now: readonly TimelineEntry<T>[];
}

/**
 * Puts the checklist items (from `toChecklistItems`) on the timeline, from today, the arrival
 * date and each step's due date. Returns null when the arrival date is not a real day.
 *
 * Steps keep their checklist order inside each phase, and a done step stays in its phase.
 * Due dates come from `dueDate()` in checklist-items.ts, so the checklist and the timeline
 * always show the same date.
 */
export function buildTimeline<T extends ItemStep>(
  items: readonly ChecklistItem<T>[],
  arrivalDate: string,
  today: Date,
): Timeline<T> | null {
  const arrival = fromIsoDate(arrivalDate);
  if (!arrival) return null;

  const daysUntilArrival = daysBetween(today, arrival);
  const arrived = daysUntilArrival <= 0;
  const firstWeekOver = -daysUntilArrival >= FIRST_WEEK_DAYS;

  const entries = items.map((item): TimelineEntry<T> => {
    const done = item.state === 'done';
    const daysLeft = item.dueDate && !done ? daysBetween(today, item.dueDate) : null;
    return {
      item,
      phase: phaseOf(item.step, arrived),
      daysLeft,
      overdue: daysLeft !== null && daysLeft < 0,
    };
  });

  const phases = PHASES.map((phase) => ({
    phase,
    entries: entries.filter((entry) => entry.phase === phase),
  })).filter((group) => group.entries.length > 0);

  const current: Phase = arrived ? 'first-week' : 'before-travel';
  const now = entries.filter(
    (entry) =>
      entry.overdue ||
      (entry.phase === current && (entry.item.state === 'next' || entry.item.state === 'todo')),
  );

  return { daysUntilArrival, arrived, firstWeekOver, phases, now };
}

/** The phase of one step. After the arrival date nothing is "before travel" any more. */
export function phaseOf(
  step: Pick<ItemStep, 'optional' | 'startFromHome'>,
  arrived: boolean,
): Phase {
  if (step.optional) return 'later';
  if (step.startFromHome && !arrived) return 'before-travel';
  return 'first-week';
}

/** Whole calendar days from `from` to `to`, ignoring the time of day and summer time changes. */
export function daysBetween(from: Date, to: Date): number {
  const day = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((day(to) - day(from)) / 86_400_000);
}
