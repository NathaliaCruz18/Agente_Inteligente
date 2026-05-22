/**
 * Normaliza el origen del lawyer-service (sin barra final).
 * En desarrollo con proxy webpack: `https://localhost:3000`.
 * En producción: URL HTTPS del API (mismo host o dominio dedicado).
 */
export function resolveLawyerServiceOrigin(apiBaseUrl: string): string {
  return apiBaseUrl.replace(/\/+$/, "");
}

/** Prefijo REST alineado con `VITE_API_URL` de lawyer-platform (`/api/v1`). */
export function resolveLawyerApiV1Base(apiBaseUrl: string): string {
  const origin = resolveLawyerServiceOrigin(apiBaseUrl);
  if (origin.endsWith("/api/v1")) {
    return origin;
  }
  return `${origin}/api/v1`;
}

export function buildWorkspaceApiPath(
  apiBaseUrl: string,
  workspaceId: string,
  relativePath: string,
): string {
  const base = resolveLawyerApiV1Base(apiBaseUrl);
  const path = relativePath.startsWith("/") ? relativePath : `/${relativePath}`;
  return `${base}/${workspaceId}${path}`;
}
