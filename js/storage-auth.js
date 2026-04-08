// ══════════════════════════════════════════════════════
// FIREBASE CONFIG (placeholder — user replaces in Settings)
// ══════════════════════════════════════════════════════
let firebaseApp = null, db = null, auth = null;
const DEFAULT_CONFIG = {
  apiKey:"PASTE_YOUR_KEY",authDomain:"PASTE.firebaseapp.com",
  projectId:"PASTE_YOUR_PROJECT_ID",storageBucket:"PASTE.appspot.com",
  messagingSenderId:"PASTE",appId:"PASTE"
};

function initFirebase(cfg){
  try {
    if(firebaseApp) return true;
    firebaseApp = firebase.initializeApp(cfg);
    auth = firebase.auth();
    db   = firebase.firestore();
    return true;
  } catch(e){ console.error('Firebase init error',e); return false; }
}

function applyFirebaseConfig(){
  const raw = document.getElementById('firebase-config-input').value.trim();
  try {
    const cfg = JSON.parse(raw);
    localStorage.setItem('ff_firebase_config', raw);
    if(initFirebase(cfg)) showToast('Firebase connected! 🔥','success');
    else showToast('Config error — check values','error');
  } catch(e){ showToast('Invalid JSON config','error'); }
}

// Try stored config on load
(function(){
  const stored = localStorage.getItem('ff_firebase_config');
  if(stored){ try{ initFirebase(JSON.parse(stored)); }catch(e){} }
})();

// ══════════════════════════════════════════════════════
// LOCAL STORAGE HELPERS (fallback when no Firebase)
// ══════════════════════════════════════════════════════
let currentUser = null; // Firebase user or {uid:'local',email:'local'}
const LS = {
  key:(k)=> `ff_${currentUser?.uid||'local'}_${k}`,
  get:(k,def={})=>{ try{ const v=localStorage.getItem(LS.key(k)); return v?JSON.parse(v):def; }catch(e){ return def; } },
  set:(k,v)=>{ localStorage.setItem(LS.key(k),JSON.stringify(v)); },
  del:(k)=>{ localStorage.removeItem(LS.key(k)); }
};

// Firestore helpers (use if db available, else LS)
async function fsGet(col, docId){
  if(db && currentUser?.uid !== 'local'){
    try{ const s=await db.collection('users').doc(currentUser.uid).collection(col).doc(docId).get(); return s.exists?s.data():null; }catch(e){ return null; }
  }
  return LS.get(col+'_'+docId, null);
}
async function fsSet(col, docId, data){
  if(db && currentUser?.uid !== 'local'){
    try{ await db.collection('users').doc(currentUser.uid).collection(col).doc(docId).set(data,{merge:true}); }catch(e){}
  }
  LS.set(col+'_'+docId, data);
}
async function fsGetAll(col){
  if(db && currentUser?.uid !== 'local'){
    try{ const s=await db.collection('users').doc(currentUser.uid).collection(col).get(); return s.docs.map(d=>({id:d.id,...d.data()})); }catch(e){ return []; }
  }
  // fallback: scan localStorage
  const prefix = LS.key(col+'_');
  const results = [];
  for(let i=0;i<localStorage.length;i++){
    const key = localStorage.key(i);
    if(key && key.startsWith(prefix)){
      try{ results.push({id:key.replace(prefix,''),...JSON.parse(localStorage.getItem(key))}); }catch(e){}
    }
  }
  return results;
}
async function fsDel(col, docId){
  if(db && currentUser?.uid !== 'local'){
    try{ await db.collection('users').doc(currentUser.uid).collection(col).doc(docId).delete(); }catch(e){}
  }
  LS.del(col+'_'+docId);
}

// ══════════════════════════════════════════════════════
// AUTH
// ══════════════════════════════════════════════════════
function switchAuthTab(tab){
  document.querySelectorAll('.auth-tab').forEach((t,i)=>{
    t.classList.toggle('active', (i===0&&tab==='login')||(i===1&&tab==='signup'));
  });
  document.getElementById('login-form').classList.toggle('active', tab==='login');
  document.getElementById('signup-form').classList.toggle('active', tab==='signup');
}

async function doLogin(){
  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-password').value;
  if(!email||!pass){ showToast('Enter email and password','error'); return; }
  if(auth){
    try{
      await auth.signInWithEmailAndPassword(email,pass);
    }catch(e){ showToast(e.message||'Login failed','error'); }
  } else {
    // Local mode — just set a fake user
    currentUser = {uid:'local', email};
    const p = LS.get('profile_profile', null);
    if(p){ afterLogin(); } else { showOnboarding(); }
  }
}

async function doSignup(){
  const name  = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const pass  = document.getElementById('signup-password').value;
  if(!name||!email||!pass){ showToast('Fill in all fields','error'); return; }
  if(pass.length<6){ showToast('Password must be 6+ characters','error'); return; }
  if(auth){
    try{
      const cred = await auth.createUserWithEmailAndPassword(email,pass);
      await cred.user.updateProfile({displayName: name});
      document.getElementById('ob-name').value = name;
    }catch(e){ showToast(e.message||'Signup failed','error'); return; }
  } else {
    currentUser = {uid:'local', email, displayName: name};
    document.getElementById('ob-name').value = name;
    showOnboarding();
  }
}

function enterDemoMode(){
  currentUser = {uid:'demo', email:'demo@rhythmfit.app', displayName:'Demo User'};
  // Inject a full demo profile so the app goes straight to the dashboard
  const today = new Date();
  const lastPeriod = new Date(today); lastPeriod.setDate(today.getDate() - 7);
  const demoProfile = {
    name:'Demo User', dob:'1995-06-15', weight:135, height:165,
    goal:'maintenance', activity:'moderate', dietType:'vegetarian',
    cuisines:['american','mediterranean'], allergies:[], mealsPerDay:3,
    exerciseTypes:['gym','home'], sessionDuration:45, fitnessLevel:'beginner', restDays:2,
    lastPeriodDate: lastPeriod.toISOString().split('T')[0],
    cycleLength:28, periodDuration:5,
    conditions:[], symptoms:[],
    sleepGoal:7, wakeTime:'07:00', supplements:[],
    wellnessGoals:['more_energy','reduce_pms']
  };
  LS.set('profile_profile', demoProfile);
  afterLogin();
  showToast('Welcome to Demo Mode! 🎉', 'success');
}

function doForgotPassword(){
  const email = document.getElementById('login-email').value.trim();
  if(!email){ showToast('Enter your email first','error'); return; }
  if(auth){ auth.sendPasswordResetEmail(email).then(()=>showToast('Reset email sent!','success')).catch(e=>showToast(e.message,'error')); }
}

function doLogout(){
  if(confirm('Sign out?')){
    if(auth) auth.signOut();
    currentUser = null;
    showScreen('auth-screen');
  }
}

function afterLogin(){
  showScreen('app-screen');
  // Apply saved view mode on load
  setTimeout(() => setViewMode(_currentViewMode), 50);
  initAppData();
}

function showOnboarding(){
  showScreen('onboarding-screen');
  obCurrentStep = 1;
  updateObProgress();
  updateObDisplay();
  initCal('ob-cal','ob-cal-label','ob-cal-grid','ob-last-period','ob-cal-display');
}

// Firebase auth state listener
window.addEventListener('load', ()=>{
  const storedCfg = localStorage.getItem('ff_firebase_config');
  if(storedCfg){ try{ initFirebase(JSON.parse(storedCfg)); }catch(e){} }

  if(auth){
    auth.onAuthStateChanged(user=>{
      if(user){
        currentUser = user;
        const p = LS.get('profile_profile', null);
        if(p||true){ checkProfileAndRoute(); }
      } else {
        showScreen('auth-screen');
      }
    });
  } else {
    // No firebase — check local profile
    currentUser = {uid:'local', email:'local'};
    checkProfileAndRoute();
  }

  // Set today's date on weight/measurements modals
  const today = todayStr();
  const wdm = document.getElementById('weight-date-modal');
  if(wdm) wdm.value = today;
  const md = document.getElementById('meas-date');
  if(md) md.value = today;
  const pid = document.getElementById('period-start-input');
  if(pid) pid.value = today;
});

async function checkProfileAndRoute(){
  const profile = await fsGet('profile','profile');
  if(profile && profile.name){
    afterLogin();
  } else {
    showOnboarding();
  }
}

// ══════════════════════════════════════════════════════
// SCREEN MANAGEMENT
// ══════════════════════════════════════════════════════
function showScreen(id){
  ['auth-screen','onboarding-screen','app-screen'].forEach(s=>{
    const el = document.getElementById(s);
    if(el) el.style.display = (s===id)?'block':'none';
  });
}

// ══════════════════════════════════════════════════════
// NAVIGATION
// ══════════════════════════════════════════════════════
// ── VIEW MODE ─────────────────────────────────────────────────
let _currentViewMode = localStorage.getItem('ff_view_mode') || 'website';

function setViewMode(mode){
  _currentViewMode = mode;
  localStorage.setItem('ff_view_mode', mode);
  const body = document.body;
  body.classList.remove('app-view','website-view');
  body.classList.add(mode === 'app' ? 'app-view' : 'website-view');

  // Sync all toggle buttons
  ['vt-app','vt-web','vt-app-topnav','vt-web-topnav','vt-app-sidebar','vt-web-sidebar'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const isApp = id.includes('app');
    el.classList.toggle('active', (mode === 'app') === isApp);
  });

  // In app view, hide the full toggle on the dash header (the floating overlay handles it)
  const dashToggle = document.getElementById('view-toggle-dash');
  if (dashToggle) dashToggle.style.display = mode === 'app' ? 'none' : '';
}

function navTo(page){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  const pg = document.getElementById('page-'+page);
  if(pg) pg.classList.add('active');
  document.querySelectorAll('.nav-link').forEach(l=>{
    l.classList.toggle('active', l.dataset.page===page);
  });
  document.querySelectorAll('.mobile-nav-item').forEach((item,i)=>{
    const pages=['dashboard','cycle','nutrition','workouts','progress','wellness','profile'];
    item.classList.toggle('active', pages[i]===page);
  });
  // Sync website top nav
  document.querySelectorAll('.website-topnav-link').forEach(l=>{
    l.classList.toggle('active', l.dataset.page===page);
  });
  // Refresh page data
  const refreshMap = {
    dashboard: refreshDashboard,
    cycle: refreshCycle,
    nutrition: refreshNutrition,
    workouts: refreshWorkouts,
    progress: refreshProgress,
    wellness: refreshWellness,
    profile: refreshProfile
  };
  if(refreshMap[page]) refreshMap[page]();
}

// ══════════════════════════════════════════════════════
// TOAST
// ══════════════════════════════════════════════════════
let toastTimer;
function showToast(msg, type='info'){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>t.classList.remove('show'), 3500);
}

// ══════════════════════════════════════════════════════
// AI CHAT COACH
// ══════════════════════════════════════════════════════
const AI_CHAT_HISTORY = [];

function getAnthropicKey(){ return localStorage.getItem('ff_anthropic_key') || ''; }
function getGeminiKey(){   return localStorage.getItem('ff_gemini_key')   || ''; }
function getGroqKey(){     return localStorage.getItem('ff_groq_key')     || ''; }

function saveAnthropicKey(){
  const val = (document.getElementById('anthropic-key-input')?.value || '').trim();
  if(!val){ showToast('Please enter an API key','error'); return; }
  localStorage.setItem('ff_anthropic_key', val);
  const s = document.getElementById('ai-key-status');
  if(s) s.textContent = '✅ Anthropic key saved.';
  showToast('Anthropic key saved ✅','success');
}
function saveGeminiKey(){
  const val = (document.getElementById('gemini-key-input')?.value || '').trim();
  if(!val){ showToast('Please enter a Gemini API key','error'); return; }
  localStorage.setItem('ff_gemini_key', val);
  const s = document.getElementById('gemini-key-status');
  if(s) s.textContent = '✅ Gemini key saved.';
  showToast('Gemini key saved ✅','success');
}
function saveGroqKey(){
  const val = (document.getElementById('groq-key-input')?.value || '').trim();
  if(!val){ showToast('Please enter a Groq API key','error'); return; }
  localStorage.setItem('ff_groq_key', val);
  const s = document.getElementById('groq-key-status');
  if(s) s.textContent = '✅ Groq key saved — AI coach is ready!';
  showToast('Groq key saved ✅','success');
}

function refreshProfileKeyInput(){
  const ak = getAnthropicKey(), gk = getGeminiKey(), rk = getGroqKey();
  const setVal = (id, val) => { const el=document.getElementById(id); if(el) el.value=val; };
  const setTxt = (id, txt) => { const el=document.getElementById(id); if(el) el.textContent=txt; };
  setVal('anthropic-key-input', ak);
  setTxt('ai-key-status', ak ? '✅ Anthropic key saved' : '');
  setVal('gemini-key-input', gk);
  setTxt('gemini-key-status', gk ? '✅ Gemini key saved' : 'No key set.');
  setVal('groq-key-input', rk);
  setTxt('groq-key-status', rk ? '✅ Groq key saved — AI coach is active' : 'No key set yet.');
}

function buildAISystemPrompt(){
  const p = APP.profile || {};
  const phase = getCurrentPhase(p);
  const pi = PHASE_INFO[phase.name] || {};
  const tdee = calcTDEE(p);
  return `You are RhythmFit AI Coach — a warm, knowledgeable, and empowering women's health assistant built into the RhythmFit app. You specialise in menstrual cycle-aware fitness, nutrition, and wellness.

USER PROFILE:
- Name: ${p.name || 'User'}
- Age: ${p.dob ? Math.floor((Date.now()-new Date(p.dob).getTime())/(365.25*86400000)) : 'unknown'}
- Weight: ${p.weight || '?'} lbs  |  Height: ${p.height || '?'} cm
- Goal: ${p.goal || 'maintenance'}  |  Activity level: ${p.activity || 'moderate'}
- Diet type: ${p.dietType || 'not specified'}
- Fitness level: ${p.fitnessLevel || 'beginner'}
- Health conditions: ${(p.conditions||[]).join(', ') || 'none reported'}
- Allergies: ${(p.allergies||[]).join(', ') || 'none'}

CURRENT CYCLE STATE:
- Phase: ${pi.label || phase.name} (Day ${phase.day} of ${phase.cycleLength})
- Phase description: ${pi.desc || ''}
- Key nutrients this phase: ${(pi.keyNutrients||[]).join(', ')}
- Recommended foods: ${(pi.foods||[]).slice(0,5).map(f=>typeof f==='object'?f.name:f).join(', ')}
- Workout tip: ${pi.workoutTip || ''}
- Daily calorie target: ~${tdee} kcal

GUIDELINES:
- Be warm, supportive, and non-judgmental. Avoid toxic positivity.
- Keep answers concise and actionable (2-4 short paragraphs max unless the user wants detail).
- Always relate advice to the user's current cycle phase when relevant.
- If asked about medical conditions, give supportive info but always recommend consulting a doctor.
- Use emojis sparingly and naturally.
- Don't repeat the user's question back to them.`;
}

function toggleAIChat(){
  const panel = document.getElementById('ai-chat-panel');
  if(!panel) return;
  const isOpen = panel.classList.contains('open');
  panel.classList.toggle('open', !isOpen);
  if(!isOpen){
    // Update phase label
    const label = document.getElementById('ai-chat-phase-label');
    if(label && APP.profile){
      const phase = getCurrentPhase(APP.profile);
      const pi = PHASE_INFO[phase.name];
      label.textContent = `${pi?.emoji||''} ${pi?.label||''} · Day ${phase.day}`;
    }
    document.getElementById('ai-chat-input')?.focus();
  }
}

function aiChatAddMessage(role, text){
  const container = document.getElementById('ai-chat-messages');
  if(!container) return;
  const div = document.createElement('div');
  div.className = `ai-msg ${role === 'user' ? 'user' : 'bot'}`;
  div.textContent = text;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
  return div;
}

async function aiChatSend(prefill){
  const input = document.getElementById('ai-chat-input');
  const sendBtn = document.getElementById('ai-chat-send');
  const text = (prefill || input?.value || '').trim();
  if(!text) return;

  const groqKey     = getGroqKey();
  const geminiKey   = getGeminiKey();
  const anthropicKey= getAnthropicKey();
  if(!groqKey && !geminiKey && !anthropicKey){
    aiChatAddMessage('bot', "I need an API key to respond. Go to Profile & Settings → AI Coach Setup and add a free Groq key — it takes 1 minute at console.groq.com! 🔑");
    if(input) input.value = '';
    return;
  }

  if(input) input.value = '';
  aiChatAddMessage('user', text);

  // Hide suggestions after first message
  const sugg = document.getElementById('ai-chat-suggestions');
  if(sugg) sugg.style.display = 'none';

  // Typing indicator
  const typingDiv = aiChatAddMessage('bot', '…');
  typingDiv.classList.add('typing');
  if(sendBtn) sendBtn.disabled = true;

  // Build message history for context
  AI_CHAT_HISTORY.push({role:'user', content:text});
  // Keep last 10 turns for context window
  const messages = AI_CHAT_HISTORY.slice(-10);

  try{
    let reply, provider;

    if(groqKey){
      // ── Groq (free, priority) ──────────────────────────────
      provider = 'GROQ';
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {'Content-Type':'application/json', 'Authorization':`Bearer ${groqKey}`},
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          max_tokens: 512,
          temperature: 0.7,
          messages: [{role:'system', content: buildAISystemPrompt()}, ...messages]
        })
      });
      if(!res.ok){
        const err = await res.json().catch(()=>({}));
        throw new Error('GROQ:' + (err.error?.message || `HTTP ${res.status}`));
      }
      const data = await res.json();
      reply = data.choices?.[0]?.message?.content || "I couldn't generate a response.";

    } else if(geminiKey){
      // ── Google Gemini ──────────────────────────────────────
      provider = 'GEMINI';
      const geminiMessages = messages.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{text: m.content}]
      }));
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: {'Content-Type':'application/json'},
          body: JSON.stringify({
            system_instruction: {parts:[{text: buildAISystemPrompt()}]},
            contents: geminiMessages,
            generationConfig: {maxOutputTokens:512, temperature:0.7}
          })
        }
      );
      if(!res.ok){
        const err = await res.json().catch(()=>({}));
        throw new Error('GEMINI:' + (err.error?.message || `HTTP ${res.status}`));
      }
      const data = await res.json();
      reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "I couldn't generate a response.";

    } else {
      // ── Anthropic Claude (paid fallback) ───────────────────
      provider = 'ANTHROPIC';
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method:'POST',
        headers:{
          'Content-Type':'application/json',
          'x-api-key': anthropicKey,
          'anthropic-version':'2023-06-01',
          'anthropic-dangerous-direct-browser-access':'true'
        },
        body: JSON.stringify({
          model: 'claude-3-5-haiku-20241022',
          max_tokens: 512,
          system: buildAISystemPrompt(),
          messages
        })
      });
      if(!res.ok){
        const err = await res.json().catch(()=>({}));
        throw new Error('ANTHROPIC:' + (err.error?.message || `HTTP ${res.status}`));
      }
      const data = await res.json();
      reply = data.content?.[0]?.text || "I couldn't generate a response.";
    }

    AI_CHAT_HISTORY.push({role:'assistant', content:reply});
    typingDiv.textContent = reply;
    typingDiv.classList.remove('typing');

  } catch(e){
    const raw = e.message || '';
    const src = raw.startsWith('GROQ:') ? 'GROQ' : raw.startsWith('GEMINI:') ? 'GEMINI' : 'ANTHROPIC';
    const msg = raw.replace(/^(GROQ|GEMINI|ANTHROPIC):/, '');
    console.error('[AI Chat]', raw);

    const hint =
      (msg.includes('401') || msg.includes('invalid_api_key') || msg.includes('API_KEY_INVALID') || msg.includes('authentication'))
        ? `Your ${src} key is invalid — re-check it in Profile & Settings → AI Coach Setup.`
      : (msg.includes('403') || msg.includes('PERMISSION_DENIED'))
        ? `${src} access denied — make sure the API is enabled for your key.`
      : (msg.includes('429') || msg.includes('quota') || msg.includes('rate_limit'))
        ? src === 'GROQ'
          ? 'Groq rate limit hit — wait 10 seconds and try again (free tier: 30 req/min).'
          : src === 'GEMINI'
          ? 'Gemini quota exceeded — your region may require billing. Try adding a free Groq key in Profile & Settings.'
          : 'Anthropic has no credits. Add a free Groq key in Profile & Settings → AI Coach Setup.'
      : (msg.includes('credit') || msg.includes('balance'))
        ? 'Anthropic account has no credits. Add a free Groq key in Profile & Settings → AI Coach Setup.'
      : (msg.includes('Failed to fetch') || msg.includes('NetworkError'))
        ? 'Network error — check your internet connection.'
      : `${src} error: ${msg}`;

    typingDiv.textContent = `⚠️ ${hint}`;
    typingDiv.classList.remove('typing');
    AI_CHAT_HISTORY.pop();
  }

  if(sendBtn) sendBtn.disabled = false;
  const container = document.getElementById('ai-chat-messages');
  if(container) container.scrollTop = container.scrollHeight;
}

// ══════════════════════════════════════════════════════
// MODAL HELPERS
// ══════════════════════════════════════════════════════
function openModal(id){ const m=document.getElementById(id); if(m) m.classList.add('open'); }
function closeModal(id){ const m=document.getElementById(id); if(m) m.classList.remove('open'); }
// Close modal on overlay click
document.addEventListener('click',e=>{
  if(e.target.classList.contains('modal-overlay')) e.target.classList.remove('open');
});

// ══════════════════════════════════════════════════════
// CHIP HELPERS
// ══════════════════════════════════════════════════════
function toggleChip(el){
  el.classList.toggle('selected');
}
function toggleNoneChip(noneEl, groupId){
  const group = document.getElementById(groupId);
  if(!group) return;
  const wasSelected = noneEl.classList.contains('selected');
  group.querySelectorAll('.chip').forEach(c=>c.classList.remove('selected'));
  if(!wasSelected) noneEl.classList.add('selected');
  else noneEl.classList.add('selected'); // none always stays selected when clicked
  // Disable others when none selected
  group.querySelectorAll('.chip:not(.none-chip)').forEach(c=>{
    c.setAttribute('aria-disabled','true');
    c.style.opacity='0.4'; c.style.pointerEvents='none';
  });
}
function toggleNoneChip2(el, groupId){
  const group = document.getElementById(groupId);
  if(!group) return;
  const none = group.querySelector('.none-chip');
  if(none){ none.classList.remove('selected'); }
  // Re-enable all non-none chips
  group.querySelectorAll('.chip:not(.none-chip)').forEach(c=>{
    c.removeAttribute('aria-disabled');
    c.style.opacity=''; c.style.pointerEvents='';
  });
  el.classList.toggle('selected');
}
function getChips(groupId){
  const g = document.getElementById(groupId);
  if(!g) return [];
  return Array.from(g.querySelectorAll('.chip.selected')).map(c=>c.dataset.value).filter(Boolean);
}
function setChips(groupId, values){
  const g = document.getElementById(groupId);
  if(!g) return;
  g.querySelectorAll('.chip').forEach(c=>{
    const sel = values.includes(c.dataset.value);
    c.classList.toggle('selected', sel);
    c.style.opacity=''; c.style.pointerEvents='';
    c.removeAttribute('aria-disabled');
  });
  // If none of the non-none chips selected, ensure none chip is on
  const noneChip = g.querySelector('.none-chip');
  if(noneChip){
    const anyNonNone = Array.from(g.querySelectorAll('.chip:not(.none-chip).selected')).length > 0;
    if(!anyNonNone){ noneChip.classList.add('selected'); }
  }
}

// ══════════════════════════════════════════════════════
// CARD SELECTOR HELPERS
// ══════════════════════════════════════════════════════
function selectCard(el){
  const parent = el.closest('.card-selector');
  if(!parent) return;
  parent.querySelectorAll('.card-option').forEach(o=>o.classList.remove('selected'));
  el.classList.add('selected');
}
function getCard(groupId){
  const g = document.getElementById(groupId);
  if(!g) return null;
  const sel = g.querySelector('.card-option.selected');
  return sel ? sel.dataset.value : null;
}
function setCard(groupId, value){
  const g = document.getElementById(groupId);
  if(!g) return;
  g.querySelectorAll('.card-option').forEach(o=>o.classList.toggle('selected', o.dataset.value===value));
}

// ══════════════════════════════════════════════════════
// STEPPER
// ══════════════════════════════════════════════════════
function stepperAdj(id, delta, min, max){
  const inp = document.getElementById(id);
  if(!inp) return;
  let v = parseInt(inp.value) + delta;
  inp.value = Math.min(max, Math.max(min, v));
}

// ══════════════════════════════════════════════════════
// INLINE CALENDAR
// ══════════════════════════════════════════════════════
const calStates = {};
function initCal(calId, labelId, gridId, hiddenId, displayId){
  calStates[calId] = { year: new Date().getFullYear(), month: new Date().getMonth(), selected: null };
  renderCal(calId, labelId, gridId, hiddenId, displayId);
}
function renderCal(calId, labelId, gridId, hiddenId, displayId){
  const state = calStates[calId];
  if(!state) return;
  const {year, month, selected} = state;
  const labelEl = document.getElementById(labelId);
  const gridEl  = document.getElementById(gridId);
  if(!labelEl||!gridEl) return;
  labelEl.textContent = new Date(year,month,1).toLocaleDateString('en-US',{month:'long',year:'numeric'});
  const firstDay = new Date(year,month,1).getDay();
  const daysInMonth = new Date(year,month+1,0).getDate();
  const today = new Date(); today.setHours(0,0,0,0);
  let html = '';
  for(let i=0;i<firstDay;i++) html += '<div></div>';
  for(let d=1;d<=daysInMonth;d++){
    const dt = new Date(year,month,d);
    const ds = fmtDate(dt);
    const isFuture = dt > today;
    let cls = 'cal-day-btn';
    if(ds===selected) cls+=' selected';
    else if(dt.toDateString()===today.toDateString()) cls+=' today';
    html += isFuture
      ? `<button class="${cls}" disabled>${d}</button>`
      : `<button class="${cls}" onclick="calPick('${calId}','${labelId}','${gridId}','${hiddenId}','${displayId}','${ds}',${d})">${d}</button>`;
  }
  gridEl.innerHTML = html;
}
function calPick(calId,labelId,gridId,hiddenId,displayId,ds,d){
  calStates[calId].selected = ds;
  const hidden = document.getElementById(hiddenId);
  if(hidden) hidden.value = ds;
  const disp = document.getElementById(displayId);
  if(disp) disp.textContent = '✓ Selected: '+new Date(ds+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  renderCal(calId,labelId,gridId,hiddenId,displayId);
}
function calPrev(calId){
  const s=calStates[calId]; if(!s) return;
  s.month--; if(s.month<0){s.month=11;s.year--;}
  const [lid,gid,hid,did] = calIdMap[calId]||[];
  renderCal(calId,lid,gid,hid,did);
}
function calNext(calId){
  const s=calStates[calId]; if(!s) return;
  const now=new Date();
  if(s.year>now.getFullYear()||(s.year===now.getFullYear()&&s.month>=now.getMonth())) return;
  s.month++; if(s.month>11){s.month=0;s.year++;}
  const [lid,gid,hid,did] = calIdMap[calId]||[];
  renderCal(calId,lid,gid,hid,did);
}
// Map calId → [labelId, gridId, hiddenId, displayId]
const calIdMap = {
  'ob-cal':  ['ob-cal-label','ob-cal-grid','ob-last-period','ob-cal-display'],
  'cycle-cal':['cycle-cal-label','cycle-cal-grid',null,null]
};

// ══════════════════════════════════════════════════════
// DATE HELPERS
// ══════════════════════════════════════════════════════
function todayStr(){ return fmtDate(new Date()); }
function fmtDate(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function parseDate(s){ return new Date(s+'T12:00:00'); }
function daysBetween(a,b){ return Math.floor((parseDate(b)-parseDate(a))/(86400000)); }
function addDays(dateStr,n){ const d=parseDate(dateStr); d.setDate(d.getDate()+n); return fmtDate(d); }