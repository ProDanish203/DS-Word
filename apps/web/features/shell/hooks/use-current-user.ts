"use client";

import { useQuery } from "@tanstack/react-query";
import { getMyProfile } from "@/api/users.api";

export function useCurrentUser() {
  return useQuery({
    queryKey: ["users", "me"],
    queryFn: async () => {
      const result = await getMyProfile();
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data.user;
    },
  });
}
