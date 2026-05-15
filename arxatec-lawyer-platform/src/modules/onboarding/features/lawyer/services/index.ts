import { axiosInstance } from "@/interceptors";

export const updateLawyerOnboarding = async (request: FormData) => {
  await axiosInstance.put(`/users/onboarding`, request);
};
