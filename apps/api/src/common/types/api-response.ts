/** JSON error body from `HttpExceptionFilter` (matches web `message` handling). */
export type ApiErrorBody = {
  statusCode: number;
  message: string;
  success: false;
};

/** Preferred success JSON for controllers (align with web `ApiEnvelope`). */
export type ApiSuccessBody<T = unknown> = {
  success: true;
  message: string;
  data?: T;
};
