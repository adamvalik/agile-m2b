import { buildChecklist } from './checklist';
import { type ItemStep, toChecklistItems } from './checklist-items';
import { buildTimeline, type Timeline } from './timeline';
import {
  arrivalLine,
  arrivalText,
  countdownText,
  daysLeftText,
  phaseText,
  timelineMarks,
  timelineNote,
} from './timeline-view';

/** The design's example: a non-EU student arriving on Mon 1 March 2027 (design/README.md). */
const ARRIVAL = '2027-03-01';
const arrival = new Date(2027, 2, 1);
const beforeArrival = new Date(2027, 1, 18);
const firstWeek = new Date(2027, 2, 3);
const afterFirstWeek = new Date(2027, 2, 11);

const steps: ItemStep[] = [
  {
    id: 'residence-permit',
    title: 'Request your residence permit (permesso di soggiorno)',
    appliesTo: ['non-eu'],
    optional: false,
    startFromHome: false,
    requires: [],
    deadline: { workingDays: 8, countsFrom: 'arrival' },
  },
  {
    id: 'sim-card',
    title: 'Get an Italian SIM card',
    appliesTo: ['eu', 'non-eu'],
    optional: true,
    startFromHome: false,
    requires: [],
    deadline: null,
  },
  {
    id: 'tax-code',
    title: 'Get your tax code (codice fiscale)',
    appliesTo: ['eu', 'non-eu'],
    optional: false,
    startFromHome: true,
    requires: [],
    deadline: null,
  },
];

function timeline(today: Date, done: string[] = []): Timeline {
  const items = toChecklistItems(
    buildChecklist(steps, { status: 'non-eu' }),
    { arrivalDate: ARRIVAL },
    new Set(done),
    today,
  );
  return buildTimeline(items, ARRIVAL, today)!;
}

const item = (result: Timeline, id: string) =>
  result.phases.flatMap((group) => group.entries).find((e) => e.item.step.id === id)!.item;

describe('timelineMarks', () => {
  it('puts today first and the arrival day after the steps from home before arrival', () => {
    expect(timelineMarks(timeline(beforeArrival))).toEqual([
      { kind: 'today' },
      { kind: 'phase', phase: 'before-travel' },
      { kind: 'arrival', today: false },
      { kind: 'phase', phase: 'first-week' },
      { kind: 'phase', phase: 'later' },
    ]);
  });

  it('shows the arrival day as today on the arrival date', () => {
    expect(timelineMarks(timeline(arrival))).toEqual([
      { kind: 'arrival', today: true },
      { kind: 'phase', phase: 'first-week' },
      { kind: 'phase', phase: 'later' },
    ]);
  });

  it('puts the arrival day before today after the arrival date, with no before-travel phase', () => {
    expect(timelineMarks(timeline(firstWeek))).toEqual([
      { kind: 'arrival', today: false },
      { kind: 'today' },
      { kind: 'phase', phase: 'first-week' },
      { kind: 'phase', phase: 'later' },
    ]);
  });

  it('leaves out phases without steps', () => {
    const marks = timelineMarks({ arrived: false, daysUntilArrival: 3, phases: [] });
    expect(marks).toEqual([{ kind: 'today' }, { kind: 'arrival', today: false }]);
  });
});

describe('arrivalText', () => {
  it('counts the days until and since arrival', () => {
    expect(arrivalText(arrival, 11)).toEqual({
      title: 'Mon 1 March: you arrive in Bolzano',
      detail: 'In 11 days',
    });
    expect(arrivalText(arrival, 1).detail).toBe('Tomorrow');
    expect(arrivalText(arrival, 0)).toEqual({
      title: 'Today, Mon 1 March: you arrive in Bolzano',
      detail: null,
    });
    expect(arrivalText(arrival, -1)).toEqual({
      title: 'Mon 1 March: you arrived in Bolzano',
      detail: 'Yesterday',
    });
    expect(arrivalText(arrival, -10).detail).toBe('10 days ago');
  });
});

describe('phaseText', () => {
  it('names the phases as the screens do', () => {
    const before = timeline(beforeArrival);
    expect(phaseText('before-travel', before, arrival)).toEqual({
      title: 'Before you travel',
      detail: 'You can start these from home.',
    });
    expect(phaseText('first-week', before, arrival)).toEqual({
      title: 'In your first week',
      detail: 'From Mon 1 March, the day you arrive.',
    });
    expect(phaseText('first-week', timeline(firstWeek), arrival).detail).toBe(
      'From Mon 1 March, the day you arrived.',
    );
    expect(phaseText('later', before, arrival)).toEqual({
      title: 'Later or when you need it',
      detail: null,
    });
  });

  it('calls the first week "Since you arrived" once it is over', () => {
    expect(phaseText('first-week', timeline(afterFirstWeek), arrival)).toEqual({
      title: 'Since you arrived',
      detail: null,
    });
  });
});

describe('countdownText and arrivalLine', () => {
  it('count down to the arrival day', () => {
    expect(countdownText(11)).toBe('11 days until you arrive');
    expect(countdownText(1)).toBe('1 day until you arrive');
    expect(countdownText(0)).toBeNull();
    expect(countdownText(-3)).toBeNull();
  });

  it('say when the student arrives or arrived', () => {
    expect(arrivalLine(arrival, 11)).toBe('arriving Mon 1 March 2027');
    expect(arrivalLine(arrival, 0)).toBe('arriving today, Mon 1 March 2027');
    expect(arrivalLine(arrival, -1)).toBe('arrived Mon 1 March 2027, yesterday');
    expect(arrivalLine(arrival, -10)).toBe('arrived Mon 1 March 2027, 10 days ago');
  });
});

describe('daysLeftText', () => {
  it('counts the days left to a due date', () => {
    expect(daysLeftText(20)).toBe('20 days left');
    expect(daysLeftText(1)).toBe('1 day left');
    expect(daysLeftText(0)).toBe('Due today');
  });
});

describe('timelineNote', () => {
  it('gives the latest date for the permit and how the deadline is counted', () => {
    const permit = item(timeline(beforeArrival), 'residence-permit');
    expect(timelineNote(permit, beforeArrival, false)).toBe(
      'By Wed 10 March: 8 working days after you arrive, counting Saturdays.',
    );
  });

  it('still gives the date on the due day itself', () => {
    const due = new Date(2027, 2, 10, 18, 0);
    expect(timelineNote(item(timeline(due), 'residence-permit'), due, true)).toBe(
      'By Wed 10 March: 8 working days after you arrive, counting Saturdays.',
    );
  });

  it('says to act as soon as possible once the date has passed', () => {
    const permit = item(timeline(afterFirstWeek), 'residence-permit');
    expect(timelineNote(permit, afterFirstWeek, true)).toBe(
      'Was due Wed 10 March, 8 working days after you arrived. Do it as soon as you can.',
    );
  });

  it('gives other steps the checklist note', () => {
    expect(timelineNote(item(timeline(beforeArrival), 'tax-code'), beforeArrival, false)).toBe(
      'Start from home.',
    );
  });

  it('drops the advice on when to start once the student has arrived (#12)', () => {
    expect(timelineNote(item(timeline(firstWeek), 'tax-code'), firstWeek, true)).toBe('');
    expect(timelineNote(item(timeline(firstWeek), 'sim-card'), firstWeek, true)).toBe('');
  });
});
