import type { CookieOptions, Request, Response } from 'express';
import { Router } from 'express';

import { AuthService } from '../auth/auth.service.js';
import { loginBodySchema, registerBodySchema } from '../auth/auth.schemas.js';
import { sendSuccess } from '../lib/api-response.js';
import { HttpError } from '../lib/http-error.js';
import { validate } from '../middleware/validate.js';

export const authRouter = Router();
const authService = new AuthService();
const refreshCookieName = 'refresh_token';

authRouter.post('/register', validate(registerBodySchema), async (request, response) => {
  const result = await authService.register(registerBodySchema.parse(request.body), requestContext(request));
  setRefreshCookie(response, result.refreshToken, result.refreshExpiresAt);
  sendSuccess(response, { user: result.user, accessToken: result.accessToken }, 201);
});

authRouter.post('/login', validate(loginBodySchema), async (request, response) => {
  const result = await authService.login(loginBodySchema.parse(request.body), requestContext(request));
  setRefreshCookie(response, result.refreshToken, result.refreshExpiresAt);
  sendSuccess(response, { user: result.user, accessToken: result.accessToken });
});

authRouter.post('/refresh', async (request, response) => {
  const token = request.cookies?.[refreshCookieName];
  if (typeof token !== 'string') {
    response.clearCookie(refreshCookieName, refreshCookieOptions);
    throw new HttpError(401, 'INVALID_REFRESH_TOKEN', '유효한 리프레시 토큰이 필요합니다.');
  }
  const result = await authService.refresh(token, requestContext(request));
  setRefreshCookie(response, result.refreshToken, result.refreshExpiresAt);
  sendSuccess(response, { user: result.user, accessToken: result.accessToken });
});

authRouter.post('/logout', async (request, response) => {
  await authService.logout(request.cookies?.[refreshCookieName]);
  response.clearCookie(refreshCookieName, refreshCookieOptions);
  sendSuccess(response, { loggedOut: true });
});

const refreshCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/v1/auth',
};

function setRefreshCookie(response: Response, token: string, expiresAt: Date): void {
  response.cookie(refreshCookieName, token, { ...refreshCookieOptions, expires: expiresAt });
}

function requestContext(request: Request): { userAgent?: string; ipAddress?: string } {
  const userAgent = request.get('user-agent')?.slice(0, 512);
  return { ...(userAgent === undefined ? {} : { userAgent }), ...(request.ip === undefined ? {} : { ipAddress: request.ip }) };
}
