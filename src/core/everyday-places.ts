// The everyday places for their own layer on the map (#143, part of #123): unibz buildings,
// student residences, shops, pharmacies, stations and places to get a bike. They are never
// official steps, so they are kept apart from the places for the student's steps.

import type { Place, PlaceCategory } from './place';

/** The categories of everyday places, in the order the map list shows them. */
export type EverydayCategory = Exclude<PlaceCategory, 'office'>;

export const EVERYDAY_CATEGORIES: readonly EverydayCategory[] = [
  'unibz',
  'housing',
  'groceries',
  'shopping',
  'health',
  'transport',
  'bike',
];

/** The name of each category on the map, such as "Groceries" under a supermarket. */
export const CATEGORY_LABELS: Readonly<Record<EverydayCategory, string>> = {
  unibz: 'unibz',
  housing: 'Student housing',
  groceries: 'Groceries',
  shopping: 'Shopping',
  health: 'Health',
  transport: 'Transport',
  bike: 'Bike',
};

/** True for a place on the everyday layer, false for an office. */
export function isEveryday(place: Place): place is Place & { category: EverydayCategory } {
  return place.category !== 'office';
}

/**
 * The everyday places, by category in the order of EVERYDAY_CATEGORIES; places of the same
 * category keep the order of `places`. Offices never show here, even those without steps.
 */
export function everydayPlaces(places: readonly Place[]): Place[] {
  const rank = (place: Place): number =>
    EVERYDAY_CATEGORIES.indexOf(place.category as EverydayCategory);
  return places.filter(isEveryday).sort((a, b) => rank(a) - rank(b));
}

/**
 * The letter of the everyday place with this index on the map, in its card and in the list:
 * A to Z, then AA, AB and so on. Letters keep these pins apart from the numbered offices for the
 * student's steps without relying on colour.
 */
export function everydayLabel(index: number): string {
  let label = '';
  let rest = index;
  do {
    label = String.fromCharCode(65 + (rest % 26)) + label;
    rest = Math.floor(rest / 26) - 1;
  } while (rest >= 0);
  return label;
}
