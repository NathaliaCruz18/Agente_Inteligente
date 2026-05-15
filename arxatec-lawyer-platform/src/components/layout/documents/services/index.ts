import { API_URL } from "@/config";
import { LOCAL_STORAGE_KEYS } from "@/constants";
import { axiosInstance } from "@/interceptors";
import type { Response } from "@/types/services";
import { toast } from "sonner";
import type {
  GetGoogleDriveAccountResponse,
  GetMicrosoftDriveAccountResponse,
} from "../types";

type GoogleDriveConnectData = { url: string };
type MicrosoftDriveConnectData = { url: string };

export async function connectGoogleDrive(
  workspaceId: string
): Promise<string | undefined> {
  const token = window.localStorage.getItem(LOCAL_STORAGE_KEYS.TOKEN_AUTH);
  if (!token) {
    toast.error("No hay sesión", {
      description:
        "Por favor, inicie sesión para conectar su cuenta de Google Drive.",
    });
    return;
  }

  const base = API_URL.replace(/\/$/, "");
  const res = await fetch(
    `${base}/${workspaceId}/google/drive/connect?as_json=1`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  const body = (await res.json()) as Response<GoogleDriveConnectData>;

  if (!res.ok || body.status !== 200 || !body.data?.url) {
    toast.error(body.description || "No se pudo conectar Google Drive", {
      description: "Por favor, intente nuevamente.",
    });
    return;
  }

  return body.data.url;
}

export async function connectMicrosoftDrive(
  workspaceId: string
): Promise<string | undefined> {
  const token = window.localStorage.getItem(LOCAL_STORAGE_KEYS.TOKEN_AUTH);
  if (!token) {
    toast.error("No hay sesión", {
      description:
        "Por favor, inicie sesión para conectar su cuenta de Microsoft Drive.",
    });
    return;
  }

  const base = API_URL.replace(/\/$/, "");
  const res = await fetch(
    `${base}/${workspaceId}/microsoft/drive/connect?as_json=1`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  const body = (await res.json()) as Response<MicrosoftDriveConnectData>;

  if (!res.ok || body.status !== 200 || !body.data?.url) {
    toast.error(body.description || "No se pudo conectar Microsoft Drive", {
      description: "Por favor, intente nuevamente.",
    });
    return;
  }

  return body.data.url;
}

export async function getAccountGoogleDrive(
  workspaceId: string
): Promise<GetGoogleDriveAccountResponse[]> {
  const { data } = await axiosInstance.get<
    Response<GetGoogleDriveAccountResponse[]>
  >(`/${workspaceId}/google/drive/accounts`);

  if (!data.data)
    throw new Error("No se pudo obtener la cuenta de Google Drive");

  return data.data;
}

export async function getAccountMicrosoftDrive(
  workspaceId: string
): Promise<GetMicrosoftDriveAccountResponse[]> {
  const { data } = await axiosInstance.get<
    Response<GetMicrosoftDriveAccountResponse[]>
  >(`/${workspaceId}/microsoft/drive/accounts`);

  if (!data.data)
    throw new Error("No se pudo obtener la cuenta de Microsoft Drive");

  return data.data;
}
