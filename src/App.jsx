import { useEffect, useState } from 'react';
import { LANGUAGES } from './services/i18n.js';
import IntroAnimation from './components/IntroAnimation/IntroAnimation.jsx';
import LoginForm from './components/LoginForm/LoginForm.jsx';
import Dashboard from './pages/Dashboard/Dashboard.jsx';
import { getSession, onAuthChange, signOut } from './services/auth.js';

export default function App() {
  const [mascot, setMascot] = useState(() => { try { return ['boy', 'girl'].includes(localStorage.getItem('vemilo-mascot')) ? localStorage.getItem('vemilo-mascot') : null; } catch { return null; } });
  const changeMascot = (v) => { setMascot(v); try { if(v) localStorage.setItem('vemilo-mascot', v); else localStorage.removeItem('vemilo-mascot'); } catch {} };
  const [language, setLanguage] = useState(() => { try { const saved = localStorage.getItem('vemilo-language'); return LANGUAGES.some(x=>x.code===saved) ? saved : 'en'; } catch { return 'en'; } });
  const changeLanguage = (v) => { setLanguage(v); try { localStorage.setItem('vemilo-language',v); } catch {} };
  useEffect(() => { document.documentElement.lang=language; }, [language]);
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let alive = true;
    // Never block the entire site indefinitely on a slow auth/session request.
    const timeout = window.setTimeout(() => {
      if (alive) setChecking(false);
    }, 2500);
    getSession()
      .then((s) => { if (alive) setSession(s); })
      .catch((error) => { console.warn('Session check unavailable:', error); })
      .finally(() => { if (alive) { window.clearTimeout(timeout); setChecking(false); } });
    const unsubscribe = onAuthChange((s) => {
      if (alive) { setSession(s); setChecking(false); window.clearTimeout(timeout); }
    });
    return () => { alive = false; window.clearTimeout(timeout); unsubscribe(); };
  }, []);

  if (checking) return <div className="vemilo-boot-screen" aria-busy="true" role="status"><div className="vemilo-boot-brand"><span className="vemilo-boot-logo">V</span><div><strong>VEMILO AI</strong><span>Scan Anything. Discover Everything.</span></div></div><div className="vemilo-boot-progress" aria-hidden="true" /></div>;
  if (session) return <Dashboard session={session} onSignOut={signOut} mascot={mascot || 'boy'} onMascotChange={changeMascot} />;

  return (
    <IntroAnimation mascot={mascot} onMascotChange={changeMascot} language={language} onLanguageChange={changeLanguage}>
      {(ready, onReaction, onModeChange) => <LoginForm language={language} disabled={!ready} onReaction={onReaction} onModeChange={onModeChange} onSuccess={setSession} />}
    </IntroAnimation>
  );
}
