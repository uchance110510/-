import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

const adminEmail = 'uchance0510@gmail.com';

export interface SessionUser {
  readonly id: string;
  readonly email: string;
  readonly displayName: string;
  readonly role: 'MEMBER' | 'LIBRARIAN' | 'ADMIN';
}

export interface Session {
  readonly user: SessionUser;
  readonly accessToken: string;
}

function toSession(user: User, accessToken: string): Session {
  const email = user.email ?? '';
  const displayName = typeof user.user_metadata.displayName === 'string' ? user.user_metadata.displayName : email;
  return { user: { id: user.id, email, displayName, role: email.toLowerCase() === adminEmail ? 'ADMIN' : 'MEMBER' }, accessToken };
}

function authMessage(message: string): string {
  if (message === 'Invalid login credentials') return '이메일 또는 비밀번호가 올바르지 않습니다.';
  return message;
}

export async function login(email: string, password: string): Promise<Session> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user || !data.session) throw new Error(authMessage(error?.message ?? '로그인에 실패했습니다.'));
  return toSession(data.user, data.session.access_token);
}

export async function register(input: { readonly email: string; readonly username: string; readonly displayName: string; readonly password: string }): Promise<Session> {
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: { data: { username: input.username, displayName: input.displayName } },
  });
  if (error || !data.user) throw new Error(authMessage(error?.message ?? '회원가입에 실패했습니다.'));
  if (!data.session) throw new Error('가입 확인 이메일을 보냈습니다. 이메일 인증 후 로그인해 주세요.');
  return toSession(data.user, data.session.access_token);
}

export async function restoreSession(): Promise<Session | undefined> {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.user ? toSession(session.user, session.access_token) : undefined;
}

export async function logout(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(authMessage(error.message));
}
