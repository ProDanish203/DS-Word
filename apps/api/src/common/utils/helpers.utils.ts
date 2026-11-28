import { HttpException, HttpStatus } from "@nestjs/common";
import * as crypto from "crypto";

export const throwError = (
  message: string,
  statusCode = HttpStatus.INTERNAL_SERVER_ERROR,
): never => {
  throw new HttpException(message, statusCode);
};

export function assertDefined<T>(
  value: T,
  message: string,
  statusCode = HttpStatus.BAD_REQUEST,
): asserts value is NonNullable<T> {
  if (value === null || value === undefined) {
    throwError(message, statusCode);
  }
}

export const getRandomFileName = (bytes = 32) =>
  crypto.randomBytes(bytes).toString("hex");
