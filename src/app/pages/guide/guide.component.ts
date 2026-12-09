import {
  afterNextRender,
  Component,
  computed,
  type ElementRef,
  effect,
  inject,
  Injector,
  input,
  viewChild,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCheck,
  lucideChevronLeft,
  lucideCircleCheck,
  lucideCircleX,
  lucideMap,
  lucideMapPin,
  lucideShieldCheck,
  lucideUndo2,
} from '@ng-icons/lucide';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { loadAnswers } from '../../../core/answers';
import { formatDueDate, formatLongDate, fromIsoDate } from '../../../core/arrival-date';
import { deadlineEvent } from '../../../core/calendar';
import { dueDate, stepShortName, stepsNeeding } from '../../../core/checklist-items';
import { fittingPasses, type PassAnswers, passNote } from '../../../core/passes';
import { placesForSteps } from '../../../core/step-places';
import { findStep, mainSource } from '../../../core/steps';
import { AddToCalendar } from '../../add-to-calendar/add-to-calendar.component';
import { DoneMarks } from '../../done-marks';
import { PLACES } from '../../places';
import { STEPS } from '../../steps';
import { BookingWalkthrough } from './booking-walkthrough.component';

/**
 * The guide for one step (sketch 07), read from its file in content/steps/. Under the facts the
 * student marks the step done, or undoes the mark (#79, sketches 09 and 10). A step with passes
 * (the transport pass) shows them as a price table and marks the ones that fit the student (#89,
 * sketch 13). A step booked on an Italian-only site (the tax code) walks through the booking
 * field by field (#146). A step with places lists them under "Where to go" and links to them on
 * the map (#134). A step with a due date offers, next to its due chip, to put the deadline in the
 * student's calendar until it is done (#136).
 */
@Component({
  selector: 'app-guide',
  imports: [
    RouterLink,
    NgIcon,
    AddToCalendar,
    HlmAlertImports,
    HlmBadgeImports,
    HlmButtonImports,
    HlmTableImports,
    BookingWalkthrough,
  ],
  providers: [
    provideIcons({
      lucideCheck,
      lucideChevronLeft,
      lucideCircleCheck,
      lucideCircleX,
      lucideMap,
      lucideMapPin,
      lucideShieldCheck,
      lucideUndo2,
    }),
  ],
  templateUrl: './guide.component.html',
})
export class Guide {
  /** The step id from the URL, /steps/:id. */
  readonly id = input.required<string>();

  private readonly steps = inject(STEPS);
  private readonly places = inject(PLACES);
  private readonly answers = loadAnswers();
  private readonly marks = inject(DoneMarks);
  private readonly injector = inject(Injector);

  protected readonly done = computed(() => this.marks.ids().has(this.id()));
  protected readonly saved = this.marks.saved;

  private readonly markButton = viewChild<ElementRef<HTMLElement>>('markButton');
  private readonly undoButton = viewChild<ElementRef<HTMLElement>>('undoButton');

  protected readonly step = computed(() => findStep(this.steps, this.id()));
  protected readonly source = computed(() => {
    const step = this.step();
    return step ? mainSource(step) : undefined;
  });
  protected readonly lastChecked = computed(() => {
    const date = fromIsoDate(this.step()?.lastChecked ?? '');
    return date ? formatLongDate(date) : '';
  });

  /** The places where this step is done (#134), in the order of the place files. */
  protected readonly stepPlaces = computed(() => {
    const step = this.step();
    return step ? placesForSteps(this.places, [step]).map(({ place }) => place) : [];
  });

  /**
   * Whether the map shows this step: it shows only the places for the steps on the student's
   * checklist, so a guide opened without answers, or for a step of the other status, does not
   * link there.
   */
  protected readonly onMap = computed(() => {
    const status = this.answers?.status;
    return !!status && !!this.step()?.appliesTo.includes(status);
  });

  /** Steps on this student's checklist that wait for this one. */
  protected readonly neededFor = computed(() => {
    const status = this.answers?.status;
    const onChecklist = status
      ? this.steps.filter((step) => step.appliesTo.includes(status))
      : this.steps;
    return stepsNeeding(onChecklist, this.id()).map((step) => stepShortName(step.title));
  });

  private readonly arrival = this.answers ? fromIsoDate(this.answers.arrivalDate) : null;

  protected readonly due = computed(() => {
    const step = this.step();
    const date = step ? dueDate(step, this.arrival) : null;
    return date ? formatDueDate(date) : null;
  });

  /** The deadline as a calendar entry, or null for a step without a due date. */
  protected readonly deadline = computed(() => {
    const step = this.step();
    return step ? deadlineEvent(step, this.arrival) : null;
  });

  /**
   * The passes in the price table (#89), in the order of the step file. Without answers nothing is
   * marked; the rules for marking and the labels are in core/passes.ts.
   */
  protected readonly passes = computed(() => {
    const passes = this.step()?.passes ?? [];
    const answers = this.answers;
    const fitting = new Set(answers ? fittingPasses(passes, answers) : []);
    return passes.map((pass) => ({
      pass,
      fits: fitting.has(pass),
      note: answers ? passNote(pass, answers) : null,
    }));
  });

  /** The answers the marks are based on, for example "non-EU citizen, one semester, under 26". */
  protected readonly passesFor = this.answers ? describeForPasses(this.answers) : null;

  constructor() {
    const title = inject(Title);
    effect(() => {
      title.setTitle(`${this.step()?.title ?? 'Step not found'} | First weeks in Bolzano`);
    });
  }

  /**
   * Marks the step done or undoes it. The button the student pressed is replaced by the other
   * one, so focus moves to it and keyboard users stay in place.
   */
  protected toggleDone(): void {
    this.marks.toggle(this.id());
    afterNextRender(
      () => (this.done() ? this.undoButton() : this.markButton())?.nativeElement.focus(),
      { injector: this.injector },
    );
  }
}

function describeForPasses(answers: PassAnswers): string {
  const parts = [
    answers.status === 'eu' ? 'EU citizen' : 'non-EU citizen',
    answers.stay === 'semester' ? 'one semester' : 'a full year',
  ];
  if (answers.under26 === 'yes') parts.push('under 26');
  if (answers.under26 === 'no') parts.push('26 or older');
  return parts.join(', ');
}
