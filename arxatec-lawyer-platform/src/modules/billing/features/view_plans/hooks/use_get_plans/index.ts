import { useQuery } from "@tanstack/react-query";
import { getPlansService } from "../../services";

export function useGetPlans() {
  return useQuery({
    queryKey: ["plans"],
    queryFn: getPlansService,
  });
}
