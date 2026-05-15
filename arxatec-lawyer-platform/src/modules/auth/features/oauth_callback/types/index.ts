import type { UserResponse } from "@/types";

export interface OAuthCallbackResponse {
  user: UserResponse;
  token: string;
}
