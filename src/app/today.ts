import { InjectionToken } from '@angular/core';

/**
 * Gives today's date. Pages read it once when they open, and the checklist and the timeline use
 * the same value, so they never disagree about whether the student has arrived. Tests provide a
 * fixed day instead of the real clock.
 */
export const TODAY = new InjectionToken<() => Date>('TODAY', {
  providedIn: 'root',
  factory: () => () => new Date(),
});
