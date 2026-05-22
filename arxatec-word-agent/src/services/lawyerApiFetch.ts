const LOG_PREFIX = "[arxatec-word-agent]";

export type LawyerApiFetchInit = RequestInit & {
  accessToken: string;
};

function describeFetchFailure(url: string, cause: unknown): string {
  const origin =
    typeof globalThis !== "undefined" && "location" in globalThis
      ? (globalThis as typeof globalThis & { location?: { origin?: string } }).location?.origin
      : undefined;
  const apiOrigin = (() => {
    try {
      return new URL(url).origin;
    } catch {
      return url;
    }
  })();

  const mixedContent =
    origin?.startsWith("https:") && apiOrigin.startsWith("http:");
  const parts = [
    `No se pudo conectar con lawyer-service (${url}).`,
    mixedContent
      ? "Causa probable: contenido mixto (task pane HTTPS → API HTTP). Use ARXATEC_LAWYER_API_BASE_URL=https://localhost:3000 con el proxy de webpack, o exponga el API por HTTPS."
      : "Causa probable: CORS, API apagado, URL incorrecta o certificado no confiable.",
    "Verifique que arxatec-lawyer-service esté en ejecución y que FRONTEND_URL / WORD_ADDIN_URL incluyan el origen del add-in.",
  ];
  if (cause instanceof Error && cause.message && cause.message !== "Failed to fetch") {
    parts.push(`Detalle: ${cause.message}`);
  }
  return parts.join(" ");
}

/**
 * fetch con JWT y logs de depuración (mismo contrato que axiosInstance en lawyer-platform).
 */
export async function lawyerApiFetch(url: string, init: LawyerApiFetchInit): Promise<Response> {
  const { accessToken, headers, ...rest } = init;
  const method = rest.method ?? "GET";
  console.debug(`${LOG_PREFIX} → ${method} ${url}`);

  try {
    const response = await fetch(url, {
      ...rest,
      headers: {
        ...(headers ?? {}),
        Authorization: `Bearer ${accessToken}`,
      },
    });
    console.debug(`${LOG_PREFIX} ← ${method} ${url} status=${response.status}`);
    return response;
  } catch (error) {
    const message = describeFetchFailure(url, error);
    console.error(`${LOG_PREFIX} fetch failed`, { url, method, error, message });
    throw new Error(message);
  }
}

export async function parseLawyerApiJson<T>(response: Response): Promise<T> {
  const text = await response.text();
  if (!text) {
    throw new Error(`Respuesta vacía (HTTP ${response.status}).`);
  }
  let json: { data?: T; description?: string; message?: string };
  try {
    json = JSON.parse(text) as { data?: T; description?: string; message?: string };
  } catch {
    throw new Error(`Respuesta no JSON (HTTP ${response.status}): ${text.slice(0, 200)}`);
  }
  if (!response.ok) {
    const detail = json.description ?? json.message ?? text;
    throw new Error(`HTTP ${response.status}: ${detail}`);
  }
  if (json.data === undefined) {
    throw new Error("La respuesta del API no incluye el campo `data`.");
  }
  return json.data;
}
