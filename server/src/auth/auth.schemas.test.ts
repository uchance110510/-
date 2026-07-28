import { describe, expect, it } from 'vitest';

import { loginBodySchema, registerBodySchema, updateMeBodySchema } from './auth.schemas.js';

describe('authentication schemas', () => {
  it('normalizes registration identities without retaining a plaintext password in outputs', () => {
    const input = registerBodySchema.parse({
      email: ' Reader@Example.com ',
      username: 'Library_Reader',
      displayName: '  Library Reader  ',
      password: 'a-safe-password',
    });

    expect(input).toEqual({
      email: 'reader@example.com',
      username: 'library_reader',
      displayName: 'Library Reader',
      password: 'a-safe-password',
    });
  });

  it('rejects weak or malformed authentication and profile data', () => {
    expect(() => registerBodySchema.parse({ email: 'not-email', username: 'no spaces', displayName: '', password: 'short' })).toThrow();
    expect(() => loginBodySchema.parse({ login: 'reader', password: 'short' })).toThrow();
    expect(() => updateMeBodySchema.parse({})).toThrow();
    expect(updateMeBodySchema.parse({ profileImageUrl: null })).toEqual({ profileImageUrl: null });
  });
});
