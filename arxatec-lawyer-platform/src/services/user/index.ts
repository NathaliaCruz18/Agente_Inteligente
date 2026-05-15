import { axiosInstance } from "@/interceptors";
import type { Response, Theme, UserResponse } from "@/types";

export const getProfile = async () => {
  const { data } = await axiosInstance.get<Response<UserResponse>>("/users");
  if (!data.data) {
    throw new Error("No se pudo obtener el perfil");
  }
  return data.data;
};

export const getTheme = async (): Promise<{ theme: Theme }> => {
  const { data } = await axiosInstance.get<Response<{ theme: Theme }>>(
    "/users/preferences/theme"
  );
  if (!data.data) {
    throw new Error("No se pudo obtener el tema");
  }
  return data.data;
};
