import { CLOUD_PROVIDER } from "../constants";

export type CloudProvider =
  (typeof CLOUD_PROVIDER)[keyof typeof CLOUD_PROVIDER];

export type OauthCloudFeedbackState =
  | { kind: "success"; provider: CloudProvider }
  | { kind: "error"; provider: CloudProvider; code: string };
