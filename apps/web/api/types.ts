export type ApiEnvelope<T = unknown> = {
  success: boolean;
  message?: string;
  data?: T;
  token?: string;
};

export type ApiSuccess<T = string> = {
  success: true;
  response: T;
};

export type ApiFailure = {
  success: false;
  response: string;
};

/** Message-only client result (legacy auth helpers). */
export type ApiResult<T = string> = ApiSuccess<T> | ApiFailure;

/** Typed API payload for integration / React Query hooks. */
export type ApiDataResult<T> =
  | { success: true; message: string; data: T }
  | { success: false; error: string };

export type ApiDataResultWithToken<T> =
  | { success: true; message: string; data: T; token?: string }
  | { success: false; error: string };
