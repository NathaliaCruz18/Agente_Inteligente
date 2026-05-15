import { axiosInstance } from "@/interceptors";

export const markDemoSeen = async (): Promise<void> => {
  await axiosInstance.patch("/users/demo-seen");
};
