import { useState } from 'react';
import { FiArrowRight, FiBookOpen, FiLock, FiUser } from 'react-icons/fi';

interface LoginScreenProps {
  readonly onLogin: (email: string, password: string) => Promise<void>;
  readonly onRegister: (input: { readonly email: string; readonly username: string; readonly displayName: string; readonly password: string }) => Promise<void>;
}

export function LoginScreen({ onLogin, onRegister }: LoginScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [login, setLogin] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  return <main className="login-page">
    <section className="login-panel">
      <div className="login-brand"><FiBookOpen /> LIBRAMIND</div>
      <p className="eyebrow">LIBRARY EXPLORER</p>
      <h1>책과 지식의<br /><em>연결을 탐색하세요.</em></h1>
      <p>{mode === 'login' ? '나만의 즐겨찾기와 연결 도서를 보려면 로그인해 주세요.' : '새 계정을 만들고 도서 탐색을 시작하세요.'}</p>
      <div className="auth-tabs"><button className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError(undefined); }} type="button">로그인</button><button className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setError(undefined); }} type="button">회원가입</button></div>
      <form onSubmit={(event) => { event.preventDefault(); setIsSubmitting(true); setError(undefined); const action = mode === 'login' ? onLogin(login, password) : onRegister({ email, username, displayName, password }); void action.catch((reason: unknown) => setError(reason instanceof Error ? reason.message : '요청을 처리할 수 없습니다.')).finally(() => setIsSubmitting(false)); }}>
          {mode === 'login' ? <label><FiUser /><input autoComplete="email" onChange={(event) => setLogin(event.target.value)} placeholder="이메일" required type="email" value={login} /></label> : <>
          <label><FiUser /><input autoComplete="name" onChange={(event) => setDisplayName(event.target.value)} placeholder="이름" required value={displayName} /></label>
          <label><FiUser /><input autoComplete="email" onChange={(event) => setEmail(event.target.value)} placeholder="이메일" required type="email" value={email} /></label>
          <label><FiUser /><input autoComplete="username" minLength={3} onChange={(event) => setUsername(event.target.value)} pattern="[a-zA-Z0-9_-]+" placeholder="사용자 이름 (영문, 숫자, _ 또는 -)" required value={username} /></label>
        </>}
        <label><FiLock /><input autoComplete="current-password" minLength={12} onChange={(event) => setPassword(event.target.value)} placeholder="비밀번호" required type="password" value={password} /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="login-submit" disabled={isSubmitting} type="submit">{isSubmitting ? '처리 중...' : <>{mode === 'login' ? '로그인' : '회원가입'} <FiArrowRight /></>}</button>
      </form>
      <small>비밀번호는 12자 이상이어야 합니다. 계정과 세션은 Supabase Auth에서 안전하게 관리됩니다.</small>
    </section>
    <div className="login-art" aria-hidden="true"><span>검색</span><span>카테고리</span><span>연관 도서</span><svg viewBox="0 0 600 400"><path d="M85 290 C180 60 300 355 490 105" /><path d="M180 90 C300 35 350 300 535 265" /><circle cx="85" cy="290" r="9" /><circle cx="180" cy="90" r="9" /><circle cx="300" cy="220" r="9" /><circle cx="490" cy="105" r="9" /><circle cx="535" cy="265" r="9" /></svg></div>
  </main>;
}
