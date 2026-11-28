"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { login } from "@/api/auth.api";
import type { LoginInput } from "@/schema/auth.schema";
import { useAuthStore } from "@/stores/auth.store";

export function useLogin() {
  const router = useRouter();
  const setToken = useAuthStore((state) => state.setToken);

  return useMutation({
    mutationFn: (input: LoginInput) => login(input),
    onSuccess: (result) => {
      if (!result.success) return;
      if (result.token) {
        setToken(result.token);
      }
      router.push("/");
      router.refresh();
    },
  });
}
