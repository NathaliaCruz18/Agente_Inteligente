import { axiosInstance } from "@/interceptors";
import type { Response } from "@/types";
import type { GetAllResponse } from "../types";

export const getAllProfile = async (): Promise<GetAllResponse> => {
  const { data } = await axiosInstance.get<Response<GetAllResponse>>(
    "/users/all"
  );
  if (!data.data) throw new Error("Failed to get all profiles");

  return data.data;
};

export const updateProfile = async (formData: FormData) => {
  await axiosInstance.patch("/users", formData);
};
