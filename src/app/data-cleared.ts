import { Service, signal } from '@angular/core';

/**
 * Tells the first page that the student has just cleared their data, so it can say so once
 * (#147, design/mobile/16-first-page-data-cleared.png).
 */
@Service()
export class DataCleared {
  private readonly justCleared = signal(false);

  /** Called by "Clear my data" once the data is gone. */
  mark(): void {
    this.justCleared.set(true);
  }

  /** True only on the first read after clearing, so the message shows once. */
  take(): boolean {
    const cleared = this.justCleared();
    this.justCleared.set(false);
    return cleared;
  }
}
