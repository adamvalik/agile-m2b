import { Component, computed, type ElementRef, input, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideClock, lucideExternalLink, lucideMapPin } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { formatLongDate, fromIsoDate } from '../../core/arrival-date';
import { CATEGORY_LABELS, isEveryday } from '../../core/everyday-places';
import { appointmentLabel, directionsLink, openingHoursByDay } from '../../core/place-view';
import type { Step } from '../../core/step';
import type { PlaceForSteps } from '../../core/step-places';
import { markerClass } from '../place-marker';

/**
 * The selected place on the map page (#133, sketch 14): its number, the student's steps done
 * there (each linked to its guide), whether to book, the address, the opening hours day by day,
 * its sources with the last-checked date, and a link for directions. A fact no source gives
 * says "unknown".
 *
 * An everyday place (#143) has a square, lettered marker and names its category, such as
 * "Groceries", in place of the steps; it says whether to book only when a source says booking
 * is needed or saves time.
 */
@Component({
  selector: 'app-place-card',
  imports: [RouterLink, NgIcon, HlmBadgeImports, HlmButtonImports, HlmCardImports],
  providers: [provideIcons({ lucideClock, lucideExternalLink, lucideMapPin })],
  templateUrl: './place-card.component.html',
})
export class PlaceCard {
  readonly entry = input.required<PlaceForSteps<Step>>();
  /** The place's number (or letter, for an everyday place) on the map and in the list. */
  readonly label = input.required<string>();

  private readonly title = viewChild.required<ElementRef<HTMLElement>>('title');

  protected readonly place = computed(() => this.entry().place);
  protected readonly steps = computed(() => this.entry().steps);
  protected readonly titleId = computed(() => `place-${this.place().id}`);
  protected readonly everyday = computed(() => isEveryday(this.place()));
  protected readonly markerClass = computed(() => markerClass(this.everyday()));
  protected readonly category = computed(() => {
    const place = this.place();
    return isEveryday(place) ? CATEGORY_LABELS[place.category] : null;
  });
  /** An everyday place shows the booking badge only when booking matters. */
  protected readonly showAppointment = computed(() => {
    const appointment = this.place().openingHours?.appointment;
    return !this.everyday() || appointment === 'required' || appointment === 'possible';
  });

  /** Always shown: a place without opening hours says "Booking: unknown". */
  protected readonly appointment = computed(() =>
    appointmentLabel(this.place().openingHours?.appointment),
  );
  protected readonly days = computed(() => {
    const hours = this.place().openingHours;
    return hours ? openingHoursByDay(hours) : null;
  });
  protected readonly directions = computed(() => directionsLink(this.place().coordinates));
  protected readonly lastChecked = computed(() => {
    const date = fromIsoDate(this.place().lastChecked);
    return date ? formatLongDate(date) : this.place().lastChecked;
  });

  /** Moves the focus to the place's name, after the student picked it in the list. */
  focusTitle(): void {
    this.title().nativeElement.focus();
  }
}
