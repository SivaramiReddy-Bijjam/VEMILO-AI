import { useState } from 'react';
import { X, Camera, BookOpen, Languages, MessageCircle, Sparkles, ShieldCheck } from 'lucide-react';
import { sendFeedback } from '../../services/feedback.js';
const services = [
  [Camera,'Vemilo Scan','Take a photo or upload an image to explore what you see.'],
  [BookOpen,'Vemilo Discover','Go beyond a quick answer with detailed, category-specific explanations.'],
  [Languages,'Vemilo Voice','Hear supported explanations with optional spoken narration.'],
  [MessageCircle,'Vemilo Ask','Ask follow-up questions when an AI service is connected.'],
];
export default function WelcomeInfo({ tab, onClose }) {
  const [name,setName]=useState(''); const [email,setEmail]=useState(''); const [rating,setRating]=useState(5);
  const [category,setCategory]=useState('Suggestion'); const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false); const [status,setStatus]=useState(''); const [error,setError]=useState('');
  async function submit(e) {e.preventDefault();setError('');setStatus(''); if(message.trim().length<10){setError('Please write at least 10 characters.');return;}
    setBusy(true);try{await sendFeedback({name,email,rating,category,message});setStatus('Thank you! Your feedback has been submitted.');setMessage('');}catch(err){setError(err.message);}finally{setBusy(false);}}
  return <div className="welcome-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
    <section className="welcome-panel" role="dialog" aria-modal="true" aria-label={tab==='feedback'?'Send feedback':'About Vemilo AI'}>
      <button className="welcome-close" type="button" onClick={onClose} aria-label="Close"><X size={20}/></button>
      {tab==='about' && <><span className="welcome-kicker">MEET VEMILO AI</span><h2>Curiosity starts with a picture.</h2><p>Vemilo AI is a visual discovery experience designed to help you explore everyday objects, nature, technology, and more through images and useful explanations.</p><p>Choose a friendly boy or girl guide, explore at your own pace, and learn in a way that works for you.</p><div className="welcome-owner"><ShieldCheck size={20}/><div><strong>FOUNDER & OWNER</strong><span>SIVARAMI REDDY BIJJAM</span></div></div><p className="welcome-small">Some AI-powered features require connected services and may not be available in every deployment.</p></>}
      {tab==='services' && <><span className="welcome-kicker">EXPLORE MORE</span><h2>Everything you can discover</h2><div className="welcome-services">{services.map(([Icon,title,desc])=><article key={title}><Icon size={23}/><div><h3>{title}</h3><p>{desc}</p></div></article>)}</div></>}
      {tab==='how' && <><span className="welcome-kicker">THREE SIMPLE STEPS</span><h2>How Vemilo works</h2><ol className="welcome-steps"><li><strong>1. Choose a photo</strong><p>Use your camera or upload an image.</p></li><li><strong>2. Select what interests you</strong><p>Choose the object or subject you want to explore.</p></li><li><strong>3. Learn and ask more</strong><p>Read an explanation, select a detail level, or ask follow-up questions when supported.</p></li></ol><p className="welcome-small"><Sparkles size={16}/> AI results can be inaccurate. Verify important information with trusted sources.</p></>}
      {tab==='feedback' && <><span className="welcome-kicker">HELP US IMPROVE</span><h2>Share your feedback</h2><p>Tell us what you enjoy or what we should improve. Your ideas can help shape future updates.</p><form className="feedback-form" onSubmit={submit}><div className="feedback-two"><label>Your name (optional)<input maxLength={100} value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" /></label><label>Email (optional)<input type="email" maxLength={200} value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" /></label></div><div className="feedback-two"><label>Feedback type<select value={category} onChange={e=>setCategory(e.target.value)}><option>Suggestion</option><option>Bug report</option><option>Feature request</option><option>Compliment</option></select></label><label>Experience rating<select value={rating} onChange={e=>setRating(Number(e.target.value))}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} / 5</option>)}</select></label></div><label>Your feedback *<textarea required minLength={10} maxLength={2000} rows={4} value={message} onChange={e=>setMessage(e.target.value)} placeholder="What could we make better?" /></label><p className="welcome-small">Please do not include passwords or sensitive personal information.</p>{error&&<p role="alert" className="feedback-error">{error}</p>}{status&&<p role="status" className="feedback-success">{status}</p>}<button type="submit" disabled={busy} className="feedback-submit">{busy?'Sending…':'Send feedback'}</button></form></>}
      <footer className="welcome-panel-footer">© 2026 VEMILO AI · FOUNDED BY SIVARAMI REDDY BIJJAM</footer>
    </section>
  </div>;
}
