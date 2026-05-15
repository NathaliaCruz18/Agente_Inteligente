export const SIDEBAR_WIDTH = 380;
export const TITLE_COLUMN_WIDTH = 280;

export const MONTH_WIDTH_BY_ZOOM = {
  year: 120,
  months: 420,
} as const;

export type ZoomLevel = keyof typeof MONTH_WIDTH_BY_ZOOM;
