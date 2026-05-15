export const FILE_PREVIEW_SHEET_VIEW_MODE = {
  ORIGINAL: "original",
  TRANSCRIPTION: "transcription",
  TEMPLATE: "template",
  EDIT: "edit",
} as const;

export type FilePreviewSheetViewMode =
  (typeof FILE_PREVIEW_SHEET_VIEW_MODE)[keyof typeof FILE_PREVIEW_SHEET_VIEW_MODE];
