import { useEffect, useState } from 'react';
import { Camera, ImagePlus, Globe2, Sparkles, MessageCircle, BookOpen } from 'lucide-react';
import { LANGUAGES, translate } from '../../services/i18n.js';
import WelcomeInfo from '../WelcomeInfo/WelcomeInfo.jsx';
import Butterfly from '../Butterfly/Butterfly.jsx';

const features = [
  [Camera, 'Scan with Camera'],
  [ImagePlus, 'Upload a Photo'],
  [Globe2, 'Get Results in Any Language'],
  [Sparkles, 'Discover Useful Information'],
];

export default function IntroAnimation({ children, mascot, onMascotChange, language, onLanguageChange }) {
  const t = key => translate(language,key);
  const [infoTab, setInfoTab] = useState(null);
  // The reference project uses a timed walk -> announcement -> fetch -> drag -> place sequence.
  const phases = ['walking', 'announcing', 'fetching', 'bringing', 'ready'];
  const [introPhase, setIntroPhase] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'ready' : 'walking'
  );
  useEffect(() => {
    if (introPhase === 'ready') return;
    const durations = { walking: 1700, announcing: 2300, fetching: 1400, bringing: 2400 };
    const timer = window.setTimeout(() => {
      setIntroPhase(phases[phases.indexOf(introPhase) + 1] || 'ready');
    }, durations[introPhase]);
    return () => window.clearTimeout(timer);
  }, [introPhase]);
  const replayIntro = () => { setReaction('welcome'); setIntroPhase('walking'); };
  const [reaction, setReaction] = useState('welcome');
  const [mode, setMode] = useState('');
  const reactToUser = (event) => { setReaction(event || 'welcome'); };
  const message = reaction === 'error' ? t('error') : reaction === 'submit' ? t('submit') : reaction === 'success' ? t('success') : mode === 'signup' ? t('signupMessage') : introPhase === 'walking' ? t('walk') : introPhase === 'announcing' ? 'Hey! 👋 Wait a second... let me grab your login form!'  : introPhase === 'fetching' ? 'We are grabbing your login form!'  : introPhase === 'bringing' ? 'Here you go! Your login form is ready!'   : reaction === 'typing' ? t('typing') : t('welcome');
  return (
    <main className={"vemilo-landing intro-phase--" + introPhase} aria-label="VEMILO AI sign in">
      <div className="vemilo-aurora" aria-hidden="true" />
      <header className="vemilo-header">
        <div className="vemilo-brand"><span className="vemilo-logo">V</span><div><h1>VEMILO AI</h1><p>{t('tagline')}</p></div></div>
        <nav className="vemilo-navigation" aria-label="Explore Vemilo AI">
          {[['about',t('about')],['services',t('services')],['how',t('how')],['feedback',t('feedback')]].map(([key,label]) =>
            <button type="button" key={key} className={infoTab===key?'active':''} aria-expanded={infoTab===key} onClick={()=>setInfoTab(infoTab===key?null:key)}>{label}</button>)}
        </nav>
        <label className="vemilo-language-picker"><span>Language</span><select aria-label="Website language" value={language} onChange={e=>onLanguageChange(e.target.value)}>{LANGUAGES.map(item=><option key={item.code} value={item.code}>{item.name}</option>)}</select></label>
      </header>
      <div className="vemilo-content">
        <aside className="vemilo-mascot-zone" aria-label="Your animated Vemilo guides">
          <div className="vemilo-mascot-butterfly" aria-hidden="true"><Butterfly /></div>
          <div className="vemilo-dialogue" role="status" aria-live="polite">{message}</div>
          
          <div className={'vemilo-characters '+(mascot?'vemilo-characters--solo':'vemilo-characters--duo')+' reaction--'+reaction}>
            {(!mascot || mascot==='boy') && <div className="vemilo-character vemilo-character--boy"><img src="/mascots/boy.webp" alt="Smiling 3D-style boy mascot in a purple V hoodie" /><span className="vemilo-footlight" aria-hidden="true" /></div>}
            {(!mascot || mascot==='girl') && <div className="vemilo-character vemilo-character--girl"><img src="/mascots/girl.webp" alt="Smiling 3D-style girl mascot in a purple V hoodie" /><span className="vemilo-footlight" aria-hidden="true" /></div>}
          </div>
          <div className="vemilo-guide-switch" role="group" aria-label="Choose your guide"><span>{t('guide')}</span>
            <button type="button" className={!mascot?'active':''} onClick={()=>onMascotChange(null)}>{t('both')}</button>
            <button type="button" className={mascot==='boy'?'active':''} onClick={()=>onMascotChange('boy')}>{t('boy')}</button>
            <button type="button" className={mascot==='girl'?'active':''} onClick={()=>onMascotChange('girl')}>{t('girl')}</button>
            <button type="button" className="vemilo-replay" onClick={replayIntro} aria-label="Replay mascot welcome animation">↻ {t('replay')}</button>
          </div>
        </aside>
        <section className="vemilo-auth" aria-label="Login and sign up"><span className="vemilo-grab-point vemilo-grab-point--left" aria-hidden="true"/><span className="vemilo-grab-point vemilo-grab-point--right" aria-hidden="true"/>
          {children(introPhase === 'ready', reactToUser, setMode)}
        </section>
        <aside className="vemilo-features" aria-label="Explore Vemilo AI features">
          <div className="vemilo-scan-symbol" aria-hidden="true"><Butterfly className="vemilo-butterfly-symbol" /></div>
          {features.map(([Icon,label],index)=><div className="vemilo-feature" key={label}><Icon size={25} strokeWidth={2.1} aria-hidden="true"/><span>{t(['scan','upload','languages','discover'][index])}</span></div>)}
          <p>{t('explore')}</p>
        </aside>
      </div>
      <footer className="vemilo-footer">FOUNDED BY <strong>SIVARAMI REDDY BIJJAM</strong> <span>·</span> © {new Date().getFullYear()} VEMILO AI</footer>
      {infoTab && <div className="vemilo-info-overlay"><WelcomeInfo language={language} tab={infoTab} onClose={()=>setInfoTab(null)} /></div>}
    </main>
  );
}
