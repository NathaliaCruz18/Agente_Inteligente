import { axiosInstance } from "@/interceptors";
import type { ChangePasswordSchemaType } from "../types";

export const changePassword = async (data: ChangePasswordSchemaType) => {
  await axiosInstance.post("/users/change-password", data);
};
