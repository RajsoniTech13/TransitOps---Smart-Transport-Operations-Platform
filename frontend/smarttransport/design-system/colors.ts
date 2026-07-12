// ==============================================
// TransitOps — Design System: Colors
// ==============================================
// Semantic color tokens. Components reference these tokens,
// never raw Tailwind color classes.
// Actual CSS variables are defined in globals.css;
// these tokens document the system and provide TS types.

/**
 * Status → color mappings for badges, dots, and backgrounds.
 * Uses Tailwind class fragments to keep DX clean.
 */
export const STATUS_COLORS = {
  // Vehicle statuses
  Available:  { bg: 'bg-emerald-500/10', text: 'text-emerald-600', dot: 'bg-emerald-500', border: 'border-emerald-500/20' },
  'On Trip':  { bg: 'bg-sky-500/10',     text: 'text-sky-600',     dot: 'bg-sky-500',     border: 'border-sky-500/20' },
  'In Shop':  { bg: 'bg-amber-500/10',   text: 'text-amber-600',   dot: 'bg-amber-500',   border: 'border-amber-500/20' },
  Retired:    { bg: 'bg-zinc-500/10',     text: 'text-zinc-500',    dot: 'bg-zinc-400',    border: 'border-zinc-500/20' },

  // Driver statuses
  'Off Duty':  { bg: 'bg-zinc-500/10',   text: 'text-zinc-500',    dot: 'bg-zinc-400',    border: 'border-zinc-500/20' },
  Suspended:   { bg: 'bg-rose-500/10',   text: 'text-rose-600',    dot: 'bg-rose-500',    border: 'border-rose-500/20' },

  // Trip statuses
  Draft:       { bg: 'bg-zinc-500/10',   text: 'text-zinc-500',    dot: 'bg-zinc-400',    border: 'border-zinc-500/20' },
  Dispatched:  { bg: 'bg-sky-500/10',    text: 'text-sky-600',     dot: 'bg-sky-500',     border: 'border-sky-500/20' },
  Completed:   { bg: 'bg-emerald-500/10', text: 'text-emerald-600', dot: 'bg-emerald-500', border: 'border-emerald-500/20' },
  Cancelled:   { bg: 'bg-rose-500/10',   text: 'text-rose-600',    dot: 'bg-rose-500',    border: 'border-rose-500/20' },

  // Maintenance statuses
  Open:        { bg: 'bg-amber-500/10',  text: 'text-amber-600',   dot: 'bg-amber-500',   border: 'border-amber-500/20' },
  // 'Completed' is already defined above

  // Expense types
  Fuel:        { bg: 'bg-sky-500/10',    text: 'text-sky-600',     dot: 'bg-sky-500',     border: 'border-sky-500/20' },
  Toll:        { bg: 'bg-violet-500/10', text: 'text-violet-600',  dot: 'bg-violet-500',  border: 'border-violet-500/20' },
  Maintenance: { bg: 'bg-amber-500/10',  text: 'text-amber-600',   dot: 'bg-amber-500',   border: 'border-amber-500/20' },
  Other:       { bg: 'bg-zinc-500/10',   text: 'text-zinc-500',    dot: 'bg-zinc-400',    border: 'border-zinc-500/20' },
} as const;

export type StatusColorKey = keyof typeof STATUS_COLORS;

/**
 * Safety score color bands.
 */
export const SAFETY_SCORE_COLORS = {
  excellent: { text: 'text-emerald-600', bg: 'bg-emerald-500', fill: 'fill-emerald-500' },
  good:      { text: 'text-sky-600',     bg: 'bg-sky-500',     fill: 'fill-sky-500' },
  fair:      { text: 'text-amber-600',   bg: 'bg-amber-500',   fill: 'fill-amber-500' },
  poor:      { text: 'text-rose-600',    bg: 'bg-rose-500',    fill: 'fill-rose-500' },
} as const;

/**
 * Chart color palette — harmonious, distinct colors for Recharts.
 */
export const CHART_COLORS = [
  'hsl(160, 60%, 45%)',  // emerald
  'hsl(200, 80%, 55%)',  // sky
  'hsl(35, 90%, 55%)',   // amber
  'hsl(350, 70%, 55%)',  // rose
  'hsl(260, 60%, 60%)',  // violet
  'hsl(180, 50%, 45%)',  // teal
  'hsl(20, 80%, 55%)',   // orange
  'hsl(280, 50%, 55%)',  // purple
] as const;
