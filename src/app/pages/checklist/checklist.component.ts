import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowRight, lucideMapPin, lucidePlane } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { loadAnswers } from '../../../core/answers';
import { formatDueDate, fromIsoDate } from '../../../core/arrival-date';
import { buildChecklist } from '../../../core/checklist';
import {
  type ChecklistItem,
  checklistProgress,
  toChecklistItems,
} from '../../../core/checklist-items';
import { placesForSteps } from '../../../core/step-places';
import { buildTimeline, type Phase } from '../../../core/timeline';
import {
  arrivalLine,
  arrivalText,
  capitalize,
  countdownText,
  daysLeftText,
  phaseText,
  timelineMarks,
  timelineNote,
} from '../../../core/timeline-view';
import { ClearData } from '../../clear-data/clear-data.component';
import { DoneMarks } from '../../done-marks';
import { PLACES } from '../../places';
import { STEPS } from '../../steps';
import { TODAY } from '../../today';

/**
 * The student's personal checklist (#52), built from the saved answers each time it opens, so
 * changed answers (#49) give a new list. The route guard sends students without answers to the
 * intake first. The summary at the top counts the required steps done and names the next step
 * (#80). The steps sit on a timeline (#84): before you travel, the arrival day, the first week
 * and later, with today marked on it. Each row has a checkbox to mark the step done or undo it
 * (#79); the link opens its guide. When the map has places for the student's steps, a link
 * under the summary opens it (#134).
 */
@Component({
  selector: 'app-checklist',
  imports: [RouterLink, NgIcon, ClearData, HlmBadgeImports, HlmButtonImports, HlmCheckboxImports],
  providers: [provideIcons({ lucideArrowRight, lucideMapPin, lucidePlane })],
  templateUrl: './checklist.component.html',
})
export class Checklist {
  protected readonly answers = loadAnswers();

  private readonly ordered = this.answers ? buildChecklist(inject(STEPS), this.answers) : [];

  protected readonly marks = inject(DoneMarks);

  /** Whether the map has a place for at least one step on the checklist (#134). */
  protected readonly hasPlaces = placesForSteps(inject(PLACES), this.ordered).length > 0;

  /** Read once, so the next step and the timeline agree on whether the student has arrived. */
  private readonly today = inject(TODAY)();

  protected readonly items = computed(() =>
    this.answers ? toChecklistItems(this.ordered, this.answers, this.marks.ids(), this.today) : [],
  );

  protected readonly progress = computed(() => checklistProgress(this.items()));

  private readonly arrivalDate = this.answers ? fromIsoDate(this.answers.arrivalDate) : null;

  protected readonly timeline = computed(() =>
    this.answers ? buildTimeline(this.items(), this.answers.arrivalDate, this.today) : null,
  );

  protected readonly timelineMarks = computed(() => {
    const timeline = this.timeline();
    return timeline ? timelineMarks(timeline) : [];
  });

  protected readonly countdown = computed(() => {
    const timeline = this.timeline();
    return timeline ? countdownText(timeline.daysUntilArrival) : null;
  });

  protected readonly status = this.answers?.status === 'eu' ? 'EU citizen' : 'Non-EU citizen';

  protected readonly stay = this.answers?.stay === 'year' ? 'a full year' : 'one semester';

  /** "arriving Mon 1 March 2027" or "arrived Mon 1 March 2027, 10 days ago". */
  protected readonly arrival = computed(() => {
    const timeline = this.timeline();
    return this.arrivalDate && timeline
      ? arrivalLine(this.arrivalDate, timeline.daysUntilArrival)
      : '';
  });

  protected readonly todayText = `Today, ${formatDueDate(this.today)}`;

  protected arrivalText() {
    const timeline = this.timeline();
    return this.arrivalDate && timeline
      ? arrivalText(this.arrivalDate, timeline.daysUntilArrival)
      : { title: '', detail: null };
  }

  protected phaseText(phase: Phase) {
    const timeline = this.timeline();
    return this.arrivalDate && timeline
      ? phaseText(phase, timeline, this.arrivalDate)
      : { title: '', detail: null };
  }

  protected entriesOf(phase: Phase) {
    return this.timeline()?.phases.find((group) => group.phase === phase)?.entries ?? [];
  }

  /** The phase the student is in: before travel until the arrival date, then the first week. */
  protected isCurrent(phase: Phase): boolean {
    return phase === (this.timeline()?.arrived ? 'first-week' : 'before-travel');
  }

  protected note(item: ChecklistItem): string {
    return timelineNote(item, this.today, this.timeline()?.arrived ?? false);
  }

  protected readonly capitalize = capitalize;
  protected readonly daysLeftText = daysLeftText;
  protected readonly formatDueDate = formatDueDate;
}
