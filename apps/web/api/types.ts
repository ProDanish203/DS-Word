export type ApiEnvelope<T = unknown> = {
  success?: boolean;
  message?: string;
  data?: T;
};

export type ApiSuccess<T = string> = {
  success: true;
  response: T;
};

export type ApiFailure = {
  success: false;
  response: string;
};

export type ApiResult<T = string> = ApiSuccess<T> | ApiFailure;
