import { axiosInstance } from "@/interceptors";
import type { Response, VerifyLicenseResponse } from "@/types";

export const verifyLicense = async () => {
  const { data } = await axiosInstance.get<Response<VerifyLicenseResponse>>(
    "/users/verify-license"
  );
  if (!data.data) {
    throw new Error("No se pudo verificar la licencia");
  }
  return data.data;
};
