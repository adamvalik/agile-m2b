// Types for one step of the checklist, matching content/step.schema.json (#43).
// The step data itself is generated from content/steps/ at build time (#44).

import type { Stay } from './answers';

/** Who a step applies to. */
export type Audience = 'eu' | 'non-eu';

/** A step that must be done first. "unknown" links are not shown as firm requirements. */
export interface StepLink {
  readonly step: string;
  readonly status: 'confirmed' | 'unknown';
}

export interface Deadline {
  readonly workingDays: number;
  readonly countsFrom: 'arrival' | 'schengen-entry';
}

export interface Source {
  readonly title: string;
  readonly url: string;
}

export interface BringItem {
  readonly text: string;
  readonly optional?: boolean;
}

export interface Guide {
  readonly whatItIs: readonly string[];
  readonly bring: readonly BringItem[];
  readonly fromHome?: readonly string[];
  readonly afterArrival?: readonly string[];
  readonly commonMistakes: readonly string[];
  readonly whatComesNext: readonly string[];
}

export interface Pass {
  readonly name: string;
  readonly price: string;
  /** How long the pass is valid. */
  readonly period: string;
  /** Only for people under this age when they order; null if the pass has no age rule. */
  readonly ageLimit: number | null;
  /**
   * The stays to highlight the pass for, by EU or non-EU status. An empty list means never,
   * for example the Flex Pass, or a pass non-EU students may not be able to get.
   */
  readonly highlight: Readonly<Record<Audience, readonly Stay[]>>;
  readonly whoCanGetIt: string;
}

/** One field or choice of a booking site, in the order the site shows them (#15). */
export interface WalkthroughItem {
  /** The page of the site, for example "Scelta ufficio (choose the office)". */
  readonly page: string;
  /** The field or choice as the site writes it. */
  readonly label: string;
  /** What the label means in English. */
  readonly meaning: string;
  /** What to enter or choose. */
  readonly do: string;
  readonly tip?: string;
  /** Something our sources do not answer, shown as unknown. */
  readonly unknown?: string;
}

export interface Walkthrough {
  /** The page where the booking starts. */
  readonly url: string;
  /** Date the walkthrough was last checked against the booking site, as YYYY-MM-DD. */
  readonly lastChecked: string;
  /** What to know before starting. */
  readonly before: readonly string[];
  readonly items: readonly WalkthroughItem[];
}

export interface Step {
  /** The file name without .json, for example "tax-code". */
  readonly id: string;
  readonly title: string;
  readonly appliesTo: readonly Audience[];
  readonly optional: boolean;
  readonly startFromHome: boolean;
  readonly requires: readonly StepLink[];
  readonly deadline: Deadline | null;
  /** Official sources; the first one is the main source. */
  readonly sources: readonly Source[];
  /** Date the facts were last checked, as YYYY-MM-DD. */
  readonly lastChecked: string;
  readonly guide: Guide;
  /** Only on the transport pass, in the order to show them. */
  readonly passes?: readonly Pass[];
  /** Only on a step booked on a site in another language, like the tax code (#15). */
  readonly walkthrough?: Walkthrough;
}
