import { showRectifyButton } from './hitl.js';

// global source of truth
window.generatedCode = window.generatedCode || '';

const API_ENDPOINT = 'https://llmfoundry.straive.com/openai/v1/chat/completions';
let API_KEY = ''; // not used (Foundry handles auth)

const examples = {
  todo: 'Create a todo list app where users can add, complete, and delete tasks.',
  calculator: 'Build a calculator app with basic arithmetic operations.',
  weather: 'Create a weather app showing temperature and humidity for a city.',
  timer: 'Build a timer/stopwatch app with start, stop, and reset.',
  pdf: 'Create a PDF summarizer app that uploads a PDF, extracts text, and summarizes it using the LLM Foundry API.'
};

// ============= Main Logic =============
export function setExample(type){ document.getElementById('appDescription').value = examples[type]; }

export async function generateApp(){
  const desc = document.getElementById('appDescription').value.trim();
  if(!desc) return showError('Please enter an app description!');
  showLoading(true); hideError();
  try{
    let code = await callAPI(desc);
    code = injectAPIConfig(code);
    window.generatedCode = code;
    displayCode(code); updatePreview(code);
    showRectifyButton();
  }catch(e){ showError('Failed to generate app: '+(e?.message||e)); console.error(e);}
  finally{ showLoading(false); }
}

// ============= Helpers =============
function injectAPIConfig(code){
  const endpoints=[
    'https://api.openai.com/v1/chat/completions',
    'https://api.openai.com/v1/completions',
    'https://api.openai.com/v1/engines/davinci-codex/completions',
    'http://localhost:8010/openai/v1/chat/completions'
  ];
  let modified=code;
  endpoints.forEach(ep=>{
    const esc=ep.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    modified=modified.replace(new RegExp(esc,'g'),API_ENDPOINT);
  });
  return modified;
}

// ============= Prompt =============
const SYSTEM_PROMPT = `
You are an expert web developer. Generate complete HTML with embedded CSS and JS.

RULES:
• Return ONLY valid HTML (no markdown).
• Include all CSS in <style> tags.
• Include all JS in <script> tags.
• For any AI call, use:
  fetch("https://llmfoundry.straive.com/openai/v1/chat/completions",{
    method:"POST",
    headers:{ "Content-Type":"application/json" },
    credentials:"include",
    body:JSON.stringify({...})
  })
  (no API keys or auth headers)
• For PDF summarization, use PDF.js from https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js
  Extract text and send to the API for summarization.
`;

// ============= API Call =============
async function callAPI(desc){
  const payload={
    model:'gpt-4o-mini',
    messages:[
      {role:'system',content:SYSTEM_PROMPT},
      {role:'user',content:`Create a complete, working single HTML file for: ${desc}`}
    ],
    temperature:0.7
  };
  const res=await fetch(API_ENDPOINT,{
    method:'POST',headers:{'Content-Type':'application/json'},
    credentials:'include',body:JSON.stringify(payload)
  });
  const data=await res.json();
  if(!res.ok||!data.choices?.[0]?.message?.content)
    throw new Error(data.error?.message||'Invalid response from API');
  return data.choices[0].message.content
    .replace(/```html\n?/g,'').replace(/```\n?/g,'').trim();
}

// ============= UI Helpers =============
export function copyCode(){
  if(!window.generatedCode) return showError('No code generated yet!');
  navigator.clipboard.writeText(window.generatedCode)
    .then(()=>alert('✓ Code copied!')).catch(e=>showError('Copy failed: '+e.message));
}

export function openInNewTab(){
  if(!window.generatedCode) return showError('No code generated yet!');
  const w=window.open(); w.document.write(window.generatedCode); w.document.close();
}

function displayCode(code){ const el=document.getElementById('codeDisplay'); if(el) el.textContent=code; }

function updatePreview(code){
  const iframe=document.getElementById('previewFrame');
  if(!iframe)return;
  const doc=iframe.contentDocument||iframe.contentWindow.document;
  doc.open(); doc.write(code); doc.close();
}

function showLoading(show){ const l=document.getElementById('loading'); if(l) l.classList.toggle('active',show); }
function showError(msg){ const e=document.getElementById('error');
  if(e){ e.textContent=msg; e.classList.add('active'); setTimeout(()=>e.classList.remove('active'),6000);}
  else console.warn(msg);
}
function hideError(){ const e=document.getElementById('error'); if(e) e.classList.remove('active'); }

document.addEventListener('DOMContentLoaded',()=>console.log('✅ AI App Generator ready → ',API_ENDPOINT));

// expose for HITL
Object.assign(window,{showError,showLoading,hideError,displayCode,updatePreview,API_ENDPOINT});
