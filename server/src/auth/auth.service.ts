import bcrypt from 'bcrypt';
import type { User } from '@prisma/client';

import { env } from '../config/env.js';
import { HttpError } from '../lib/http-error.js';
import { prisma } from '../lib/prisma.js';
import type { LoginInput, RegisterInput, UpdateMeInput } from './auth.schemas.js';
import { createAccessToken, createRefreshToken, hashRefreshToken, verifyRefreshToken } from './token.js';

type PublicUser = Pick<User, 'id' | 'email' | 'username' | 'displayName' | 'profileImageUrl' | 'role' | 'createdAt' | 'updatedAt'>;
const publicUserSelect = {
  id: true,
  email: true,
  username: true,
  displayName: true,
  profileImageUrl: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;
const bootstrapAdminEmail = 'uchance0510@gmail.com';

export class AuthService {
  async register(input: RegisterInput, context: RequestContext): Promise<AuthResult> {
    const passwordHash = await bcrypt.hash(input.password, env.BCRYPT_ROUNDS);
    const { password, ...account } = input;
    void password;
    try {
      const user = await prisma.user.create({
        data: { ...account, passwordHash, role: input.email === bootstrapAdminEmail ? 'ADMIN' : 'MEMBER' },
        select: publicUserSelect,
      });
      return this.createSession(user, context);
    } catch (error) {
      if (isUniqueViolation(error)) throw new HttpError(409, 'ACCOUNT_EXISTS', '이미 사용 중인 이메일 주소 또는 사용자 이름입니다.');
      throw error;
    }
  }

  async login(input: LoginInput, context: RequestContext): Promise<AuthResult> {
    const login = input.login.toLowerCase();
    const user = await prisma.user.findFirst({ where: { OR: [{ email: login }, { username: login }] } });
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new HttpError(401, 'INVALID_CREDENTIALS', '로그인 정보 또는 비밀번호가 올바르지 않습니다.');
    }
    const sessionUser = user.email === bootstrapAdminEmail
      ? await prisma.user.update({ where: { id: user.id }, data: { role: 'ADMIN' }, select: publicUserSelect })
      : toPublicUser(user);
    return this.createSession(sessionUser, context);
  }

  async refresh(token: string, context: RequestContext): Promise<AuthResult> {
    const claims = verifyRefreshToken(token);
    const stored = await prisma.refreshToken.findUnique({ where: { id: claims.jti }, include: { user: { select: publicUserSelect } } });
    if (!stored || stored.userId !== claims.sub || stored.tokenHash !== hashRefreshToken(token) || stored.expiresAt <= new Date() || stored.revokedAt) {
      if (stored?.userId === claims.sub) await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
      throw new HttpError(401, 'INVALID_REFRESH_TOKEN', '유효한 리프레시 토큰이 필요합니다.');
    }
    await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
    return this.createSession(stored.user, context, stored.id);
  }

  async logout(token: string | undefined): Promise<void> {
    if (!token) return;
    try {
      const claims = verifyRefreshToken(token);
      await prisma.refreshToken.updateMany({ where: { id: claims.jti, userId: claims.sub, revokedAt: null }, data: { revokedAt: new Date() } });
    } catch (error) {
      if (!(error instanceof HttpError)) throw error;
    }
  }

  async getMe(userId: string): Promise<PublicUser> {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: publicUserSelect });
    if (!user) throw new HttpError(401, 'ACCOUNT_NOT_FOUND', '인증된 계정을 더 이상 찾을 수 없습니다.');
    return user;
  }

  async updateMe(userId: string, input: UpdateMeInput): Promise<PublicUser> {
    const data = {
      ...(input.displayName === undefined ? {} : { displayName: input.displayName }),
      ...(input.profileImageUrl === undefined ? {} : { profileImageUrl: input.profileImageUrl }),
    };
    return prisma.user.update({ where: { id: userId }, data, select: publicUserSelect });
  }

  private async createSession(user: PublicUser, context: RequestContext, replacedTokenId?: string): Promise<AuthResult> {
    const refresh = createRefreshToken(user.id);
    await prisma.$transaction([
      prisma.refreshToken.create({ data: { id: refresh.tokenId, tokenHash: hashRefreshToken(refresh.token), userId: user.id, expiresAt: refresh.expiresAt, ...context } }),
      ...(replacedTokenId ? [prisma.refreshToken.update({ where: { id: replacedTokenId }, data: { replacedById: refresh.tokenId } })] : []),
    ]);
    return { user, accessToken: createAccessToken(user.id, user.role), refreshToken: refresh.token, refreshExpiresAt: refresh.expiresAt };
  }
}

export interface RequestContext { userAgent?: string; ipAddress?: string }
export interface AuthResult { user: PublicUser; accessToken: string; refreshToken: string; refreshExpiresAt: Date }

function toPublicUser(user: User): PublicUser {
  const { id, email, username, displayName, profileImageUrl, role, createdAt, updatedAt } = user;
  return { id, email, username, displayName, profileImageUrl, role, createdAt, updatedAt };
}

function isUniqueViolation(error: unknown): error is { code: string } {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002';
}
