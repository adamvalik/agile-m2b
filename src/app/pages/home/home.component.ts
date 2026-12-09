import { afterNextRender, Component, type ElementRef, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCalendar, lucideCircleCheck, lucideLock, lucideShieldCheck } from '@ng-icons/lucide';
import { HlmAlertImports } from '@spartan-ng/helm/alert';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { DataCleared } from '../../data-cleared';

@Component({
  selector: 'app-home',
  imports: [RouterLink, NgIcon, HlmAlertImports, HlmButtonImports],
  providers: [provideIcons({ lucideCalendar, lucideCircleCheck, lucideLock, lucideShieldCheck })],
  templateUrl: './home.component.html',
})
export class Home {
  /** "Clear my data" has just run: say that the data was removed (#147, sketch 16). */
  protected readonly cleared = inject(DataCleared).take();

  private readonly notice = viewChild<ElementRef<HTMLElement>>('notice');

  constructor() {
    // The "Clear my data" button is gone, so the focus moves to the message instead.
    if (this.cleared) afterNextRender(() => this.notice()?.nativeElement.focus());
  }
}
