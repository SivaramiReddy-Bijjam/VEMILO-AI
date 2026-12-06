import { translate } from '../../services/i18n.js';
import { useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { isAuthConfigured, resetPassword, signIn, signUp, signInWithGoogle, isAuthorizedAdmin, signOut } from '../../services/auth.js';


const COPY = {
  login:  { title: 'Welcome back', sub: 'Log in to start scanning.', cta: 'Log in' },
  signup: { title: 'Create your account', sub: 'It only takes a few seconds.', cta: 'Create account' },
  forgot: { title: 'Reset your password', sub: 'We will email you a reset link.', cta: 'Send reset link' },
};

export default function LoginForm({ language = 'en', disabled = false, onSuccess, onReaction = () => {}, onModeChange = () => {} }) {
  const t = key => translate(language,key);
  const [mode, setMode] = useState('login');
  const [portal, setPortal] = useState('user');
  const [credentials, setCredentials] = useState({ user: { email: '', password: '' }, admin: { email: '', password: '' } });
  const { email, password } = credentials[portal];
  const setCredential = (field, value) => setCredentials(prev => ({ ...prev, [portal]: { ...prev[portal], [field]: value } }));
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [offerSignup, setOfferSignup] = useState(false);

  const c = COPY[mode];
  const switchMode = (m) => { setMode(m); onModeChange(m); setError(''); setInfo(''); setOfferSignup(false); onReaction(m === 'signup' ? 'typing' : ''); };

  async function submit(e) {
    e.preventDefault();
    setError(''); setInfo(''); setOfferSignup(false); onReaction('submit');
    if (mode === 'signup' && !name.trim()) return setError('Please enter your name.');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email address.');
    if (mode === 'signup' && password !== confirmPassword) return setError('Passwords do not match.');
    // Local demo registration is enabled; no Supabase setup needed.
    if (portal === 'admin' && mode !== 'login') return setError('Admin accounts cannot be created here.');
    if (mode !== 'forgot' && password.length < 6) return setError('Your password needs at least 6 characters.');

    setBusy(true);
    try {
      if (mode === 'login') {
        const activeSession = await signIn(email.trim().toLowerCase(), password);
        if (portal === 'admin') {
          let allowed = false;
          try { allowed = await isAuthorizedAdmin(); }
          catch { await signOut(); throw new Error('ADMIN_CHECK_UNAVAILABLE'); }
          if (!allowed) { await signOut(); throw new Error('ADMIN_NOT_ALLOWED'); }
        }
        onReaction('success'); onSuccess(activeSession);
      } else if (mode === 'signup') {
        const data = await signUp(email.trim().toLowerCase(), password, name.trim());
        if (data.session) {
          // Registration succeeds, but the visitor must explicitly log in.
          await signOut();
          switchMode('login');
          setInfo('Account created successfully! Please log in with your email and password.');
          onReaction('success');
        } else { switchMode('login'); setInfo('Account created. Please check your email to confirm it, then log in.'); }
      } else {
        await resetPassword(email);
        setInfo('Reset link sent. Check your inbox.');
      }
    } catch (err) {
      onReaction('error');
      const invalidLogin = mode === 'login' && /invalid login credentials|invalid credentials|INVALID_DEMO_LOGIN/i.test(err.message || '');
      setOfferSignup(invalidLogin && portal === 'user');
      setError(err.message === 'ACCOUNT_EXISTS' ? 'This email is already registered. Please log in.' : err.message === 'DEMO_RESET_UNAVAILABLE' ? 'Password reset is not available in local demo mode.' : err.message === 'ADMIN_NOT_ALLOWED' ? 'This account does not have administrator access.' : err.message === 'ADMIN_CHECK_UNAVAILABLE' ? 'Admin verification is temporarily unavailable. Please contact the site owner.' : invalidLogin
        ? 'Incorrect email or password. If you have not signed up, please create an account first.'
        : err.message === 'AUTH_NOT_CONFIGURED'
          ? 'Login is not configured yet. Please connect Supabase using the setup instructions.'
          : 'Unable to sign in right now. Please try again later.');
    } finally {
     
      setBusy(false);
    }
  }

  async function googleLogin() {
    setError('Google sign-in requires a real authentication provider. Please use email signup for this local demo.'); return;
    setError(''); setBusy(true);
    try { await signInWithGoogle(); }
    catch { setError('Google sign-in is unavailable. Please try again.'); setBusy(false); }
  }

  return (
    <form className="login" onSubmit={submit} noValidate aria-labelledby="login-title">
      <fieldset disabled={busy || disabled} className="login__fields">
        <div className="portal-switch" role="group" aria-label="Sign in as">
          <button type="button" className={portal === 'user' ? 'portal-switch__active' : ''} onClick={() => {setPortal('user'); switchMode('login');}}><UserRound size={17}/>{t('userLogin')}</button>
          <button type="button" className={portal === 'admin' ? 'portal-switch__active' : ''} onClick={() => {setPortal('admin'); switchMode('login');}}><ShieldCheck size={17}/>{t('adminLogin')}</button>
        </div>

        <h2 id="login-title" className="login__title">{portal === 'admin' ? t('adminAccess') : t(mode==='signup'?'createAccount':mode==='forgot'?'resetPassword':'welcomeBack')}</h2>
        <p className="login__sub">{portal === 'admin' ? t('adminSub') : mode==='forgot' ? t('resetSub') : t('signInSub')}</p>
        {mode === 'signup' && <label className="field"><span>{t('name')}</span><div className="field__box"><UserRound size={18}/><input value={name} onChange={e=>{setName(e.target.value);onReaction('typing')}} placeholder={t('yourName')} autoComplete="name" required /></div></label>}



        <label className="field">
          <span>{t('email')}</span>
          <div className="field__box">
            <Mail size={18} aria-hidden="true" />
            <input type="email" autoComplete={portal === 'admin' ? 'off' : 'username'} name={portal === 'admin' ? 'vemilo-admin-email' : 'vemilo-user-email'} inputMode="email" value={email}
                   onChange={(e) => {setCredential('email', e.target.value);onReaction('typing')}} placeholder={t('yourEmail')} required />
          </div>
        </label>

        {mode !== 'forgot' && (
          <label className="field">
            <span>{t('password')}</span>
            <div className="field__box">
              <Lock size={18} aria-hidden="true" />
              <input type={show ? 'text' : 'password'} autoComplete={portal === 'admin' ? 'off' : mode === 'login' ? 'current-password' : 'new-password'} name={portal === 'admin' ? 'vemilo-admin-password' : 'vemilo-user-password'}
                     value={password} onChange={(e) => {setCredential('password', e.target.value);onReaction('')}} placeholder={t('yourPassword')} required />
              <button type="button" className="icon-btn" onClick={() => setShow((s) => !s)}
                      aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>
        )}

        {mode === 'signup' && <label className="field"><span>{t('confirm')}</span><div className="field__box"><Lock size={18}/><input type="password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder={t('confirmPlaceholder')} autoComplete="new-password" required /></div></label>}
        {mode === 'login' && portal === 'user' && <div className="vemilo-remember-row"><span>{t('secure')}</span><button type="button" className="link-btn" onClick={()=>switchMode('forgot')}>{t('forgot')}</button></div>}
        {error && <p className="notice notice--error" role="alert"><AlertCircle size={16} aria-hidden="true" /><span>{error}</span></p>}
        {offerSignup && <div className="vemilo-signup-backdrop"><div className="vemilo-signup-prompt" role="dialog" aria-modal="true" aria-label="Sign up to VEMILO AI"><button type="button" className="vemilo-prompt-close" aria-label="Close" onClick={()=>setOfferSignup(false)}>×</button><h3>New to VEMILO AI?</h3><p>If you haven't registered yet, create your free account. If you already have an account, check your password or reset it.</p><button type="button" className="btn-secondary" onClick={() => switchMode('signup')}>Create account</button><button type="button" className="link-btn" onClick={()=>{setOfferSignup(false);switchMode('forgot')}}>Reset password</button></div></div>}
        {info && <p className="notice notice--ok" role="status"><CheckCircle2 size={16} aria-hidden="true" /><span>{info}</span></p>}



        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? <><Loader2 size={18} className="spin" aria-hidden="true" /> {t('wait')}</> : (portal === 'admin' ? t('adminButton') + ' →' : t(mode==='signup'?'create':mode==='forgot'?'resetLink':'login') + ' →')}
        </button>

        {portal === 'user' && mode === 'login' && <div className="vemilo-google-auth">
          <div className="vemilo-auth-divider"><span>or</span></div>
          <button type="button" className="vemilo-google-button" onClick={googleLogin} disabled={busy}>
            <svg viewBox="0 0 48 48" width="23" height="23" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.24 5.48-4.75 7.18l7.73 6C44.43 38.03 46.98 31.88 46.98 24.55z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.2A23.9 23.9 0 0 0 0 24c0 3.87.93 7.51 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.92-2.13 15.89-5.8l-7.73-6C30.01 37.65 27.25 38.5 24 38.5c-6.26 0-11.57-4.22-13.47-9.91l-7.97 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
            <span>Sign in with Google</span>
          </button>
        </div>}
        {portal === 'user' && <div className="login__links">
          {mode === 'login' ? (
            <>
              <span>{t('noAccount')}</span><button type="button" className="link-btn" onClick={() => switchMode('signup')}>{t('signup')}</button>
            </>
          ) : (
            <button type="button" className="link-btn" onClick={() => switchMode('login')}>{t('back')}</button>
          )}
        </div>}
      </fieldset>
    </form>
  );
}
