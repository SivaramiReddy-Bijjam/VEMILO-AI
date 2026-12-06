import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Volume2, VolumeX, X } from 'lucide-react';
import ToyBoy from '../ToyBoy/ToyBoy.jsx';
import { askAssistant } from '../../services/assistant.js';
import './Assistant.css';
const LANGUAGES = [['en','English'],['te','తెలుగు'],['hi','हिन्दी'],['kn','ಕನ್ನಡ'],['ta','தமிழ்'],['ml','മലയാളം'],['es','Español'],['fr','Français'],['de','Deutsch'],['ja','日本語'],['ar','العربية'],['zh','中文']];
export default function Assistant({ mascot = 'boy', onMascotChange }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{role:'assistant',content:'Hi! I’m Zyvo, your discovery buddy. Ask me about the website or how to scan an object!'}]);
  const [draft, setDraft] = useState('');
  const [language, setLanguage] = useState('en');
  const [busy, setBusy] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const endRef = useRef(null);
  useEffect(() => { if (open) endRef.current?.scrollIntoView({behavior:'smooth'}); }, [messages, open]);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  function stopSpeech() { window.speechSynthesis?.cancel(); setSpeaking(false); }
  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    const voice = window.speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(language.toLowerCase()));
    if (voice) utterance.voice = voice;
    utterance.rate = .95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }
  async function submit(e) {
    e.preventDefault(); const text = draft.trim(); if (!text || busy) return;
    const history = messages;
    setMessages(prev => [...prev,{role:'user',content:text}]); setDraft(''); setBusy(true);
    try { const answer = await askAssistant(text, history, language); setMessages(prev => [...prev,{role:'assistant',content:answer}]); }
    catch (err) { setMessages(prev => [...prev,{role:'assistant',content:err.message || 'Sorry, something went wrong.'}]); }
    finally { setBusy(false); }
  }
  return <div className="zyvo-widget">
    {open && <section className="zyvo-panel" aria-label="Zyvo AI assistant">
      <header className="zyvo-header"><div className="zyvo-header-title"><Bot size={22}/><div><strong>Ask Zyvo</strong><small>Website help • AI when connected</small></div></div><button className="zyvo-icon" onClick={() => {stopSpeech();setOpen(false)}} aria-label="Close assistant"><X size={20}/></button></header>
      <div className="zyvo-settings"><label>Character <select value={mascot} onChange={e => onMascotChange(e.target.value)}><option value="boy">Boy</option><option value="girl">Girl</option></select></label><label>Voice language <select value={language} onChange={e => {stopSpeech();setLanguage(e.target.value)}}>{LANGUAGES.map(([code,name])=><option value={code} key={code}>{name}</option>)}</select></label></div>
      <div className="zyvo-messages" aria-live="polite">{messages.map((m,i)=><div key={i} className={`zyvo-message zyvo-message--${m.role}`}><span>{m.content}</span>{m.role==='assistant' && <button className="zyvo-speak" aria-label="Read answer aloud" title="Read aloud" onClick={() => speak(m.content)}><Volume2 size={16}/></button>}</div>)}{busy && <p className="zyvo-typing">Zyvo is thinking…</p>}<div ref={endRef}/></div>
      {speaking && <button className="zyvo-stop" onClick={stopSpeech}><VolumeX size={15}/> Stop speaking</button>}
      <form className="zyvo-form" onSubmit={submit}><input aria-label="Ask Zyvo a question" placeholder="Ask me anything…" value={draft} onChange={e=>setDraft(e.target.value)} maxLength={2000}/><button disabled={busy || !draft.trim()} aria-label="Send message"><Send size={19}/></button></form>
      <p className="zyvo-disclaimer">AI can make mistakes. Voice availability depends on your device.</p>
    </section>}
    <button className="zyvo-launcher" onClick={()=>setOpen(o=>!o)} aria-expanded={open} aria-label={open?'Close Zyvo assistant':'Chat with Zyvo assistant'}><span className="zyvo-avatar"><ToyBoy size={66} pose={open?'wave':'idle'} variant={mascot}/></span><span>{open?'Close chat':'Ask Zyvo ✨'}</span></button>
  </div>;
}
