import {
  afterNextRender,
  Component,
  computed,
  inject,
  Injector,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { loadAnswers } from '../../../core/answers';
import { buildChecklist } from '../../../core/checklist';
import {
  CATEGORY_LABELS,
  type EverydayCategory,
  everydayLabel,
  everydayPlaces,
} from '../../../core/everyday-places';
import type { Step } from '../../../core/step';
import { type PlaceForSteps, placesForSteps } from '../../../core/step-places';
import { PlaceCard } from '../../place-card/place-card.component';
import { type MapPin, PlaceMap } from '../../place-map/place-map.component';
import { markerClass } from '../../place-marker';
import { PLACES } from '../../places';
import { STEPS } from '../../steps';

/** The filter value for the places of every step on the checklist. */
const ALL_STEPS = 'all';

/**
 * Where to go (#133, part of #23; sketch 14): the offices for the steps on the student's
 * checklist on a map, the selected place's card and the same places as a list for keyboard and
 * screen reader users. The places can be filtered by step, and a link like /map?step=tax-code
 * (#161) starts the filter at that step. Each place has the same number on the map, on its card
 * and in the list.
 *
 * Everyday places (#143, part of #123), such as unibz buildings, shops and places to get a bike,
 * are a layer of their own that the student switches on and off. They have square, lettered pins
 * and their own part of the list, so they are never mistaken for official steps. The layer starts
 * off, unless no step on the checklist has a place, so the map is never empty.
 */
@Component({
  selector: 'app-map-page',
  imports: [
    RouterLink,
    NgIcon,
    HlmButtonImports,
    HlmCheckboxImports,
    HlmLabelImports,
    HlmSelectImports,
    PlaceCard,
    PlaceMap,
  ],
  providers: [provideIcons({ lucideChevronLeft })],
  templateUrl: './map.component.html',
})
export class MapPage {
  private readonly places = inject(PLACES);
  private readonly injector = inject(Injector);
  private readonly answers = loadAnswers();
  private readonly checklist: readonly Step[] = this.answers
    ? buildChecklist(inject(STEPS), this.answers)
    : [];

  protected readonly allSteps = ALL_STEPS;
  protected readonly stepMarkerClass = markerClass(false);
  protected readonly everydayMarkerClass = markerClass(true);

  /** The steps on the checklist that have at least one place, in checklist order. */
  protected readonly filterSteps = withPlaces(
    this.checklist,
    placesForSteps(this.places, this.checklist),
  );
  /** The everyday places, by category; the same whatever the student's answers. */
  protected readonly everyday = everydayPlaces(this.places);

  /** Whether the everyday layer is on: off at the start, unless no step has a place. */
  protected readonly showEveryday = signal(this.filterSteps.length === 0);

  /** The step from the link /map?step=<id>, set by the router (withComponentInputBinding). */
  readonly step = input<string>();

  /**
   * A step id, or ALL_STEPS. It starts at the linked step when that step has places for this
   * student, and at all steps otherwise; the student can change it.
   */
  protected readonly filter = linkedSignal(() => {
    const step = this.step();
    return step && this.filterSteps.some(({ id }) => id === step) ? step : ALL_STEPS;
  });
  protected readonly filterLabel = (value: string): string =>
    value === ALL_STEPS
      ? 'All your steps'
      : (this.filterSteps.find((step) => step.id === value)?.title ?? '');

  protected readonly entries = computed(() => {
    const filter = this.filter();
    return placesForSteps(this.places, this.checklist, filter === ALL_STEPS ? undefined : [filter]);
  });

  /** The pins of the offices for the student's steps, numbered from 1. */
  protected readonly stepPins = computed<MapPin[]>(() =>
    this.entries().map(({ place }, index) => ({
      id: place.id,
      label: String(index + 1),
      name: place.name,
      coordinates: place.coordinates,
    })),
  );

  /** The pins of the everyday places, lettered from A, with their category for the list. */
  protected readonly everydayPins: readonly (MapPin & { category: string })[] = this.everyday.map(
    (place, index) => ({
      id: place.id,
      label: everydayLabel(index),
      name: place.name,
      coordinates: place.coordinates,
      everyday: true,
      category: CATEGORY_LABELS[place.category as EverydayCategory],
    }),
  );

  /** Every pin on the map: the offices, and the everyday places when their layer is on. */
  protected readonly pins = computed<readonly MapPin[]>(() =>
    this.showEveryday() ? [...this.stepPins(), ...this.everydayPins] : this.stepPins(),
  );

  /**
   * The selected place: the first one at the start and after a change of filter, unless the
   * place selected before is still shown.
   */
  protected readonly selectedId = linkedSignal<readonly MapPin[], string | null>({
    source: this.pins,
    computation: (pins, previous) => {
      const kept = previous?.value;
      if (kept && pins.some((pin) => pin.id === kept)) return kept;
      return pins[0]?.id ?? null;
    },
  });

  /** The selected place for its card, with its number or letter. */
  protected readonly selected = computed<{ entry: PlaceForSteps<Step>; label: string } | null>(
    () => {
      const id = this.selectedId();
      const entries = this.entries();
      const index = entries.findIndex(({ place }) => place.id === id);
      if (index !== -1) return { entry: entries[index], label: String(index + 1) };

      const everydayIndex = this.everyday.findIndex((place) => place.id === id);
      if (everydayIndex === -1 || !this.showEveryday()) return null;
      return {
        entry: { place: this.everyday[everydayIndex], steps: [] },
        label: everydayLabel(everydayIndex),
      };
    },
  );

  private readonly card = viewChild(PlaceCard);

  /** The titles of the student's steps done at the place with this list index. */
  protected stepTitles(index: number): string {
    return (this.entries()[index]?.steps ?? []).map((step) => step.title).join(', ');
  }

  /** Picked in the list: show the place's card and move the focus to it. */
  protected choose(id: string): void {
    this.selectedId.set(id);
    afterNextRender(() => this.card()?.focusTitle(), { injector: this.injector });
  }
}

/** The steps of the checklist that at least one of the places is for. */
function withPlaces(
  checklist: readonly Step[],
  entries: readonly PlaceForSteps<Step>[],
): readonly Step[] {
  const ids = new Set(entries.flatMap(({ steps }) => steps.map((step) => step.id)));
  return checklist.filter((step) => ids.has(step.id));
}
