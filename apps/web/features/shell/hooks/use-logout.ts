"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { logout } from "@/api/auth.api";
import { useAuthStore } from "@/stores/auth.store";

export function useLogout() {
  const router = useRouter();
  const setToken = useAuthStore((state) => state.setToken);

  return useMutation({
    mutationFn: () => logout(),
    onSettled: () => {
      setToken(null);
      router.push("/sign-in");
      router.refresh();
    },
  });
}
