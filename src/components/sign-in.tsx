import { useState, type FormEvent } from 'react';
import { KeyRound } from 'lucide-react';
import { AuthError, login } from '@/lib/session';
import { useI18n } from '@/i18n/config';

const allowRegistration = false;

export function SignInPanel({ notify }: { notify: (message: string) => void }) {
  const { t } = useI18n();
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setError(t('auth.missingFields'));
      return;
    }
    setBusy(true);
    setError('');
    try {
      await login(trimmedUsername, password);
      notify(t('auth.signedInToast', { name: trimmedUsername }));
    } catch (caught) {
      if (caught instanceof AuthError) {
        setError(caught.code === 'network' ? t('auth.networkError') : caught.message);
      } else {
        setError(t('auth.unexpectedError'));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="signin-panel">
      <div className="state-icon"><KeyRound size={22} /></div>
      <form className="signin-form" onSubmit={handleSubmit}>
        <strong>{mode === 'signin' ? t('auth.title') : t('auth.registerTitle')}</strong>
        <span>{t('auth.explanation')}</span>
        <label>
          {t('auth.username')}
          <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" autoCapitalize="none" required />
        </label>
        <label>
          {t('auth.password')}
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} required />
        </label>
        {error && <div className="signin-error" role="alert">{error}</div>}
        <button type="submit" className="primary-button" disabled={busy}>
          {busy ? t('auth.signingIn') : mode === 'signin' ? t('auth.signIn') : t('auth.createAccount')}
        </button>
        {allowRegistration && (
          <button type="button" className="text-link" onClick={() => { setMode(mode === 'signin' ? 'register' : 'signin'); setError(''); }}>
            {mode === 'signin' ? t('auth.needAccount') : t('auth.haveAccount')}
          </button>
        )}
      </form>
    </div>
  );
}
