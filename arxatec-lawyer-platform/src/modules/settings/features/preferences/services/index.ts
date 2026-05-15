import { axiosInstance } from "@/interceptors";
import type { Response } from "@/types";
import type { GetPreferencesResponse } from "../types";
import type { UpdatePreferencesRequest } from "../types";

export const getPreferences = async (): Promise<GetPreferencesResponse> => {
  const { data } = await axiosInstance.get<Response<GetPreferencesResponse>>(
    "/users/preferences"
  );
  if (!data.data) throw new Error("No se pudieron obtener las preferencias");
  return data.data;
};

export const updatePreferences = async (body: UpdatePreferencesRequest) => {
  await axiosInstance.patch<Response<GetPreferencesResponse>>(
    "/users/preferences",
    body
  );
};
