/**
 * The numbered marker of a place (Figma: "M2B/Map marker", #129). The map, the place card and
 * the list use the same number for a place, so a pin is never told apart by colour alone.
 * Selected (the place whose card is open): 36 px instead of 28 px and reversed, white with a
 * black border and number, so it stands out at a glance.
 */
export const MARKER_CLASS =
  'flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-primary-foreground bg-primary font-sans text-xs font-semibold text-primary-foreground shadow-sm';

export const SELECTED_MARKER_CLASS =
  'flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-background font-sans text-sm font-semibold text-primary shadow-sm';
