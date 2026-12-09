import {
  afterNextRender,
  Component,
  computed,
  type ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowLeft,
  lucideArrowRight,
  lucideCircleQuestionMark,
  lucideExternalLink,
  lucideLightbulb,
  lucideRotateCcw,
} from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { formatLongDate, fromIsoDate } from '../../../core/arrival-date';
import type { Walkthrough } from '../../../core/step';
import { walkthroughPosition } from '../../../core/walkthrough';

/**
 * The booking walkthrough on the guide (#146): every field and choice of an Italian-only booking
 * site, one at a time, with its meaning and what to do. Back and Next move through them; on the
 * last one Next becomes "Start again", so the focus never falls off a button that disappears.
 */
@Component({
  selector: 'app-booking-walkthrough',
  imports: [NgIcon, HlmBadgeImports, HlmButtonImports, HlmCardImports],
  providers: [
    provideIcons({
      lucideArrowLeft,
      lucideArrowRight,
      lucideCircleQuestionMark,
      lucideExternalLink,
      lucideLightbulb,
      lucideRotateCcw,
    }),
  ],
  templateUrl: './booking-walkthrough.component.html',
})
export class BookingWalkthrough {
  readonly walkthrough = input.required<Walkthrough>();

  private readonly injector = inject(Injector);
  private readonly index = signal(0);
  private readonly nextButton = viewChild<ElementRef<HTMLElement>>('nextButton');

  /** The walkthrough is checked apart from the rest of the guide, so it shows its own date. */
  protected readonly lastChecked = computed(() => {
    const date = fromIsoDate(this.walkthrough().lastChecked);
    return date ? formatLongDate(date) : '';
  });

  protected readonly position = computed(() =>
    walkthroughPosition(this.walkthrough().items, this.index()),
  );

  protected back(): void {
    this.index.update((index) => Math.max(index - 1, 0));
    // Back is disabled on the first item, so the focus moves to Next.
    if (this.position()?.isFirst) this.focusNext();
  }

  protected next(): void {
    const position = this.position();
    this.index.set(position && !position.isLast ? position.number : 0);
  }

  private focusNext(): void {
    afterNextRender(() => this.nextButton()?.nativeElement.focus(), { injector: this.injector });
  }
}
