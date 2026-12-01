import { formatArrivalDate, formatDueDate } from './arrival-date';
import { type ChecklistItem, stepNote } from './checklist-items';
import { daysBetween, type Phase, type Timeline } from './timeline';

/**
 * One point on the timeline line (design/mobile/11 and 12): today, the arrival day or a phase
 * with its steps. `arrival` with `today: true` is the arrival day itself, shown as one point.
 */
export type TimelineMark =
  | { readonly kind: 'today' }
  | { readonly kind: 'arrival'; readonly today: boolean }
  | { readonly kind: 'phase'; readonly phase: Phase };

/**
 * The points of the timeline from top to bottom. Before the arrival date: today, the steps from
 * home, the arrival day, the first week, later. From the arrival date on: the arrival day, today,
 * the first week, later. Phases without steps are left out.
 */
export function timelineMarks(
  timeline: Pick<Timeline, 'arrived' | 'daysUntilArrival' | 'phases'>,
): TimelineMark[] {
  const marks: TimelineMark[] = [];
  const addPhase = (phase: Phase) => {
    if (timeline.phases.some((group) => group.phase === phase))
      marks.push({ kind: 'phase', phase });
  };

  if (!timeline.arrived) {
    marks.push({ kind: 'today' });
    addPhase('before-travel');
    marks.push({ kind: 'arrival', today: false });
  } else if (timeline.daysUntilArrival === 0) {
    marks.push({ kind: 'arrival', today: true });
  } else {
    marks.push({ kind: 'arrival', today: false }, { kind: 'today' });
  }
  addPhase('first-week');
  addPhase('later');
  return marks;
}

export interface MarkText {
  readonly title: string;
  readonly detail: string | null;
}

/** "Mon 1 March: you arrive in Bolzano" with "In 11 days", or "you arrived" with "10 days ago". */
export function arrivalText(arrival: Date, daysUntilArrival: number): MarkText {
  const date = formatDueDate(arrival);
  if (daysUntilArrival === 0)
    return { title: `Today, ${date}: you arrive in Bolzano`, detail: null };
  if (daysUntilArrival > 0) {
    return {
      title: `${date}: you arrive in Bolzano`,
      detail: daysUntilArrival === 1 ? 'Tomorrow' : `In ${daysUntilArrival} days`,
    };
  }
  return {
    title: `${date}: you arrived in Bolzano`,
    detail: capitalize(daysAgo(-daysUntilArrival)),
  };
}

/** The heading of a phase and the line under it. */
export function phaseText(
  phase: Phase,
  timeline: Pick<Timeline, 'arrived' | 'firstWeekOver'>,
  arrival: Date,
): MarkText {
  switch (phase) {
    case 'before-travel':
      return { title: 'Before you travel', detail: 'You can start these from home.' };
    case 'first-week':
      if (timeline.firstWeekOver) return { title: 'Since you arrived', detail: null };
      return {
        title: 'In your first week',
        detail: `From ${formatDueDate(arrival)}, the day you ${timeline.arrived ? 'arrived' : 'arrive'}.`,
      };
    case 'later':
      return { title: 'Later or when you need it', detail: null };
  }
}

/** The countdown at the top before the arrival date: "11 days until you arrive". */
export function countdownText(daysUntilArrival: number): string | null {
  if (daysUntilArrival <= 0) return null;
  return `${daysUntilArrival} ${daysUntilArrival === 1 ? 'day' : 'days'} until you arrive`;
}

/**
 * The arrival date in the answers at the top: "arriving Mon 1 March 2027", "arriving today, Mon 1
 * March 2027" or "arrived Mon 1 March 2027, 10 days ago".
 */
export function arrivalLine(arrival: Date, daysUntilArrival: number): string {
  const date = formatArrivalDate(arrival);
  if (daysUntilArrival > 0) return `arriving ${date}`;
  if (daysUntilArrival === 0) return `arriving today, ${date}`;
  return `arrived ${date}, ${daysAgo(-daysUntilArrival)}`;
}

/** The badge next to a due date: "20 days left", "1 day left" or "Due today". */
export function daysLeftText(daysLeft: number): string {
  if (daysLeft === 0) return 'Due today';
  return `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left`;
}

/**
 * The line under a step on the timeline. A step with a due date names the latest day and how the
 * deadline is counted (#12): "By Wed 10 March: 8 working days after you arrive, counting
 * Saturdays.", or once it has passed, "Was due Wed 10 March, ... Do it as soon as you can."
 * Other steps get the checklist note from `stepNote()`, without the advice on when to start once
 * the student has arrived, so the note can be empty.
 */
export function timelineNote(item: ChecklistItem, today: Date, arrived: boolean): string {
  const deadline = item.step.deadline;
  const due = item.dueDate;
  if (!deadline || !due || item.state === 'done' || item.waitsFor.length > 0) {
    return stepNote(item, arrived);
  }

  const days = `${deadline.workingDays} working ${deadline.workingDays === 1 ? 'day' : 'days'}`;
  if (daysBetween(today, due) < 0) {
    return `Was due ${formatDueDate(due)}, ${days} after you arrived. Do it as soon as you can.`;
  }
  return `By ${formatDueDate(due)}: ${days} after you arrive, counting Saturdays.`;
}

function daysAgo(days: number): string {
  return days === 1 ? 'yesterday' : `${days} days ago`;
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
