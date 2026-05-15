import {
  CLOUD_PROVIDER,
  OAUTH_ERROR_CODE,
  OAUTH_SEARCH_PARAM,
  OAUTH_SEARCH_VALUE,
} from "../constants";
import type { CloudProvider, OauthCloudFeedbackState } from "../types";

const PROVIDER_PARAMS = [
  {
    provider: CLOUD_PROVIDER.GOOGLE_DRIVE,
    successParam: OAUTH_SEARCH_PARAM.GOOGLE_DRIVE,
    errorParam: OAUTH_SEARCH_PARAM.GOOGLE_DRIVE_ERROR,
  },
  {
    provider: CLOUD_PROVIDER.ONE_DRIVE,
    successParam: OAUTH_SEARCH_PARAM.ONE_DRIVE,
    errorParam: OAUTH_SEARCH_PARAM.ONE_DRIVE_ERROR,
  },
] as const;

export function parseFeedbackFromSearch(
  search: string
): OauthCloudFeedbackState | null {
  const params = new URLSearchParams(search);

  for (const { provider, successParam, errorParam } of PROVIDER_PARAMS) {
    const successVal = params.get(successParam);
    if (successVal === OAUTH_SEARCH_VALUE.CONNECTED) {
      return { kind: "success", provider };
    }

    const code = params.get(errorParam) ?? successVal;
    if (code) {
      return { kind: "error", provider, code };
    }
  }

  return null;
}

export function stripOAuthParams(search: string): string {
  const params = new URLSearchParams(search);
  Object.values(OAUTH_SEARCH_PARAM).forEach((key) => params.delete(key));
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function providerLabel(provider: CloudProvider): string {
  return provider === CLOUD_PROVIDER.GOOGLE_DRIVE ? "Google Drive" : "OneDrive";
}

export function oauthErrorDescription(
  code: string,
  provider: CloudProvider
): string {
  const name = providerLabel(provider);
  switch (code) {
    case OAUTH_ERROR_CODE.CALLBACK_FAILED:
      return `No pudimos completar la conexión con ${name}. Inténtalo de nuevo en unos minutos.`;
    case OAUTH_ERROR_CODE.MISSING_PARAMS:
      return "La respuesta del proveedor llegó incompleta. Vuelve a iniciar la conexión.";
    case OAUTH_ERROR_CODE.ACCESS_DENIED:
      return "Permisos denegados. Para conectar la cuenta debes aceptar el acceso cuando el proveedor lo solicite.";
    case OAUTH_ERROR_CODE.GOOGLE_DRIVE_ERROR:
    case OAUTH_ERROR_CODE.ONE_DRIVE_ERROR:
      return `No pudimos conectar ${name}. Revisa la cuenta e inténtalo de nuevo.`;
    default:
      if (code.startsWith("invalid") || code.includes("oauth")) {
        return `Hubo un problema con la autorización de ${name}. Cierra la ventana e intenta conectar de nuevo.`;
      }
      return `No pudimos conectar ${name}. Inténtalo de nuevo.`;
  }
}

export function feedbackTitle(feedback: OauthCloudFeedbackState): string {
  return feedback.kind === "success"
    ? "Conexión de cuenta exitosa"
    : "No se pudo conectar";
}

export function feedbackDescription(feedback: OauthCloudFeedbackState): string {
  if (feedback.kind === "success") {
    return `Tu cuenta de ${providerLabel(feedback.provider)} está lista. Ya puedes importar archivos.`;
  }
  return oauthErrorDescription(feedback.code, feedback.provider);
}
