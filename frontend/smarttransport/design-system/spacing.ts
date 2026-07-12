// ==============================================
// TransitOps — Design System: Spacing
// ==============================================
// Spacing tokens following the 8px grid system.
// These document the conventions; actual values use Tailwind's scale.

export const SPACING = {
  /** 8px — tight spacing between related elements */
  xs: 'gap-2',
  /** 12px — default element spacing */
  sm: 'gap-3',
  /** 16px — card internal spacing */
  md: 'gap-4',
  /** 24px — section spacing, card padding */
  lg: 'gap-6',
  /** 32px — page-level section separation */
  xl: 'gap-8',
} as const;

export const PAGE_PADDING = {
  desktop: 'p-6',
  mobile: 'p-4',
} as const;

export const CARD_PADDING = 'p-6' as const;

export const TABLE_CELL_PADDING = 'px-4 py-3' as const;

export const FORM_FIELD_GAP = 'gap-6' as const;
