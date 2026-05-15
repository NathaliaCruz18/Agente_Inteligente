export const OAUTH_CLOUD_FEEDBACK_STORAGE_KEY =
  "arxatec_documents_oauth_feedback_v1";

export const CONFETTI_HEX_WHEN_UI_LIGHT = "#262626";
export const CONFETTI_HEX_WHEN_UI_DARK = "#fafafa";

export const CLOUD_PROVIDER = {
  GOOGLE_DRIVE: "google_drive",
  ONE_DRIVE: "one_drive",
} as const;

export const OAUTH_SEARCH_PARAM = {
  GOOGLE_DRIVE: "google_drive",
  GOOGLE_DRIVE_ERROR: "google_drive_error",
  ONE_DRIVE: "one_drive",
  ONE_DRIVE_ERROR: "one_drive_error",
} as const;

export const OAUTH_SEARCH_VALUE = {
  CONNECTED: "connected",
} as const;

export const OAUTH_ERROR_CODE = {
  CALLBACK_FAILED: "callback_failed",
  MISSING_PARAMS: "missing_params",
  ACCESS_DENIED: "access_denied",
  GOOGLE_DRIVE_ERROR: "google_drive_error",
  ONE_DRIVE_ERROR: "one_drive_error",
} as const;
