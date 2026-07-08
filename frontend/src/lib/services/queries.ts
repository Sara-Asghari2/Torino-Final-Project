import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/axios";
import type { UserProfile } from "@/types";

export function useGetUserData(enabled = true) {
  return useQuery({
    queryKey: ["user-data"],
    queryFn: async () => {
      const { data } = await apiClient.get<UserProfile>("/user/profile");
      return data;
    },
    enabled,
    retry: false,
  });
}
