import { createHash, randomUUID } from 'node:crypto';

import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';
import { HttpError } from '../lib/http-error.js';

export interface AccessTokenClaims {
  sub: string;
  role: 'MEMBER' | 'LIBRARIAN' | 'ADMIN';
  type: 'access';
}

interface RefreshTokenClaims {
  sub: string;
  jti: string;
  type: 'refresh';
}

export function createAccessToken(userId: string, role: AccessTokenClaims['role']): string {
  return jwt.sign({ role, type: 'access' }, env.JWT_ACCESS_SECRET, {
    subject: userId,
    expiresIn: env.ACCESS_TOKEN_TTL_SECONDS,
  });
}

export function createRefreshToken(userId: string): { token: string; tokenId: string; expiresAt: Date } {
  const tokenId = randomUUID();
  const token = jwt.sign({ type: 'refresh' }, env.JWT_REFRESH_SECRET, {
    subject: userId,
    jwtid: tokenId,
    expiresIn: env.REFRESH_TOKEN_TTL_SECONDS,
  });
  return { token, tokenId, expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_TTL_SECONDS * 1000) };
}

export function verifyAccessToken(token: string): AccessTokenClaims {
  try {
    const claims = jwt.verify(token, env.JWT_ACCESS_SECRET);
    if (!isAccessTokenClaims(claims)) throw new Error('Invalid access token claims.');
    return claims;
  } catch {
    throw new HttpError(401, 'INVALID_ACCESS_TOKEN', '유효한 액세스 토큰이 필요합니다.');
  }
}

export function verifyRefreshToken(token: string): RefreshTokenClaims {
  try {
    const claims = jwt.verify(token, env.JWT_REFRESH_SECRET);
    if (!isRefreshTokenClaims(claims)) throw new Error('Invalid refresh token claims.');
    return claims;
  } catch {
    throw new HttpError(401, 'INVALID_REFRESH_TOKEN', '유효한 리프레시 토큰이 필요합니다.');
  }
}

export function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function isAccessTokenClaims(value: string | jwt.JwtPayload): value is jwt.JwtPayload & AccessTokenClaims {
  return typeof value !== 'string' && value.type === 'access' && typeof value.sub === 'string' && isRole(value.role);
}

function isRefreshTokenClaims(value: string | jwt.JwtPayload): value is jwt.JwtPayload & RefreshTokenClaims {
  return typeof value !== 'string' && value.type === 'refresh' && typeof value.sub === 'string' && typeof value.jti === 'string';
}

function isRole(value: unknown): value is AccessTokenClaims['role'] {
  return value === 'MEMBER' || value === 'LIBRARIAN' || value === 'ADMIN';
}
