import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

import { env } from '../config/env.js';
import { sendError } from '../lib/api-response.js';
import { HttpError } from '../lib/http-error.js';

export function notFoundHandler(request: Request, response: Response): void {
  sendError(response, 404, 'NOT_FOUND', `요청한 경로를 찾을 수 없습니다: ${request.method} ${request.originalUrl}`);
}

export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  next: NextFunction,
): void {
  // Express identifies error middleware by its four-argument signature.
  void next;

  if (error instanceof HttpError) {
    sendError(response, error.statusCode, error.code, error.message, error.details);
    return;
  }

  if (error instanceof ZodError) {
    sendError(response, 400, 'VALIDATION_ERROR', '요청 값이 올바르지 않습니다.', error.flatten());
    return;
  }

  if (isDatabaseUnavailable(error)) {
    sendError(response, 503, 'DATABASE_UNAVAILABLE', '데이터베이스를 일시적으로 사용할 수 없습니다.');
    return;
  }

  if (env.NODE_ENV !== 'production') {
    const message = '오류 세부 정보는 서버 로그에서 확인할 수 있습니다.';
    sendError(response, 500, 'INTERNAL_SERVER_ERROR', '예기치 않은 오류가 발생했습니다.', { message });
    return;
  }

  sendError(response, 500, 'INTERNAL_SERVER_ERROR', '예기치 않은 오류가 발생했습니다.');
}

function isDatabaseUnavailable(error: unknown): boolean {
  if (typeof error !== 'object' || error === null || !('code' in error)) return false;
  const code = error.code;
  return (
    code === 'P1000' ||
    code === 'P1001' ||
    code === 'P1002' ||
    code === 'P1003' ||
    code === 'P1017' ||
    code === 'P2021'
  );
}
