import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from "@/schema/auth.schema";
import type { ApiResult } from "./types";
import api from "./client";
import { fromEnvelope, messageFromError } from "./utils";

export const login = async ({
  email,
  password,
}: LoginInput): Promise<ApiResult> => {
  try {
    const { data } = await api.post("/auth/login", { email, password });
    return fromEnvelope(data);
  } catch (error) {
    return { success: false, response: messageFromError(error) };
  }
};

export const register = async (_input: RegisterInput): Promise<ApiResult> => {
  return { success: false, response: "Not implemented" };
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
