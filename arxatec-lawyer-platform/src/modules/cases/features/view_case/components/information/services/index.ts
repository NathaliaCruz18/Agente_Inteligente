import { axiosInstance } from "@/interceptors";

export const getArchivedCases = async (id: string) => {
  await axiosInstance.patch(`/cases/manage/archive/${id}`);
};
