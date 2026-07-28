import { describe, expect, it } from 'vitest';

import { createAccessToken, createRefreshToken, hashRefreshToken, verifyAccessToken, verifyRefreshToken } from './token.js';

describe('token utilities', () => {
  it('issues and verifies typed access and refresh tokens', () => {
    const accessToken = createAccessToken('user_1', 'ADMIN');
    const refresh = createRefreshToken('user_1');

    expect(verifyAccessToken(accessToken)).toMatchObject({ sub: 'user_1', role: 'ADMIN', type: 'access' });
    expect(verifyRefreshToken(refresh.token)).toMatchObject({ sub: 'user_1', jti: refresh.tokenId, type: 'refresh' });
    expect(hashRefreshToken(refresh.token)).toHaveLength(64);
    expect(hashRefreshToken(refresh.token)).not.toEqual(refresh.token);
  });

  it('does not accept a refresh token as an access token', () => {
    expect(() => verifyAccessToken(createRefreshToken('user_1').token)).toThrow('유효한 액세스 토큰');
  });
});
