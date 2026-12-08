import { InjectionToken } from '@angular/core';
import type { Place } from '../core/place';
import { loadPlaces } from '../core/places';

/**
 * All places from content/places/ (#130). Inject it with `inject(PLACES)`;
 * tests can provide their own list instead of the real place files.
 */
export const PLACES = new InjectionToken<readonly Place[]>('PLACES', {
  providedIn: 'root',
  factory: loadPlaces,
});
