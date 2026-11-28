import type { ApiEnvelope, ApiResult } from "./types";

export const messageFromError = (error: unknown): string => {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof (error as { response?: { data?: { message?: string } } }).response
      ?.data?.message === "string"
  ) {
    return (error as { response: { data: { message: string } } }).response.data
      .message;
  }
  return "Something went wrong";
};

/** Maps backend `{ success, message }` payloads to client `ApiResult`. */
export const fromEnvelope = (data: ApiEnvelope): ApiResult => {
  if (data.success) {
    return { success: true, response: data.message ?? "OK" };
  }
  return { success: false, response: data.message ?? "Request failed" };
};
