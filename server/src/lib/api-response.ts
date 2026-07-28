import type { Response } from 'express';

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiFailure {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export function sendSuccess<T>(response: Response, data: T, statusCode = 200): Response<ApiSuccess<T>> {
  return response.status(statusCode).json({ success: true, data });
}

export function sendError(
  response: Response,
  statusCode: number,
  code: string,
  message: string,
  details?: unknown,
): Response<ApiFailure> {
  const error = details === undefined ? { code, message } : { code, message, details };
  return response.status(statusCode).json({ success: false, error });
}
