import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';

// Minimal local backend; keep the API key ONLY in the server environment.
if (existsSync('.env')) {
  for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const match = line.match(/^([A-Z][A-Z0-9_]*)=(.*)$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].trim().replace(/^['"]|['"]$/g, '');
  }
}
const PORT = Number(process.env.API_PORT || 8787);
const MODEL = process.env.OPENAI_VISION_MODEL || 'gpt-4.1-mini';
const allowed = new Set(['image/jpeg','image/png','image/webp']);
const respond = (res, status, data) => { res.writeHead(status, {'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store'}); res.end(JSON.stringify(data)); };
async function readBody(req, limit=11*1024*1024) {
  const chunks=[]; let size=0;
  for await (const chunk of req) { size+=chunk.length; if(size>limit) throw new Error('Image is too large (maximum 8 MB).'); chunks.push(chunk); }
  return Buffer.concat(chunks);
}
function extractImage(req, buffer) {
  const ct=req.headers['content-type'] || '';
  const match=ct.match(/boundary=(?:"([^"]+)"|([^;]+))/);
  if (!ct.startsWith('multipart/form-data') || !match) throw new Error('Expected an uploaded image.');
  const boundary=Buffer.from('--'+(match[1]||match[2]));
  const start=buffer.indexOf(boundary); if(start<0) throw new Error('Image upload is missing.');
  const headerEnd=buffer.indexOf(Buffer.from('\r\n\r\n'),start); if(headerEnd<0) throw new Error('Invalid image upload.');
  const header=buffer.subarray(start,headerEnd).toString('utf8');
  if(!/name="image"/.test(header)) throw new Error('Image upload is missing.');
  const mime=header.match(/Content-Type:\s*([^\r\n]+)/i)?.[1]?.trim();
  if(!allowed.has(mime)) throw new Error('Please upload a JPG, PNG or WebP image.');
  const end=buffer.indexOf(Buffer.from('\r\n'+boundary.toString()),headerEnd+4);
  if(end<0) throw new Error('Invalid image upload.');
  const bytes=buffer.subarray(headerEnd+4,end);
  if(!bytes.length || bytes.length>8*1024*1024) throw new Error('Image must be smaller than 8 MB.');
  const valid=mime==='image/png' ? bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) : mime==='image/jpeg' ? bytes[0]===255&&bytes[1]===216 : bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP';
  if(!valid) throw new Error('The uploaded file is not a valid image.');
  return {mime,bytes};
}
async function askAI(messages, maxTokens=950) {
  const response=await fetch('https://api.openai.com/v1/chat/completions', {method:'POST',headers:{'Authorization':`Bearer ${process.env.OPENAI_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({model:MODEL,messages,max_tokens:maxTokens,response_format:{type:'json_object'}})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(response.status===401?'AI API key is invalid.':data.error?.message||'AI service unavailable.');
  const content=data.choices?.[0]?.message?.content;
  if(!content) throw new Error('No image analysis was returned.');
  return JSON.parse(content);
}
createServer(async(req,res)=>{
  if(req.method==='GET'&&req.url==='/api/health') return respond(res,200,{ok:true,configured:!!process.env.OPENAI_API_KEY});
  if(req.method==='OPTIONS') return respond(res,204,{});
  if(req.method!=='POST'||!['/api/recognize','/api/discover'].includes(req.url)) return respond(res,404,{error:'Not found'});
  if(!process.env.OPENAI_API_KEY) return respond(res,503,{error:'AI image analysis is not configured. Add OPENAI_API_KEY to the server .env file and restart the API server.'});
  try {
    const buffer=await readBody(req);
    if(req.url==='/api/recognize') {
      const {mime,bytes}=extractImage(req,buffer);
      const profile=await askAI([{role:'system',content:'You are VEMILO AI, an accurate visual identification assistant. Analyze ONLY what is visible. Identify the main subject, explain its appearance and context, uses/importance and interesting facts. Never return file type, image dimensions or upload metadata. Do not invent specific species, product models, location, sources or certainty. If uncertain, explain uncertainty. Return a JSON object with keys name, category, description, overview, features (array), uses (array), facts (array), safety (string), confidence (number 0 to 1), alternatives (array). All text in English.'},{role:'user',content:[{type:'text',text:'Identify and explain the actual objects or scene in this uploaded image. Give meaningful useful information.'},{type:'image_url',image_url:{url:`data:${mime};base64,${bytes.toString('base64')}`}}]}]);
      return respond(res,200,profile);
    }
    const payload=JSON.parse(buffer.toString('utf8'));
    const object=payload.object || {};
    const mode=String(payload.mode||'deep').slice(0,30);
    const language=String(payload.language||'en-IN').slice(0,20);
    const question=String(payload.question||'').slice(0,500);
    const output=await askAI([{role:'system',content:'You are VEMILO AI. Answer carefully from the supplied identification only. Do not pretend to re-examine an image. If the identity is uncertain, acknowledge it. Do not invent sources. Return JSON only. For questions return {"answer":"..."}. Otherwise return {"profile": {"name":"...","category":"...","description":"...","origin":"...","features":[],"howItWorks":"...","uses":[],"facts":[],"safety":"...","sources":[]}}.'},{role:'user',content:JSON.stringify({object,mode,language,question})}],1100);
    return respond(res,200,output);
  } catch(error) { console.error('VEMILO AI API:',error.message); return respond(res,400,{error:error.message||'Image analysis failed.'}); }
}).listen(PORT,()=>console.log(`VEMILO AI image analysis API listening on http://localhost:${PORT}`));
