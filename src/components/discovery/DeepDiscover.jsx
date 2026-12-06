import { useEffect, useState } from 'react';
import './DeepDiscover.css';

const MODES = [
  ['quick', 'Quick answer', 'The essentials in seconds'],
  ['simple', 'Simple', 'Easy-to-understand explanation'],
  ['deep', 'Deep discovery', 'A thorough structured profile'],
  ['expert', 'Expert', 'Technical details and sources'],
  ['kids', 'For kids', 'Friendly and engaging language'],
];
const SECTIONS = [
  ['overview','Overview'],['origin','Origin & history'],['features','Features'],
  ['howItWorks','How it works'],['uses','Uses'],['facts','Interesting facts'],
  ['safety','Safety & limitations'],['sources','Sources'],
];
function show(value) {
  if (Array.isArray(value)) return value.length ? <ul>{value.map((x,i)=><li key={i}>{typeof x==='string'?x:JSON.stringify(x)}</li>)}</ul> : null;
  if (value && typeof value === 'object') return <dl>{Object.entries(value).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{String(v)}</dd></div>)}</dl>;
  return value ? <p>{String(value)}</p> : null;
}
export default function DeepDiscover({ result, image, onReset }) {
  const [mode,setMode] = useState('deep');
  const [section,setSection] = useState('overview');
  const [language,setLanguage] = useState('en-IN');
  const [profile,setProfile] = useState(result);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState('');
  const [question,setQuestion] = useState('');
  const [answer,setAnswer] = useState('');
  const [speaking,setSpeaking] = useState(false);
  useEffect(()=>{setProfile(result);setMode('deep');setSection('overview');setAnswer('');},[result]);
  useEffect(()=>()=>{window.speechSynthesis?.cancel();},[]);
  const sections = {
    overview: profile.description || profile.overview,
    origin: profile.origin || profile.history,
    features: profile.features || profile.characteristics || profile.specifications,
    howItWorks: profile.howItWorks || profile.lifecycle,
    uses: profile.uses,
    facts: profile.facts,
    safety: profile.safety || profile.limitations,
    sources: profile.sources,
  };
  async function enrich(nextMode=mode,nextLanguage=language,ask='') {
    setLoading(true);setError('');
    try {
      const response = await fetch('/api/discover', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({object:result,mode:nextMode,language:nextLanguage,question:ask})});
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error('Deep research is not configured yet. Connect the /api/discover backend to enable detailed, multilingual answers.');
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      if (ask) setAnswer(data.answer || data.description || 'No answer was returned.');
      else setProfile(data.profile || data);
    } catch(e){setError(e.message || 'Could not load this discovery.');}
    finally {setLoading(false);}
  }
  function narrate() {
    if (!('speechSynthesis' in window)) {setError('Speech is not supported in this browser.');return;}
    if (speaking) {speechSynthesis.cancel();setSpeaking(false);return;}
    const content = answer || [profile.name, sections[section]].flat().filter(v=>typeof v==='string').join('. ');
    if (!content) {setError('No narration text is available for this section.');return;}
    const utterance = new SpeechSynthesisUtterance(content);
    utterance.lang = language; utterance.rate=1;
    utterance.onend=()=>setSpeaking(false);utterance.onerror=()=>setSpeaking(false);
    speechSynthesis.cancel();speechSynthesis.speak(utterance);setSpeaking(true);
  }
  return <section className="discover" aria-label="DeepDiscover 360 degree profile">
    <div className="discover__hero"><img src={image} alt="Scanned discovery"/><div><span className="discover__eyebrow">DeepDiscover 360°</span><h1>{profile.name || result.name}</h1><p>{profile.category || result.category || 'Discovery profile'}</p>{typeof profile.confidence==='number'&&<small>Recognition confidence: {Math.round(profile.confidence*100)}% — verify important details</small>}</div></div>
    <h2>How would you like to learn?</h2>
    <div className="discover__modes">{MODES.map(([id,label,desc])=><button type="button" key={id} aria-pressed={mode===id} onClick={()=>{setMode(id);enrich(id,language);}}><strong>{label}</strong><small>{desc}</small></button>)}</div>
    <div className="discover__tools"><label>Language <select value={language} onChange={e=>{setLanguage(e.target.value);enrich(mode,e.target.value);}}>{[['en-IN','English (India)'],['te-IN','తెలుగు'],['hi-IN','हिन्दी'],['kn-IN','ಕನ್ನಡ'],['ta-IN','தமிழ்'],['ml-IN','മലയാളം'],['es-ES','Español'],['fr-FR','Français'],['ja-JP','日本語'],['ar-SA','العربية']].map(([id,name])=><option value={id} key={id}>{name}</option>)}</select></label><button type="button" onClick={narrate}>{speaking?'■ Stop narration':'▶ Listen to explanation'}</button></div>
    <div className="discover__sections" role="group" aria-label="Profile sections">{SECTIONS.map(([id,label])=><button type="button" key={id} aria-pressed={section===id} onClick={()=>{setSection(id);setAnswer('');}}>{label}</button>)}</div>
    <article className="discover__article" aria-live="polite"><h2>{SECTIONS.find(([id])=>id===section)?.[1]}</h2>{show(sections[section]) || <p className="discover__muted">No verified information is available in this section yet. Request deeper research to load it.</p>}{section==='sources'&&<p className="discover__muted">Only cite sources actually returned by the research service. AI-generated text is not itself a source.</p>}</article>
    <button className="discover__research" type="button" disabled={loading} onClick={()=>enrich()}>{loading?'Researching…':'Research this topic in more detail'}</button>
    <form className="discover__ask" onSubmit={e=>{e.preventDefault();if(question.trim())enrich(mode,language,question.trim());}}><label htmlFor="discover-question">Ask anything about this discovery</label><div><input id="discover-question" value={question} onChange={e=>setQuestion(e.target.value)} placeholder="How does it work? Why is it important?"/><button disabled={loading||!question.trim()} type="submit">Ask Zyvo</button></div></form>
    {answer&&<div className="discover__answer" role="status"><strong>Zyvo explains</strong><p>{answer}</p></div>}
    {error&&<p className="discover__error" role="alert">{error}</p>}
    <p className="discover__muted">AI identification may be uncertain. Detailed claims should be checked against reliable sources. Voice availability depends on your browser.</p>
    <button type="button" className="discover__reset" onClick={onReset}>Scan another object</button>
  </section>;
}
