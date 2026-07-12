// ==============================================
// TransitOps — Design System: Typography
// ==============================================
// Typography scale tokens for consistent text styling.

export const TYPOGRAPHY = {
  display: 'text-2xl font-semibold tracking-tight',
  heading: 'text-lg font-semibold tracking-tight',
  subheading: 'text-sm font-medium',
  body: 'text-sm font-normal',
  caption: 'text-xs font-normal text-muted-foreground',
  mono: 'text-xs font-mono',
  label: 'text-sm font-medium leading-none',
} as const;

export type TypographyVariant = keyof typeof TYPOGRAPHY;
