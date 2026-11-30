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

/**
 * The label next to a pass in the price table, or null. Follows the notes for #89:
 * - non-EU students: a pass highlighted for EU students but never for non-EU students (the U26
 *   passes and the Fix365) may still be open to them, but that is unknown, so it says to ask.
 *   Once the research confirms it and the pass gets `highlight` stays for non-EU students,
 *   the label goes away;
 * - 26 or older: a student may still be under the age limit of a pass for older students (the
 *   Euregio Ticket Students, under 28). The intake does not ask about that age, so the pass is
 *   not highlighted but gets this label.
 * A pass whose age limit the student is already over gets no label.
 */
export function passNote(pass: Pass, answers: PassAnswers): string | null {
  const limit = pass.ageLimit;
  const is26OrOlder = answers.under26 === 'no';
  if (is26OrOlder && limit !== null && limit <= AGE_ASKED) return null;

  const onlyForEu = pass.highlight.eu.length > 0 && pass.highlight['non-eu'].length === 0;
  if (answers.status === 'non-eu' && onlyForEu) {
    return 'Ask the südtirolmobil Service Desk if you qualify.';
  }
  if (is26OrOlder && limit !== null) return `If you are under ${limit}.`;
  return null;
}
