import type {
  ApiDataResult,
  ApiDataResultWithToken,
  ApiEnvelope,
  ApiResult,
} from "./types";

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

export const parseEnvelope = <T>(body: ApiEnvelope<T>): ApiDataResult<T> => {
  if (body.success !== true) {
    return { success: false, error: body.message ?? "Request failed" };
  }
  if (body.data === undefined) {
    return { success: false, error: body.message ?? "Missing response data" };
  }
  return { success: true, message: body.message ?? "OK", data: body.data };
};

export async function callApi<T>(
  request: () => Promise<{ data: ApiEnvelope<T> }>,
): Promise<ApiDataResult<T>> {
  try {
    const { data } = await request();
    return parseEnvelope(data);
  } catch (error) {
    return { success: false, error: messageFromError(error) };
  }
}

export async function callApiWithToken<T>(
  request: () => Promise<{ data: ApiEnvelope<T> }>,
): Promise<ApiDataResultWithToken<T>> {
  try {
    const { data } = await request();
    const base = parseEnvelope(data);
    if (!base.success) return base;
    return { ...base, token: data.token };
  } catch (error) {
    return { success: false, error: messageFromError(error) };
  }
}

export async function callApiMessage(
  request: () => Promise<{ data: ApiEnvelope<Record<string, never>> }>,
): Promise<ApiResult> {
  try {
    const { data } = await request();
    return fromEnvelope(data);
  } catch (error) {
    return { success: false, response: messageFromError(error) };
  }
}
