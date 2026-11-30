import { isStay, type Stay, type Under26 } from './answers';
import { fittingPasses, type PassAnswers } from './passes';
import type { Audience, Pass } from './step';
import { findStep, loadSteps } from './steps';

function pass(name: string, ageLimit: number | null, eu: Stay[], nonEu: Stay[] = []): Pass {
  return {
    name,
    price: '€1',
    period: '30 days',
    ageLimit,
    highlight: { eu, 'non-eu': nonEu },
    whoCanGetIt: 'Anyone.',
  };
}

const passes = [
  pass('U26 Fix30', 26, ['semester']),
  pass('U26 Fix365', 26, ['year']),
  pass('Fix30', null, ['semester'], ['semester', 'year']),
  pass('Fix365', null, ['year']),
  pass('Flex', null, []),
  pass('Euregio', 28, [], ['year']),
];

function names(answers: PassAnswers, from: readonly Pass[] = passes): string[] {
  return fittingPasses(from, answers).map((p) => p.name);
}

const statuses: Audience[] = ['eu', 'non-eu'];
const stays: Stay[] = ['semester', 'year'];
const ages: (Under26 | undefined)[] = ['yes', 'no', 'prefer-not-to-say', undefined];

describe('fittingPasses', () => {
  // The two tables in the notes for #89 in research/step-facts/stay-and-age.md.
  it.each<[Audience, Stay, Under26 | undefined, string[]]>([
    ['eu', 'semester', 'yes', ['U26 Fix30']],
    ['eu', 'semester', 'no', ['Fix30']],
    ['eu', 'semester', undefined, ['U26 Fix30', 'Fix30']],
    ['eu', 'year', 'yes', ['U26 Fix365']],
    ['eu', 'year', 'no', ['Fix365']],
    ['eu', 'year', undefined, ['U26 Fix365', 'Fix365']],
    ['non-eu', 'semester', 'yes', ['Fix30']],
    ['non-eu', 'semester', 'no', ['Fix30']],
    ['non-eu', 'semester', undefined, ['Fix30']],
    ['non-eu', 'year', 'yes', ['Fix30', 'Euregio']],
    ['non-eu', 'year', 'no', ['Fix30']],
    ['non-eu', 'year', undefined, ['Fix30', 'Euregio']],
  ])(
    'highlights for a %s student staying a %s, under 26: %s',
    (status, stay, under26, expected) => {
      expect(names({ status, stay, under26 })).toEqual(expected);
    },
  );

  it('treats "prefer not to say" like no age answer', () => {
    for (const status of statuses) {
      for (const stay of stays) {
        expect(names({ status, stay, under26: 'prefer-not-to-say' })).toEqual(
          names({ status, stay }),
        );
      }
    }
  });

  it('never highlights a pass whose lists are empty, like the Flex', () => {
    for (const status of statuses) {
      for (const stay of stays) {
        for (const under26 of ages) {
          expect(names({ status, stay, under26 })).not.toContain('Flex');
        }
      }
    }
  });

  it('keeps the passes without an age limit when only a pass for an older age fits', () => {
    const list = [pass('Fix30', null, ['year']), pass('Euregio', 28, ['year'])];
    expect(names({ status: 'eu', stay: 'year', under26: 'yes' }, list)).toEqual([
      'Fix30',
      'Euregio',
    ]);
  });

  it('does not give an under-26 student a pass for a lower age', () => {
    const list = [pass('U19', 19, ['year']), pass('Fix365', null, ['year'])];
    expect(names({ status: 'eu', stay: 'year', under26: 'yes' }, list)).toEqual(['Fix365']);
    expect(names({ status: 'eu', stay: 'year' }, list)).toEqual(['U19', 'Fix365']);
  });

  it('keeps the order of the step file', () => {
    expect(names({ status: 'non-eu', stay: 'year' }, [...passes].reverse())).toEqual([
      'Euregio',
      'Fix30',
    ]);
  });
});

describe('the passes in the transport pass step', () => {
  const stepPasses = findStep(loadSteps(), 'transport-pass')?.passes ?? [];

  it('are there and are highlighted only for stays the intake asks about', () => {
    expect(stepPasses.length).toBeGreaterThan(0);
    for (const p of stepPasses) {
      for (const status of statuses) {
        expect(p.highlight[status].every(isStay)).toBe(true);
      }
    }
  });

  it('highlight at least one pass for every status, stay and age answer', () => {
    for (const status of statuses) {
      for (const stay of stays) {
        for (const under26 of ages) {
          const fitting = fittingPasses(stepPasses, { status, stay, under26 });
          expect(fitting.length, `${status}, ${stay}, under 26: ${under26}`).toBeGreaterThan(0);
        }
      }
    }
  });
});
