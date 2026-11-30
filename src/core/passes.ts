import type { Answers } from './answers';
import type { Pass } from './step';

export type PassAnswers = Pick<Answers, 'status' | 'stay' | 'under26'>;

/** The age the intake asks about. Passes with this age limit are the under-26 versions. */
const AGE_ASKED = 26;

/**
 * The passes to highlight in the price table, in the order of the step file. Follows the
 * notes for #89 in research/step-facts/stay-and-age.md:
 * - by EU or non-EU status and stay, from each pass's `highlight` lists;
 * - under 26: no pass for a lower age, and a highlighted under-26 pass replaces the passes
 *   without an age limit, as it costs less (non-EU students keep them, since the U26 passes
 *   are not highlighted for them);
 * - 26 or older: only passes without an age limit (the intake does not ask about 28);
 * - no age answer: by status and stay only.
 */
export function fittingPasses<T extends Pass>(passes: readonly T[], answers: PassAnswers): T[] {
  const forStay = passes.filter((pass) => pass.highlight[answers.status].includes(answers.stay));
  if (answers.under26 === 'no') return forStay.filter((pass) => pass.ageLimit === null);
  if (answers.under26 !== 'yes') return forStay;

  const forAge = forStay.filter((pass) => pass.ageLimit === null || pass.ageLimit >= AGE_ASKED);
  const hasUnder26Pass = forAge.some((pass) => pass.ageLimit === AGE_ASKED);
  return hasUnder26Pass ? forAge.filter((pass) => pass.ageLimit !== null) : forAge;
}
