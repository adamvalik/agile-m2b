// Loads the places the app shows on the map (#130).
//
// The data comes from src/core/places.generated.ts, which scripts/build-steps.mjs
// writes from content/places/ before every start, test and build. Code in the app
// should get places from here, never from the generated file directly.

import type { Place } from './place';
import { placeData } from './places.generated';

/** All places from content/places/, checked and sorted by id. */
export function loadPlaces(): readonly Place[] {
  return placeData;
}

/** The place with the given id, or undefined if there is none. */
export function findPlace(places: readonly Place[], id: string): Place | undefined {
  return places.find((place) => place.id === id);
}
