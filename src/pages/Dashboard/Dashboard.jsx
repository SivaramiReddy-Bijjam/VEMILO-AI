import { useEffect, useState } from 'react';
import { Camera, Image as ImageIcon } from 'lucide-react';
import Navbar from '../../components/Navbar/Navbar.jsx';
import ToyBoy from '../../components/ToyBoy/ToyBoy.jsx';
import Scanner from '../../components/Scanner/Scanner.jsx';
import PhotoUpload from '../../components/PhotoUpload/PhotoUpload.jsx';
import LoadingAnimation from '../../components/LoadingAnimation/LoadingAnimation.jsx';
import Assistant from '../../components/assistant/Assistant.jsx';
import { recognize } from '../../services/recognition.js';
import DeepDiscover from '../../components/discovery/DeepDiscover.jsx';

function initialTheme() {
  try { const t = localStorage.getItem('vemilo-theme'); if (t) return t; } catch { /* storage unavailable */ }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function mascotFor(view, scan) {
  if (scan.status === 'scanning') return { pose: 'think', text: 'Hmm... let me take a closer look! 🔍' };
  if (scan.status === 'done') return { pose: 'celebrate', text: 'Yay! I found it! 🎉' };
  if (scan.status === 'error') {
    return scan.error?.kind === 'setup'
      ? { pose: 'think', text: 'Almost there! I need the recognition backend first.' }
      : { pose: 'idle', text: 'Oops! Let’s try another picture.' };
  }
  if (view === 'camera') return { pose: 'point', text: 'Point at one object and tap the button.' };
  return { pose: 'wave', text: 'Hi! Pick a way to scan.' };
}

export default function Dashboard({ session, onSignOut, mascot = 'boy', onMascotChange }) {
  const [view, setView] = useState('home'); // home | camera | upload
  const [scan, setScan] = useState({ status: 'idle' });
  const [theme, setTheme] = useState(initialTheme);
  const [assistantOn, setAssistantOn] = useState(true);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('vemilo-theme', theme); } catch { /* ignore */ }
  }, [theme]);

  useEffect(() => () => { if (scan.url) URL.revokeObjectURL(scan.url); }, [scan.url]);

  async function runScan(blob) {
    const url = URL.createObjectURL(blob);
    setScan({ status: 'scanning', url });
    try {
      setScan({ status: 'done', url, result: await recognize(blob) });
    } catch (error) {
      setScan({ status: 'error', url, error });
    }
  }

  const reset = () => { setScan({ status: 'idle' }); setView('home'); };
  const mascotMessage = mascotFor(view, scan);

  let body;
  if (scan.status === 'scanning') {
    body = <LoadingAnimation image={scan.url} />;
  } else if (scan.status === 'done') {
    body = <DeepDiscover result={scan.result} image={scan.url} onReset={reset} />;
  } else if (scan.status === 'error') {
    const setup = scan.error?.kind === 'setup';
    body = (
      <section className="panel" aria-label="Scan problem">
        <p className={`notice ${setup ? 'notice--setup' : 'notice--error'}`} role="alert">
          {setup
            ? 'Object recognition is temporarily unavailable. Please try again later.'
            : scan.error?.message || 'Something went wrong.'}
        </p>
        <button type="button" className="btn-primary btn-primary--auto" onClick={() => setScan({ status: 'idle' })}>
          Try another photo
        </button>
      </section>
    );
  } else if (view === 'camera') {
    body = <Scanner onScan={runScan} onBack={() => setView('home')} />;
  } else if (view === 'upload') {
    body = <PhotoUpload onScan={runScan} onBack={() => setView('home')} />;
  } else {
    body = (
      <>
        <p className="hello">Welcome to Vemilo AI ✨</p>
        <h1 className="hero__title">What would you like to discover today?</h1>
        <p className="hero__sub">Scan an object or upload a photo to discover its name in your language.</p>
        <div className="actions">
          <button type="button" className="action action--sky" onClick={() => setView('camera')}>
            <Camera size={34} aria-hidden="true" /><strong>Scan with Camera 📷</strong><span>Point at an object</span>
          </button>
          <button type="button" className="action action--lav" onClick={() => setView('upload')}>
            <ImageIcon size={34} aria-hidden="true" /><strong>Upload Photo 🖼️</strong><span>JPG, PNG, or WebP</span>
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="app">
      <Navbar theme={theme} onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              assistantOn={assistantOn} onToggleAssistant={() => setAssistantOn((a) => !a)}
              email={session?.user?.email} onSignOut={onSignOut} />
      <main className="main">{body}</main>
      <Assistant mascot={mascot} onMascotChange={onMascotChange} />
      {false && assistantOn && (
        <aside className="assistant" aria-label="Assistant">
          <div className="assistant__bubble" role="status" key={mascotMessage.text}>{mascotMessage.text}</div>
          <ToyBoy pose={mascotMessage.pose} size={88} variant={mascot} />
        </aside>
      )}
    </div>
  );
}
