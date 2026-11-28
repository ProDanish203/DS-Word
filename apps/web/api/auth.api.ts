import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from "@/schema/auth.schema";
import type { AuthSessionData } from "./models/auth.types";
import type { ApiDataResultWithToken, ApiResult } from "./types";
import api from "./client";
import { callApiMessage, callApiWithToken } from "./utils";

export const login = async (
  input: LoginInput,
): Promise<ApiDataResultWithToken<AuthSessionData>> => {
  return callApiWithToken(() =>
    api.post("/auth/login", { email: input.email, password: input.password }),
  );
};

export const register = async (
  input: RegisterInput,
): Promise<ApiDataResultWithToken<AuthSessionData>> => {
  return callApiWithToken(() =>
    api.post("/auth/register", {
      email: input.email,
      password: input.password,
      name: input.name,
    }),
  );
};

export const logout = async (): Promise<ApiResult> => {
  return callApiMessage(() => api.post("/auth/logout"));
};

export const forgotPassword = async (
  _input: ForgotPasswordInput,
): Promise<ApiResult> => {
  return { success: false, response: "Not implemented" };
};

export const resetPassword = async (
  _input: ResetPasswordInput,
): Promise<ApiResult> => {
  return { success: false, response: "Not implemented" };
};

/** Browser redirect — handled by API OAuth route, not XHR. */
export const googleSignInUrl = (): string => {
  const base = (
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1"
  ).replace(/\/$/, "");
  return `${base}/auth/google`;
};
