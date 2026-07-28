import type { RequestHandler } from 'express';

import type { AccessTokenClaims } from '../auth/token.js';
import { verifyAccessToken } from '../auth/token.js';
import { HttpError } from '../lib/http-error.js';

declare module 'express-serve-static-core' {
  interface Request {
    auth?: AccessTokenClaims;
  }
}

export const requireAuth: RequestHandler = (request, _response, next): void => {
  const authorization = request.header('authorization');
  if (!authorization?.startsWith('Bearer ')) {
    next(new HttpError(401, 'AUTHENTICATION_REQUIRED', 'Bearer 액세스 토큰이 필요합니다.'));
    return;
  }

  try {
    request.auth = verifyAccessToken(authorization.slice('Bearer '.length));
    next();
  } catch (error) {
    next(error);
  }
};

export function requireRole(...roles: AccessTokenClaims['role'][]): RequestHandler {
  return (request, _response, next): void => {
    if (!request.auth) {
      next(new HttpError(401, 'AUTHENTICATION_REQUIRED', '인증이 필요합니다.'));
      return;
    }
    if (!roles.includes(request.auth.role)) {
      next(new HttpError(403, 'INSUFFICIENT_ROLE', '이 작업을 수행할 권한이 없습니다.'));
      return;
    }
    next();
  };
}
