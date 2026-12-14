import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCalendarPlus, lucideDownload, lucideExternalLink } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmPopoverImports } from '@spartan-ng/helm/popover';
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
 * A small button next to the due chip opens both in a popover. The reminders 3 days and 1 day
 * before are only in the file; Google Calendar adds its own.
 */
@Component({
  selector: 'app-add-to-calendar',
  imports: [NgIcon, HlmButtonImports, HlmCheckboxImports, HlmPopoverImports],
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
   * A link to the calendar file, made on the device so nothing leaves it. It is a blob URL because
   * Safari on iPhone does not open a calendar file from a data URL.
   */
  protected readonly fileUrl = signal<string | null>(null);

  constructor() {
    effect((onCleanup) => {
      const text = calendarFile(this.event(), { now: this.now, reminders: this.reminders() });
      const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
      this.fileUrl.set(url);
      onCleanup(() => URL.revokeObjectURL(url));
    });
  }
}
