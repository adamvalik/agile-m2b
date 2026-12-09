import {
  afterNextRender,
  Component,
  computed,
  inject,
  Injector,
  input,
  linkedSignal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { loadAnswers } from '../../../core/answers';
import { buildChecklist } from '../../../core/checklist';
import type { Step } from '../../../core/step';
import { type PlaceForSteps, placesForSteps } from '../../../core/step-places';
import { PlaceCard } from '../../place-card/place-card.component';
import { type MapPin, PlaceMap } from '../../place-map/place-map.component';
import { MARKER_CLASS } from '../../place-marker';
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
 */
@Component({
  selector: 'app-map-page',
  imports: [
    RouterLink,
    NgIcon,
    HlmButtonImports,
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
  protected readonly markerClass = MARKER_CLASS;

  /** The steps on the checklist that have at least one place, in checklist order. */
  protected readonly filterSteps = withPlaces(
    this.checklist,
    placesForSteps(this.places, this.checklist),
  );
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

  protected readonly pins = computed<MapPin[]>(() =>
    this.entries().map(({ place }, index) => ({
      id: place.id,
      number: index + 1,
      name: place.name,
      coordinates: place.coordinates,
    })),
  );

  /**
   * The selected place: the first one at the start and after a change of filter, unless the
   * place selected before is still shown.
   */
  protected readonly selectedId = linkedSignal<readonly PlaceForSteps<Step>[], string | null>({
    source: this.entries,
    computation: (entries, previous) => {
      const kept = previous?.value;
      if (kept && entries.some(({ place }) => place.id === kept)) return kept;
      return entries[0]?.place.id ?? null;
    },
  });

  protected readonly selected = computed(() => {
    const entries = this.entries();
    const index = entries.findIndex(({ place }) => place.id === this.selectedId());
    return index === -1 ? null : { entry: entries[index], number: index + 1 };
  });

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
