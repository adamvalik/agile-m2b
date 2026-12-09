import { Component, computed, inject, input, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCalendarPlus, lucideDownload, lucideExternalLink } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { formatDueDate } from '../../core/arrival-date';
import {
  calendarFile,
  calendarFileName,
  type DeadlineEvent,
  googleCalendarLink,
} from '../../core/calendar';
import { TODAY } from '../today';

/**
 * Puts a step's deadline in the student's own calendar (#127, #136): a link that opens a new
 * event in Google Calendar, and a calendar file (.ics) for other calendars, made on the device.
 * The reminders 3 days and 1 day before are only in the file; Google Calendar adds its own.
 * Laid out like the place card (screen 14): a small Card with the actions in its footer.
 */
@Component({
  selector: 'app-add-to-calendar',
  imports: [NgIcon, HlmButtonImports, HlmCardImports, HlmCheckboxImports],
  providers: [provideIcons({ lucideCalendarPlus, lucideDownload, lucideExternalLink })],
  templateUrl: './add-to-calendar.component.html',
})
export class AddToCalendar {
  readonly event = input.required<DeadlineEvent>();

  /** When the page opened, for the file's DTSTAMP line. */
  private readonly now = inject(TODAY)();

  protected readonly reminders = signal(true);

  protected readonly due = computed(() => formatDueDate(this.event().date));
  protected readonly googleLink = computed(() => googleCalendarLink(this.event()));
  protected readonly fileName = computed(() => calendarFileName(this.event()));

  /**
   * The calendar file as a data URL, so the link works offline and nothing leaves the device.
   * A browser that cannot open it saves it, and the student opens it in their calendar app.
   */
  protected readonly fileUrl = computed(() => {
    const text = calendarFile(this.event(), { now: this.now, reminders: this.reminders() });
    return `data:text/calendar;charset=utf-8,${encodeURIComponent(text)}`;
  });
}
