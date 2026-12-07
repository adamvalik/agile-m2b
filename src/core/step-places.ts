// The places for the student's own steps, for the map and its list (#132, part of #23).

import type { Place } from './place';
import type { Step } from './step';

/** The part of a step this module reads. Full steps fit too and are returned unchanged. */
export type PlaceStep = Pick<Step, 'id'>;

/** A place on the student's map, with the student's steps done there. */
export interface PlaceForSteps<S extends PlaceStep = PlaceStep> {
  readonly place: Place;
  /** The student's steps done at this place that pass the filter, in checklist order. */
  readonly steps: readonly S[];
}

/**
 * The places for the steps on the student's checklist.
 *
 * `checklist` is the student's checklist from `buildChecklist()`, so it holds only the steps
 * for EU or for non-EU students. A place shows when at least one of these steps is done there.
 * Step ids of a place that are not on the checklist are left out, so an EU student never gets
 * an office that only deals with the residence permit, nor sees that step on a shared office.
 * Everyday places and offices without steps never show, since they list no steps.
 *
 * `filter` holds the ids of the steps to show places for; ids that are not on the checklist
 * match nothing. Left out, every step on the checklist counts. An empty list shows no places.
 *
 * The places come in checklist order, by the first of their steps; places for the same step
 * keep the order of `places`.
 */
export function placesForSteps<S extends PlaceStep>(
  places: readonly Place[],
  checklist: readonly S[],
  filter?: readonly string[],
): PlaceForSteps<S>[] {
  const wanted = filter ? new Set(filter) : null;
  const shown = wanted ? checklist.filter((step) => wanted.has(step.id)) : checklist;

  return places
    .map((place) => ({ place, steps: shown.filter((step) => place.steps.includes(step.id)) }))
    .filter((entry) => entry.steps.length > 0)
    .sort((a, b) => shown.indexOf(a.steps[0]) - shown.indexOf(b.steps[0]));
}
