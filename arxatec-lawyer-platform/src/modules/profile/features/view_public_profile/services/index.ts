import { axiosInstance } from "@/interceptors";
import type { Response } from "@/types";
import type { GetPublicUserResponse } from "../types";

export const getPublicUser = async (
  id: string
): Promise<GetPublicUserResponse> => {
  const { data } = await axiosInstance.get<Response<GetPublicUserResponse>>(
    `/users/public/${id}`
  );
  if (!data.data) {
    throw new Error("No se pudo obtener el perfil");
  }
  return data.data;
};
