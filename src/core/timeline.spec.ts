import { buildChecklist } from './checklist';
import { type ItemStep, toChecklistItems } from './checklist-items';
import { loadSteps } from './steps';
import { buildTimeline, daysBetween, type Phase, phaseOf, type Timeline } from './timeline';

const confirmed = (step: string) => ({ step, status: 'confirmed' as const });
const unknown = (step: string) => ({ step, status: 'unknown' as const });

/** The five official steps with the same fields as the files in content/steps/. */
const steps: ItemStep[] = [
  {
    id: 'bank-account',
    title: 'Open an Italian bank account',
    appliesTo: ['eu', 'non-eu'],
    optional: true,
    startFromHome: false,
    requires: [confirmed('tax-code'), confirmed('residence-permit'), unknown('sim-card')],
    deadline: null,
  },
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
    requires: [unknown('tax-code')],
    deadline: null,
  },
  {
    id: 'tax-code',
    title: 'Get your tax code (codice fiscale)',
    appliesTo: ['eu', 'non-eu'],
    optional: false,
    startFromHome: true,
    requires: [unknown('residence-permit')],
    deadline: null,
  },
  {
    id: 'transport-pass',
    title: 'Get your transport pass',
    appliesTo: ['eu', 'non-eu'],
    optional: false,
    startFromHome: true,
    requires: [confirmed('tax-code'), unknown('residence-permit'), unknown('sim-card')],
    deadline: null,
  },
];

/** The design's example: a non-EU student arriving on Mon 1 March 2027 (design/README.md). */
const ARRIVAL = '2027-03-01';

function timeline(
  today: Date,
  { status = 'non-eu', done = [] }: { status?: 'eu' | 'non-eu'; done?: string[] } = {},
): Timeline {
  const ordered = buildChecklist(steps, { status });
  const items = toChecklistItems(ordered, { arrivalDate: ARRIVAL }, new Set(done));
  const result = buildTimeline(items, ARRIVAL, today);
  if (!result) throw new Error('expected a timeline');
  return result;
}

function phaseIds(result: Timeline): Partial<Record<Phase, string[]>> {
  return Object.fromEntries(
    result.phases.map((group) => [group.phase, group.entries.map((e) => e.item.step.id)]),
  );
}

const entry = (result: Timeline, id: string) =>
  result.phases.flatMap((group) => group.entries).find((e) => e.item.step.id === id);

const nowIds = (result: Timeline) => result.now.map((e) => e.item.step.id);

describe('buildTimeline before arrival', () => {
  // Screen 11: today Thu 18 February 2027, tax code done.
  const result = timeline(new Date(2027, 1, 18), { done: ['tax-code'] });

  it('counts the days until arrival', () => {
    expect(result.daysUntilArrival).toBe(11);
    expect(result.arrived).toBe(false);
    expect(result.firstWeekOver).toBe(false);
  });

  it('puts steps that can start from home before travel, the rest in the first week or later', () => {
    expect(phaseIds(result)).toEqual({
      'before-travel': ['tax-code', 'transport-pass'],
      'first-week': ['residence-permit'],
      later: ['bank-account', 'sim-card'],
    });
  });

  it('gives a future deadline its days left', () => {
    const permit = entry(result, 'residence-permit');
    expect(permit?.item.dueDate).toEqual(new Date(2027, 2, 10));
    expect(permit?.daysLeft).toBe(20);
    expect(permit?.overdue).toBe(false);
  });

  it('shows what to do now from the before-travel phase, without done steps', () => {
    expect(nowIds(result)).toEqual(['transport-pass']);
  });

  it('starts with the before-travel phase when nothing is done yet', () => {
    expect(nowIds(timeline(new Date(2027, 1, 18)))).toEqual(['tax-code']);
  });
});

describe('buildTimeline after arrival', () => {
  // Screen 12: today Thu 11 March 2027, tax code done, residence permit not done.
  const result = timeline(new Date(2027, 2, 11), { done: ['tax-code'] });

  it('counts the days since arrival', () => {
    expect(result.daysUntilArrival).toBe(-10);
    expect(result.arrived).toBe(true);
    expect(result.firstWeekOver).toBe(true);
  });

  it('drops the before-travel phase and moves its steps to the first week', () => {
    expect(phaseIds(result)).toEqual({
      'first-week': ['residence-permit', 'tax-code', 'transport-pass'],
      later: ['bank-account', 'sim-card'],
    });
  });

  it('marks a step past its due date as overdue', () => {
    const permit = entry(result, 'residence-permit');
    expect(permit?.daysLeft).toBe(-1);
    expect(permit?.overdue).toBe(true);
  });

  it('keeps done steps in their phase but out of what to do now', () => {
    expect(entry(result, 'tax-code')?.item.state).toBe('done');
    expect(nowIds(result)).toEqual(['residence-permit', 'transport-pass']);
  });

  it('is not overdue on the due date itself', () => {
    const permit = entry(timeline(new Date(2027, 2, 10)), 'residence-permit');
    expect(permit?.daysLeft).toBe(0);
    expect(permit?.overdue).toBe(false);
  });

  it('counts a done step with a deadline neither as overdue nor as days left', () => {
    const permit = entry(
      timeline(new Date(2027, 2, 11), { done: ['residence-permit'] }),
      'residence-permit',
    );
    expect(permit?.daysLeft).toBeNull();
    expect(permit?.overdue).toBe(false);
  });

  it('treats the arrival day as arrived and the first week as running', () => {
    const onArrival = timeline(new Date(2027, 2, 1));
    expect(onArrival.daysUntilArrival).toBe(0);
    expect(onArrival.arrived).toBe(true);
    expect(onArrival.firstWeekOver).toBe(false);
  });

  it('ends the first week after 7 days, counting the arrival day', () => {
    expect(timeline(new Date(2027, 2, 7)).firstWeekOver).toBe(false);
    expect(timeline(new Date(2027, 2, 8)).firstWeekOver).toBe(true);
  });
});

describe('what to do now', () => {
  it('leaves out waiting and optional steps', () => {
    const result = timeline(new Date(2027, 2, 2), { status: 'eu' });
    // The transport pass waits for the tax code; the bank account and SIM card are optional.
    expect(entry(result, 'transport-pass')?.item.state).toBe('waiting');
    expect(nowIds(result)).toEqual(['tax-code']);
  });

  it('is empty once every required step is done', () => {
    const result = timeline(new Date(2027, 2, 2), {
      done: ['tax-code', 'transport-pass', 'residence-permit'],
    });
    expect(result.now).toEqual([]);
  });
});

describe('buildTimeline input', () => {
  it('returns null for an arrival date that is not a real day', () => {
    expect(buildTimeline([], '2027-02-30', new Date(2027, 1, 1))).toBeNull();
  });

  it('puts the real step files on the timeline for every status', () => {
    for (const status of ['eu', 'non-eu'] as const) {
      const ordered = buildChecklist(loadSteps(), { status });
      const items = toChecklistItems(ordered, { arrivalDate: ARRIVAL });
      const result = buildTimeline(items, ARRIVAL, new Date(2027, 1, 18));
      const placed = result?.phases.flatMap((group) => group.entries).length;
      expect(placed).toBe(ordered.length);
    }
  });
});

describe('phaseOf', () => {
  it('puts optional steps later, before and after arrival', () => {
    expect(phaseOf({ optional: true, startFromHome: true }, false)).toBe('later');
    expect(phaseOf({ optional: true, startFromHome: true }, true)).toBe('later');
  });
});

describe('daysBetween', () => {
  it('counts calendar days and ignores the time of day', () => {
    expect(daysBetween(new Date(2027, 1, 18, 23, 30), new Date(2027, 2, 1, 0, 15))).toBe(11);
  });

  it('is not thrown off by the change to summer time', () => {
    // Italy moves the clocks forward on Sun 28 March 2027.
    expect(daysBetween(new Date(2027, 2, 27), new Date(2027, 2, 29))).toBe(2);
  });
});
