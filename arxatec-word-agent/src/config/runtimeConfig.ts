/**
 * Valores inyectados por Webpack `EnvironmentPlugin` en build.
 * En desarrollo, definir variables de entorno antes de `npm run dev-server`.
 */
export type ArxatecWordRuntimeConfig = {
  apiBaseUrl: string;
  workspaceId: string;
  conversationId: string;
  accessToken: string;
  userId: string;
};

export function readWordRuntimeConfig(): ArxatecWordRuntimeConfig {
  return {
    apiBaseUrl: (process.env.ARXATEC_LAWYER_API_BASE_URL ?? "").replace(/\/+$/, ""),
    workspaceId: process.env.ARXATEC_WORKSPACE_ID ?? "",
    conversationId: process.env.ARXATEC_CONVERSATION_ID ?? "",
    accessToken: process.env.ARXATEC_ACCESS_TOKEN ?? "",
    userId: process.env.ARXATEC_USER_ID ?? "",
  };
}
