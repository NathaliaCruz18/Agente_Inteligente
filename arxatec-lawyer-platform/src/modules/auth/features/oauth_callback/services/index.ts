import { axiosInstance } from "@/interceptors";
import type { Response } from "@/types";
import type { OAuthCallbackResponse } from "../types";

export const getOAuthCallback = async ({
  provider,
}: {
  provider: string;
}): Promise<OAuthCallbackResponse> => {
  const { data } = await axiosInstance.get<Response<OAuthCallbackResponse>>(
    `/auth/login/${provider}/me`,
    {
      withCredentials: true,
    }
  );
  if (!data.data) {
    throw new Error("No se pudo obtener el perfil");
  }
  return data.data;
};
