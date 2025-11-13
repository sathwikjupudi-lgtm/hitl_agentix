// ========================================
// 🔧 HUMAN-IN-THE-LOOP (RECTIFY FEATURE)
// ========================================
export function showRectifyButton(){
  const s=document.getElementById('rectifySection');
  if(s) s.style.display='block';
}
export function rectifyCode(){
  if(!window.generatedCode) return window.showError('No code available to improve.');
  const p=document.getElementById('rectifyPopup'); if(p) p.style.display='flex';
}
export async function submitRectification(){
  const input=document.getElementById('rectifyInput');
  if(!input)return;
  const feedback=input.value.trim();
  if(!feedback) return window.showError('Please describe what to fix.');
  const p=document.getElementById('rectifyPopup'); if(p) p.style.display='none';
  window.showLoading(true); window.hideError();
  try{
    const payload={
      model:'gpt-4o-mini',
      messages:[
        {role:'system',content:'You are an expert web developer. Refine the provided HTML based on feedback and return only the full HTML.'},
        {role:'user',content:`Existing code:\n${window.generatedCode}`},
        {role:'user',content:`Human feedback:\n${feedback}`}
      ],
      temperature:0.6
    };
    const res=await fetch(window.API_ENDPOINT,{
      method:'POST',headers:{'Content-Type':'application/json'},
      credentials:'include',body:JSON.stringify(payload)
    });
    const data=await res.json();
    const code=data?.choices?.[0]?.message?.content?.trim();
    if(!code) throw new Error('No improved code received.');
    const clean=code.replace(/```html\n?/g,'').replace(/```\n?/g,'');
    window.generatedCode=clean;
    window.displayCode(clean); window.updatePreview(clean);
    window.showError('✅ Code improved successfully!');
  }catch(e){ window.showError('Failed to refine code: '+e.message);}
  finally{ window.showLoading(false);}
}
export function closeRectifyPopup(){
  const p=document.getElementById('rectifyPopup');
  if(p) p.style.display='none';
}
