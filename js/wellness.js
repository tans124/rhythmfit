// ══════════════════════════════════════════════════════
// WELLNESS PAGE
// ══════════════════════════════════════════════════════
async function refreshWellness(){
  APP.profile = await fsGet('profile','profile');
  if(!APP.profile) return;
  const p = APP.profile;
  const phase = getCurrentPhase(p);
  await drawSleepChart();
  await renderMoodSection();
  renderSupplementList(p, phase);
  renderStressRecovery(phase);
}

async function saveSleep(){
  const bed  = document.getElementById('sleep-bed').value;
  const wake = document.getElementById('sleep-wake').value;
  const qual = parseInt(getCard('sleep-quality-sel')||'3');
  const notes= document.getElementById('sleep-notes').value;
  if(!bed||!wake){ showToast('Enter bedtime and wake time','error'); return; }
  // Calculate hours
  const [bh,bm]=bed.split(':').map(Number);
  const [wh,wm]=wake.split(':').map(Number);
  let hours = (wh*60+wm)-(bh*60+bm);
  if(hours<0) hours+=1440;
  hours = parseFloat((hours/60).toFixed(1));
  const today = APP.today;
  await fsSet('sleep_logs',today,{bedtime:bed,wakeTime:wake,hours,quality:qual,notes,date:today,loggedAt:new Date().toISOString()});
  closeModal('log-sleep-modal');
  showToast('Sleep logged: '+hours+'h ✓','success');
  drawSleepChart();
  document.getElementById('dash-sleep-val').textContent = hours;
}

async function drawSleepChart(){
  const canvas = document.getElementById('sleep-chart');
  const empty  = document.getElementById('sleep-chart-empty');
  if(!canvas) return;
  const labels=[], values=[], qualities=[];
  for(let i=6;i>=0;i--){
    const d=addDays(APP.today,-i);
    const log=await fsGet('sleep_logs',d)||{};
    labels.push(d.slice(5)); values.push(log.hours||0); qualities.push(log.quality||0);
  }
  const hasData = values.some(v=>v>0);
  if(!hasData){ canvas.style.display='none'; if(empty) empty.style.display='block'; return; }
  canvas.style.display='block'; if(empty) empty.style.display='none';
  const ctx=canvas.getContext('2d');
  const W=canvas.offsetWidth||600, H=120;
  canvas.width=W; canvas.height=H;
  const pad={t:10,r:10,b:30,l:40};
  const w=W-pad.l-pad.r, h=H-pad.t-pad.b;
  const maxH=10;
  ctx.clearRect(0,0,W,H);
  // Goal line
  const goal=APP.profile?.sleepGoal||8;
  const gy=pad.t+h*(1-goal/maxH);
  ctx.strokeStyle='#C9A84C'; ctx.setLineDash([5,4]); ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(pad.l,gy); ctx.lineTo(pad.l+w,gy); ctx.stroke();
  ctx.setLineDash([]);
  const bw=Math.max(8,w/7*0.55);
  labels.forEach((l,i)=>{
    const x=pad.l+w*(i+0.5)/7-bw/2;
    const bh2=Math.max(2,h*(values[i]/maxH));
    const y=pad.t+h-bh2;
    const col=values[i]>=goal?'#22C55E':values[i]>=goal-1.5?'#F59E0B':'#EF4444';
    ctx.fillStyle=col; ctx.fillRect(x,y,bw,bh2);
    ctx.fillStyle='#94A3B8'; ctx.font='10px Inter'; ctx.textAlign='center';
    ctx.fillText(l,x+bw/2,H-5);
    if(values[i]>0){ ctx.fillStyle='#1E293B'; ctx.font='9px Inter'; ctx.fillText(values[i]+'h',x+bw/2,y-3); }
  });

  // Sleep tips
  const tipsEl = document.getElementById('sleep-tips');
  if(tipsEl){
    const phase = getCurrentPhase(APP.profile);
    const tips = {
      menstrual:'During your period, your sleep can be disrupted by cramps and discomfort. A warm bath before bed and magnesium-rich snacks (almonds, banana) help improve sleep quality.',
      follicular:'Rising estrogen improves sleep quality. This is a good time to establish consistent sleep habits.',
      ovulatory:'Peak energy levels may make it harder to wind down. Try a 30-min screen-free wind-down routine.',
      luteal:'Progesterone has a sedative effect, but body temperature rises. Keep your room cool (18–20°C) and avoid caffeine after 2pm.'
    };
    tipsEl.innerHTML = `<div class="tip-card" style="margin-top:0"><div class="tip-icon">😴</div><div class="tip-title">Sleep Tip for Your Phase</div><div class="tip-text">${tips[phase.name]}</div></div>`;
  }
}

async function saveMood(){
  const mood   = parseInt(getCard('mood-sel')||'3');
  const energy = parseInt(getCard('energy-sel')||'3');
  const notes  = document.getElementById('mood-notes').value;
  const today  = APP.today;
  await fsSet('mood_logs',today,{mood,energy,notes,date:today,loggedAt:new Date().toISOString()});
  closeModal('log-mood-modal');
  showToast('Mood logged ✓','success');
  renderMoodSection();
}

async function renderMoodSection(){
  const canvas = document.getElementById('mood-chart');
  const empty  = document.getElementById('mood-chart-empty');
  const history= document.getElementById('mood-history');
  const labels=[], moods=[], energies=[];
  for(let i=6;i>=0;i--){
    const d=addDays(APP.today,-i);
    const log=await fsGet('mood_logs',d)||{};
    labels.push(d.slice(5)); moods.push(log.mood||0); energies.push(log.energy||0);
  }
  const hasData=moods.some(v=>v>0);
  if(!canvas) return;
  if(!hasData){ canvas.style.display='none'; if(empty) empty.style.display='block'; }
  else{
    canvas.style.display='block'; if(empty) empty.style.display='none';
    const ctx=canvas.getContext('2d');
    const W=canvas.offsetWidth||600, H=100;
    canvas.width=W; canvas.height=H;
    const pad={t:10,r:10,b:25,l:30};
    const w=W-pad.l-pad.r, h=H-pad.t-pad.b;
    ctx.clearRect(0,0,W,H);
    // Mood line
    [[moods,'#8B5CF6'],[energies,'#F59E0B']].forEach(([data,color])=>{
      ctx.strokeStyle=color; ctx.lineWidth=2; ctx.lineJoin='round';
      ctx.beginPath();
      data.forEach((v,i)=>{
        if(!v) return;
        const x=pad.l+w*i/6, y=pad.t+h*(1-(v-1)/4);
        i===0||!data.slice(0,i).some(Boolean)?ctx.moveTo(x,y):ctx.lineTo(x,y);
      });
      ctx.stroke();
      data.forEach((v,i)=>{ if(!v) return;
        const x=pad.l+w*i/6,y=pad.t+h*(1-(v-1)/4);
        ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
      });
    });
    ctx.fillStyle='#94A3B8'; ctx.font='10px Inter'; ctx.textAlign='center';
    labels.forEach((l,i)=>ctx.fillText(l,pad.l+w*i/6,H-5));
  }
  // Recent entries
  if(history){
    const logs=[];
    for(let i=0;i<7;i++){
      const d=addDays(APP.today,-i);
      const log=await fsGet('mood_logs',d);
      if(log) logs.push({...log,id:d});
    }
    const moodEmoji=['','😢','😞','😐','🙂','😄'];
    history.innerHTML = logs.slice(0,3).map(l=>`
      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);font-size:13px">
        <span>${formatDateDisplay(l.id)}</span>
        <span>${moodEmoji[l.mood]||'—'} Mood ${l.mood||'—'}/5 · ⚡${l.energy||'—'}/5</span>
      </div>`).join('') || '<div class="empty-state"><div class="empty-state-text">No mood entries yet</div></div>';
  }
}

function renderSupplementList(p, phase){
  const el = document.getElementById('supplement-list');
  const phaseRec = document.getElementById('supplement-phase-rec');
  if(!el) return;
  const supps = p.supplements||[];
  const pi = PHASE_INFO[phase.name];
  if(phaseRec) phaseRec.textContent = 'For '+pi.label+': '+pi.supplements.join(', ')+' are especially beneficial.';
  if(!supps.length||supps.includes('none')){
    el.innerHTML='<div class="empty-state"><div class="empty-state-text">No supplements added. Update in Profile → Settings.</div></div>'; return;
  }
  el.innerHTML = supps.filter(s=>s!=='none').map(s=>`
    <div class="supplement-item" id="supp-${s}">
      <div class="checkbox-custom ${''}" id="supp-cb-${s}" onclick="toggleSupplement('${s}')"></div>
      <div class="supplement-info">
        <div class="supplement-name">${s.replace('_',' ').replace(/\b\w/g,c=>c.toUpperCase())}</div>
        <div class="supplement-note">${pi.supplements.includes(s.replace('_',' ').replace(/\b\w/g,c=>c.toUpperCase()))?'⭐ Recommended for your phase':''}</div>
      </div>
    </div>`).join('');
  // Load today's supplement log
  fsGet('supplement_logs',APP.today).then(log=>{
    const taken = (log&&log.taken)||[];
    taken.forEach(s=>{ const cb=document.getElementById('supp-cb-'+s); if(cb) cb.classList.add('checked'); cb&&(cb.innerHTML='✓'); });
  });
}

async function toggleSupplement(name){
  const today = APP.today;
  const log = await fsGet('supplement_logs',today)||{taken:[]};
  const idx = log.taken.indexOf(name);
  const cb = document.getElementById('supp-cb-'+name);
  if(idx>-1){ log.taken.splice(idx,1); if(cb){cb.classList.remove('checked');cb.innerHTML='';} }
  else { log.taken.push(name); if(cb){cb.classList.add('checked');cb.innerHTML='✓';} }
  await fsSet('supplement_logs',today,log);
}

async function saveStress(){
  const level = parseInt(getCard('stress-selector')||'1');
  const today = APP.today;
  await fsSet('stress_logs',today,{level,date:today});
  showToast('Stress level saved','success');
  renderStressRecovery(getCurrentPhase(APP.profile));
}

function renderStressRecovery(phase){
  const el = document.getElementById('stress-recovery-tips');
  if(!el) return;
  const level = parseInt(getCard('stress-selector')||'1');
  const pn = phase.name;
  const tips = [];
  if(level>=4){ tips.push({icon:'🧘',title:'High Stress Detected',text:'Box breathing (4-4-4-4) activates the parasympathetic nervous system within minutes. Try 5 cycles now.'}); }
  if(pn==='luteal'&&level>=3) tips.push({icon:'🌿',title:'PMS + Stress Warning',text:'Luteal phase + high stress = heightened PMS. Magnesium supplements (200-400mg), reducing caffeine, and gentle yoga can significantly reduce symptoms.'});
  if(pn==='follicular') tips.push({icon:'💪',title:'Use Your Energy Wisely',text:'Exercise is your best stress reliever this phase. A 30-min workout reduces cortisol by up to 40%.'});
  if(level<=2) tips.push({icon:'😊',title:'Great Stress Level!',text:'Your stress is well-managed. Keep your current routine and make sure to log it so we can track patterns.'});
  el.innerHTML = tips.map(t=>`<div class="tip-card" style="margin-top:8px"><div class="tip-icon">${t.icon}</div><div class="tip-title">${t.title}</div><div class="tip-text">${t.text}</div></div>`).join('');
}

// ══════════════════════════════════════════════════════
// PROFILE PAGE
// ══════════════════════════════════════════════════════
async function refreshProfile(){
  APP.profile = await fsGet('profile','profile');
  if(!APP.profile) return;
  const p = APP.profile;
  // Avatar
  const av = document.getElementById('profile-avatar');
  if(av) av.textContent = (p.name||'U').charAt(0).toUpperCase();
  document.getElementById('profile-name-display').textContent = p.name||'—';
  const bmi = calcBMI(p);
  document.getElementById('profile-stats-display').textContent =
    `BMI: ${bmi||'—'} · ${p.goal?.replace('_',' ')||'—'} · ${p.fitnessLevel||'—'}`;
  // Summary grid
  const grid = document.getElementById('profile-summary-grid');
  if(grid){
    const age = p.dob ? Math.floor((Date.now()-new Date(p.dob).getTime())/(365.25*86400000)) : '—';
    const rows=[
      ['Age',age+' years'],['Weight',p.weight+' lbs'],['Height',p.height+' cm'],['Diet',p.dietType?.replace('_',' ')||'—'],
      ['Activity',p.activity?.replace('_',' ')||'—'],['Sleep Goal',p.sleepGoal+' hours'],
      ['Cycle Length',p.cycleLength+' days'],['Conditions',p.conditions?.join(', ')||'None']
    ];
    grid.innerHTML = rows.map(([l,v])=>`
      <div style="background:var(--bg);padding:12px;border-radius:10px">
        <div style="font-size:11px;color:var(--muted);font-weight:600">${l.toUpperCase()}</div>
        <div style="font-size:14px;font-weight:600;margin-top:2px;text-transform:capitalize">${v}</div>
      </div>`).join('');
  }
  // Exercise prefs
  renderExercisePrefsDisplay(p);
}

function renderExercisePrefsDisplay(p){
  const el = document.getElementById('exercise-prefs-display');
  if(!el) return;
  const typeLabels={gym:'🏋️ Gym',home:'🏠 Home',yoga:'🧘 Yoga',cardio:'🏃 Cardio',dance:'💃 Dance'};
  el.innerHTML = `
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">
      ${(p.exerciseTypes||[]).map(t=>`<span class="badge badge-primary">${typeLabels[t]||t}</span>`).join('')}
    </div>
    <div style="font-size:13px;color:var(--muted)">${p.sessionDuration||45} min sessions · ${p.fitnessLevel||'beginner'} level · ${p.restDays||2} rest days/week</div>`;
}

function openEditProfile(){
  const p = APP.profile;
  if(!p) return;
  document.getElementById('ep-name').value    = p.name||'';
  document.getElementById('ep-dob').value     = p.dob||'';
  document.getElementById('ep-weight').value  = p.weight||'';
  document.getElementById('ep-height').value  = p.height||'';
  document.getElementById('ep-goal').value    = p.goal||'maintenance';
  document.getElementById('ep-activity').value= p.activity||'light';
  document.getElementById('ep-fitness').value = p.fitnessLevel||'beginner';
  document.getElementById('ep-cycle-len').value= p.cycleLength||28;
  document.getElementById('ep-last-period').value= p.lastPeriodDate||'';
  document.getElementById('edit-profile-form').style.display='block';
  document.getElementById('edit-profile-form').scrollIntoView({behavior:'smooth'});
}

function closeEditProfile(){
  document.getElementById('edit-profile-form').style.display='none';
}

async function saveProfile(){
  const p = APP.profile;
  p.name           = document.getElementById('ep-name').value.trim()||p.name;
  p.dob            = document.getElementById('ep-dob').value||p.dob;
  p.weight         = parseFloat(document.getElementById('ep-weight').value)||p.weight;
  p.height         = parseFloat(document.getElementById('ep-height').value)||p.height;
  p.goal           = document.getElementById('ep-goal').value;
  p.activity       = document.getElementById('ep-activity').value;
  p.fitnessLevel   = document.getElementById('ep-fitness').value;
  p.cycleLength    = parseInt(document.getElementById('ep-cycle-len').value)||p.cycleLength;
  p.lastPeriodDate = document.getElementById('ep-last-period').value||p.lastPeriodDate;
  await fsSet('profile','profile',p);
  APP.profile = p;
  closeEditProfile();
  showToast('Profile updated ✓','success');
  refreshProfile();
  updateSidebarUser();
}

function openModal_editExercisePrefs(){
  const p = APP.profile; if(!p) return;
  setChips('ep-exercise-types', p.exerciseTypes||[]);
  setCard('ep-duration-sel', String(p.sessionDuration||45));
  setCard('ep-fitness-sel', p.fitnessLevel||'beginner');
  openModal('edit-exercise-prefs-modal');
}

async function saveExercisePrefs(){
  const p = APP.profile; if(!p) return;
  p.exerciseTypes    = getChips('ep-exercise-types');
  p.sessionDuration  = parseInt(getCard('ep-duration-sel'))||45;
  p.fitnessLevel     = getCard('ep-fitness-sel')||'beginner';
  await fsSet('profile','profile',p);
  APP.profile = p;
  closeModal('edit-exercise-prefs-modal');
  showToast('Exercise preferences saved','success');
  renderExercisePrefsDisplay(p);
}

function exportData(){
  const allKeys = [];
  for(let i=0;i<localStorage.length;i++) allKeys.push(localStorage.key(i));
  const data = {};
  allKeys.forEach(k=>{ try{ data[k]=JSON.parse(localStorage.getItem(k)); }catch(e){ data[k]=localStorage.getItem(k); } });
  const blob = new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const a = document.createElement('a');
  a.href=URL.createObjectURL(blob); a.download='rhythmfit-export-'+APP.today+'.json'; a.click();
}

function confirmReset(){
  if(confirm('Reset ALL your RhythmFit data? This cannot be undone.')){
    if(confirm('Are you absolutely sure? All logs, profile, and history will be deleted.')){
      const prefix = 'ff_'+(currentUser?.uid||'local')+'_';
      const toDelete=[];
      for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k?.startsWith(prefix)) toDelete.push(k); }
      toDelete.forEach(k=>localStorage.removeItem(k));
      showToast('All data cleared','info');
      setTimeout(()=>{ currentUser=null; showScreen('auth-screen'); },1500);
    }
  }
}

// ══════════════════════════════════════════════════════
// BUILT-IN FOOD DB (fallback when USDA API unavailable)
// ══════════════════════════════════════════════════════
const FOOD_DB = [
  {name:'Spinach',emoji:'🥬',serving:'100g',calories:23,protein:2.9,carbs:3.6,fat:0.4,fiber:2.2,iron:2.7,calcium:99,magnesium:79,vitaminC:28},
  {name:'Kale',emoji:'🥬',serving:'100g',calories:49,protein:4.3,carbs:8.8,fat:0.9,fiber:3.6,iron:1.5,calcium:150,magnesium:47,vitaminC:120},
  {name:'Broccoli',emoji:'🥦',serving:'100g',calories:34,protein:2.8,carbs:6.6,fat:0.4,fiber:2.6,iron:0.7,calcium:47,magnesium:21,vitaminC:89},
  {name:'Sweet Potato',emoji:'🍠',serving:'100g',calories:86,protein:1.6,carbs:20,fat:0.1,fiber:3,iron:0.6,calcium:30,magnesium:25,vitaminC:2.4},
  {name:'Banana',emoji:'🍌',serving:'100g',calories:89,protein:1.1,carbs:23,fat:0.3,fiber:2.6,iron:0.3,calcium:5,magnesium:27,vitaminC:8.7},
  {name:'Apple',emoji:'🍎',serving:'100g',calories:52,protein:0.3,carbs:14,fat:0.2,fiber:2.4,iron:0.1,calcium:6,magnesium:5,vitaminC:4.6},
  {name:'Brown Rice',emoji:'🍚',serving:'100g cooked',calories:111,protein:2.6,carbs:23,fat:0.9,fiber:1.8,iron:0.5,calcium:10,magnesium:43,vitaminC:0},
  {name:'Quinoa',emoji:'🌾',serving:'100g cooked',calories:120,protein:4.4,carbs:21,fat:1.9,fiber:2.8,iron:1.5,calcium:17,magnesium:64,vitaminC:0},
  {name:'Oats',emoji:'🥣',serving:'100g dry',calories:389,protein:17,carbs:66,fat:7,fiber:10.6,iron:4.7,calcium:54,magnesium:177,vitaminC:0},
  {name:'Lentils',emoji:'🫘',serving:'100g cooked',calories:116,protein:9,carbs:20,fat:0.4,fiber:7.9,iron:3.3,calcium:19,magnesium:36,vitaminC:1.5},
  {name:'Chickpeas',emoji:'🫘',serving:'100g cooked',calories:164,protein:8.9,carbs:27,fat:2.6,fiber:7.6,iron:2.9,calcium:49,magnesium:48,vitaminC:1.3},
  {name:'Tofu',emoji:'🧈',serving:'100g',calories:76,protein:8,carbs:1.9,fat:4.8,fiber:0.3,iron:5.4,calcium:350,magnesium:30,vitaminC:0.1},
  {name:'Paneer',emoji:'🧀',serving:'100g',calories:265,protein:18,carbs:3.4,fat:21,fiber:0,iron:0.5,calcium:480,magnesium:8,vitaminC:0},
  {name:'Greek Yogurt',emoji:'🥛',serving:'100g',calories:59,protein:10,carbs:3.6,fat:0.4,fiber:0,iron:0.1,calcium:111,magnesium:11,vitaminC:0},
  {name:'Egg',emoji:'🥚',serving:'1 large (50g)',calories:78,protein:6,carbs:0.6,fat:5,fiber:0,iron:0.9,calcium:25,magnesium:6,vitaminC:0},
  {name:'Almonds',emoji:'🥜',serving:'30g',calories:173,protein:6,carbs:6,fat:15,fiber:3.5,iron:1.1,calcium:76,magnesium:76,vitaminC:0},
  {name:'Pumpkin Seeds',emoji:'🎃',serving:'30g',calories:163,protein:8.5,carbs:4.2,fat:14,fiber:1.1,iron:2.9,calcium:14,magnesium:150,vitaminC:0.2},
  {name:'Flaxseeds',emoji:'🌱',serving:'1 tbsp (10g)',calories:55,protein:1.9,carbs:3,fat:4.3,fiber:2.8,iron:0.6,calcium:26,magnesium:27,vitaminC:0.1},
  {name:'Avocado',emoji:'🥑',serving:'100g',calories:160,protein:2,carbs:9,fat:15,fiber:6.7,iron:0.6,calcium:12,magnesium:29,vitaminC:10},
  {name:'Dates',emoji:'🌴',serving:'3 dates (24g)',calories:67,protein:0.4,carbs:18,fat:0.1,fiber:1.6,iron:0.2,calcium:15,magnesium:13,vitaminC:0},
  {name:'Pomegranate',emoji:'🍇',serving:'100g',calories:83,protein:1.7,carbs:19,fat:1.2,fiber:4,iron:0.3,calcium:10,magnesium:12,vitaminC:10},
  {name:'Dal Tadka',emoji:'🍲',serving:'1 bowl (200g)',calories:200,protein:11,carbs:28,fat:4,fiber:8,iron:4,calcium:60,magnesium:60,vitaminC:3},
  {name:'Rajma Chawal',emoji:'🍚',serving:'1 plate (350g)',calories:420,protein:16,carbs:75,fat:6,fiber:10,iron:4.5,calcium:90,magnesium:80,vitaminC:2},
  {name:'Palak Paneer',emoji:'🥬',serving:'1 serving (200g)',calories:280,protein:14,carbs:12,fat:18,fiber:3,iron:3.5,calcium:320,magnesium:50,vitaminC:15},
  {name:'Khichdi',emoji:'🍲',serving:'1 bowl (250g)',calories:230,protein:8,carbs:42,fat:4,fiber:4,iron:2,calcium:40,magnesium:45,vitaminC:1},
  {name:'Idli',emoji:'🍚',serving:'2 pieces (100g)',calories:130,protein:3.5,carbs:27,fat:0.5,fiber:1,iron:1,calcium:20,magnesium:18,vitaminC:0},
  {name:'Coconut Water',emoji:'🥥',serving:'240ml',calories:46,protein:1.7,carbs:9,fat:0.5,fiber:2.6,iron:0.1,calcium:57,magnesium:60,vitaminC:5},
  {name:'Turmeric Milk',emoji:'🥛',serving:'250ml',calories:140,protein:8,carbs:12,fat:6,fiber:0,iron:0.2,calcium:280,magnesium:25,vitaminC:1},
  {name:'Dark Chocolate 85%',emoji:'🍫',serving:'30g',calories:170,protein:3,carbs:13,fat:12,fiber:3.1,iron:3.4,calcium:19,magnesium:64,vitaminC:0},
  // ── US Proteins ────────────────────────────────────────────
  {name:'Chicken Breast (grilled)',emoji:'🍗',serving:'4 oz (113g)',calories:187,protein:35,carbs:0,fat:4,fiber:0,iron:1.1,calcium:14,magnesium:31,vitaminC:0},
  {name:'Ground Turkey (lean)',emoji:'🦃',serving:'4 oz (113g)',calories:160,protein:28,carbs:0,fat:5,fiber:0,iron:1.7,calcium:20,magnesium:27,vitaminC:0},
  {name:'Salmon (baked)',emoji:'🐟',serving:'4 oz (113g)',calories:233,protein:25,carbs:0,fat:14,fiber:0,iron:0.7,calcium:20,magnesium:32,vitaminC:0},
  {name:'Tuna (canned in water)',emoji:'🐟',serving:'3 oz (85g)',calories:100,protein:22,carbs:0,fat:1,fiber:0,iron:1.3,calcium:12,magnesium:28,vitaminC:0},
  {name:'Shrimp (cooked)',emoji:'🦐',serving:'3 oz (85g)',calories:84,protein:18,carbs:0,fat:1,fiber:0,iron:0.5,calcium:62,magnesium:34,vitaminC:1.9},
  {name:'Lean Beef (90% lean)',emoji:'🥩',serving:'4 oz (113g)',calories:215,protein:29,carbs:0,fat:11,fiber:0,iron:2.9,calcium:12,magnesium:26,vitaminC:0},
  {name:'Cottage Cheese (low fat)',emoji:'🧀',serving:'1/2 cup (113g)',calories:90,protein:12,carbs:5,fat:2.5,fiber:0,iron:0.2,calcium:100,magnesium:10,vitaminC:0},
  {name:'Whey Protein Shake',emoji:'🥤',serving:'1 scoop (30g)',calories:120,protein:25,carbs:3,fat:1.5,fiber:0,iron:0.5,calcium:150,magnesium:50,vitaminC:0},
  // ── US Dairy & Eggs ────────────────────────────────────────
  {name:'Whole Milk',emoji:'🥛',serving:'1 cup (240ml)',calories:149,protein:8,carbs:12,fat:8,fiber:0,iron:0,calcium:276,magnesium:24,vitaminC:0},
  {name:'2% Milk',emoji:'🥛',serving:'1 cup (240ml)',calories:122,protein:8,carbs:12,fat:5,fiber:0,iron:0,calcium:293,magnesium:27,vitaminC:0},
  {name:'Cheddar Cheese',emoji:'🧀',serving:'1 oz (28g)',calories:113,protein:7,carbs:0.4,fat:9,fiber:0,iron:0.2,calcium:200,magnesium:8,vitaminC:0},
  {name:'Mozzarella (part-skim)',emoji:'🧀',serving:'1 oz (28g)',calories:72,protein:7,carbs:1,fat:4.5,fiber:0,iron:0.1,calcium:183,magnesium:6,vitaminC:0},
  {name:'Hard Boiled Egg',emoji:'🥚',serving:'1 large (50g)',calories:78,protein:6,carbs:0.6,fat:5,fiber:0,iron:0.6,calcium:25,magnesium:5,vitaminC:0},
  {name:'Egg White',emoji:'🥚',serving:'3 whites (90g)',calories:51,protein:11,carbs:0.6,fat:0.2,fiber:0,iron:0.1,calcium:9,magnesium:11,vitaminC:0},
  // ── US Grains & Bread ──────────────────────────────────────
  {name:'Whole Wheat Bread',emoji:'🍞',serving:'1 slice (28g)',calories:69,protein:3.6,carbs:12,fat:1,fiber:1.9,iron:0.8,calcium:27,magnesium:24,vitaminC:0},
  {name:'White Bread',emoji:'🍞',serving:'1 slice (28g)',calories:79,protein:2.7,carbs:15,fat:1,fiber:0.6,iron:0.9,calcium:38,magnesium:7,vitaminC:0},
  {name:'Bagel (plain)',emoji:'🥯',serving:'1 medium (105g)',calories:270,protein:11,carbs:53,fat:1.5,fiber:2.3,iron:3.1,calcium:34,magnesium:25,vitaminC:0},
  {name:'Oatmeal (cooked)',emoji:'🥣',serving:'1 cup (240g)',calories:166,protein:6,carbs:28,fat:3.5,fiber:4,iron:2,calcium:21,magnesium:63,vitaminC:0},
  {name:'Pasta (cooked)',emoji:'🍝',serving:'1 cup (140g)',calories:220,protein:8,carbs:43,fat:1.3,fiber:2.5,iron:1.8,calcium:10,magnesium:25,vitaminC:0},
  {name:'White Rice (cooked)',emoji:'🍚',serving:'1 cup (186g)',calories:242,protein:4.4,carbs:53,fat:0.4,fiber:0.6,iron:1.9,calcium:16,magnesium:19,vitaminC:0},
  {name:'Tortilla (flour, 8")',emoji:'🌮',serving:'1 (45g)',calories:146,protein:3.9,carbs:25,fat:3.5,fiber:1.5,iron:1.5,calcium:42,magnesium:13,vitaminC:0},
  {name:'Granola Bar',emoji:'🌾',serving:'1 bar (47g)',calories:193,protein:4,carbs:29,fat:7.6,fiber:2.5,iron:1.2,calcium:40,magnesium:38,vitaminC:0.5},
  // ── US Fruits ─────────────────────────────────────────────
  {name:'Strawberries',emoji:'🍓',serving:'1 cup (152g)',calories:49,protein:1,carbs:12,fat:0.5,fiber:3,iron:0.6,calcium:23,magnesium:20,vitaminC:89},
  {name:'Blueberries',emoji:'🫐',serving:'1 cup (148g)',calories:84,protein:1.1,carbs:21,fat:0.5,fiber:3.6,iron:0.4,calcium:9,magnesium:9,vitaminC:14},
  {name:'Mango',emoji:'🥭',serving:'1 cup (165g)',calories:99,protein:1.4,carbs:25,fat:0.6,fiber:2.6,iron:0.2,calcium:18,magnesium:15,vitaminC:60},
  {name:'Orange',emoji:'🍊',serving:'1 medium (131g)',calories:62,protein:1.2,carbs:15,fat:0.2,fiber:3.1,iron:0.1,calcium:52,magnesium:13,vitaminC:70},
  {name:'Grapes (red)',emoji:'🍇',serving:'1 cup (151g)',calories:104,protein:1.1,carbs:27,fat:0.2,fiber:1.4,iron:0.5,calcium:15,magnesium:11,vitaminC:4.8},
  {name:'Watermelon',emoji:'🍉',serving:'2 cups (280g)',calories:85,protein:1.7,carbs:21,fat:0.4,fiber:1.1,iron:0.4,calcium:20,magnesium:28,vitaminC:23},
  {name:'Pineapple',emoji:'🍍',serving:'1 cup (165g)',calories:82,protein:0.9,carbs:22,fat:0.2,fiber:2.3,iron:0.5,calcium:21,magnesium:20,vitaminC:79},
  {name:'Peach',emoji:'🍑',serving:'1 medium (150g)',calories:58,protein:1.4,carbs:14,fat:0.4,fiber:2.3,iron:0.4,calcium:9,magnesium:14,vitaminC:10},
  // ── US Vegetables ─────────────────────────────────────────
  {name:'Carrots',emoji:'🥕',serving:'1 cup (128g)',calories:52,protein:1.2,carbs:12,fat:0.3,fiber:3.6,iron:0.4,calcium:42,magnesium:15,vitaminC:7.6},
  {name:'Bell Pepper (red)',emoji:'🫑',serving:'1 medium (119g)',calories:37,protein:1.2,carbs:9,fat:0.4,fiber:3.1,iron:0.5,calcium:10,magnesium:14,vitaminC:152},
  {name:'Cucumber',emoji:'🥒',serving:'1 cup sliced (119g)',calories:16,protein:0.7,carbs:3,fat:0.1,fiber:0.5,iron:0.3,calcium:19,magnesium:13,vitaminC:4.3},
  {name:'Celery',emoji:'🥬',serving:'1 cup (101g)',calories:16,protein:0.7,carbs:3,fat:0.2,fiber:1.6,iron:0.2,calcium:40,magnesium:11,vitaminC:3.1},
  {name:'Cherry Tomatoes',emoji:'🍅',serving:'1 cup (149g)',calories:27,protein:1.3,carbs:6,fat:0.3,fiber:1.8,iron:0.4,calcium:15,magnesium:15,vitaminC:25},
  {name:'Romaine Lettuce',emoji:'🥬',serving:'2 cups (94g)',calories:16,protein:1.5,carbs:2.8,fat:0.3,fiber:2,iron:0.9,calcium:33,magnesium:13,vitaminC:13},
  {name:'Corn (cooked)',emoji:'🌽',serving:'1 ear (90g)',calories:99,protein:3.4,carbs:22,fat:1.5,fiber:2.3,iron:0.7,calcium:2,magnesium:33,vitaminC:6.8},
  {name:'Edamame (shelled)',emoji:'🫘',serving:'1/2 cup (78g)',calories:94,protein:9.2,carbs:7,fat:4,fiber:3.8,iron:1.6,calcium:49,magnesium:50,vitaminC:6},
  // ── US Snacks & Spreads ────────────────────────────────────
  {name:'Peanut Butter',emoji:'🥜',serving:'2 tbsp (32g)',calories:190,protein:7,carbs:7,fat:16,fiber:2,iron:0.6,calcium:17,magnesium:49,vitaminC:0},
  {name:'Almond Butter',emoji:'🥜',serving:'2 tbsp (32g)',calories:196,protein:7,carbs:6,fat:18,fiber:3.3,iron:1.1,calcium:111,magnesium:86,vitaminC:0},
  {name:'Hummus',emoji:'🫘',serving:'2 tbsp (30g)',calories:70,protein:2,carbs:6,fat:4.5,fiber:1.4,iron:0.6,calcium:22,magnesium:7,vitaminC:0.4},
  {name:'Trail Mix (nut & raisin)',emoji:'🌰',serving:'1/4 cup (43g)',calories:173,protein:4,carbs:20,fat:9,fiber:2,iron:1.2,calcium:30,magnesium:43,vitaminC:0.5},
  {name:'Rice Cakes (plain)',emoji:'🍘',serving:'2 cakes (18g)',calories:70,protein:1.4,carbs:15,fat:0.6,fiber:0.4,iron:0.5,calcium:2,magnesium:14,vitaminC:0},
  {name:'String Cheese',emoji:'🧀',serving:'1 stick (28g)',calories:80,protein:7,carbs:1,fat:5,fiber:0,iron:0,calcium:200,magnesium:7,vitaminC:0},
  {name:'Mixed Nuts (unsalted)',emoji:'🥜',serving:'1 oz (28g)',calories:168,protein:5,carbs:7,fat:15,fiber:2,iron:0.8,calcium:32,magnesium:54,vitaminC:0.3},
  // ── US Meals ──────────────────────────────────────────────
  {name:'Grilled Chicken Salad',emoji:'🥗',serving:'1 bowl (~350g)',calories:350,protein:36,carbs:18,fat:14,fiber:5,iron:2.5,calcium:80,magnesium:45,vitaminC:25},
  {name:'Turkey Sandwich (whole wheat)',emoji:'🥪',serving:'1 sandwich',calories:360,protein:28,carbs:36,fat:10,fiber:4,iron:2.2,calcium:120,magnesium:40,vitaminC:3},
  {name:'Greek Salad',emoji:'🥗',serving:'1 bowl (~200g)',calories:180,protein:5,carbs:10,fat:14,fiber:3,iron:1,calcium:120,magnesium:22,vitaminC:20},
  {name:'Burrito Bowl (chicken)',emoji:'🌯',serving:'1 bowl (~450g)',calories:530,protein:38,carbs:60,fat:13,fiber:9,iron:4,calcium:110,magnesium:70,vitaminC:8},
  {name:'Caesar Salad w/ Chicken',emoji:'🥗',serving:'1 bowl (~300g)',calories:420,protein:30,carbs:14,fat:27,fiber:2,iron:2,calcium:150,magnesium:35,vitaminC:6},
  {name:'Veggie Stir Fry w/ Tofu',emoji:'🥘',serving:'1 plate (~350g)',calories:310,protein:16,carbs:35,fat:12,fiber:6,iron:4,calcium:180,magnesium:55,vitaminC:45},
  {name:'Spaghetti with Marinara',emoji:'🍝',serving:'1 cup pasta + sauce',calories:350,protein:12,carbs:65,fat:5,fiber:4,iron:3,calcium:50,magnesium:35,vitaminC:10},
  {name:'Cheeseburger (fast food)',emoji:'🍔',serving:'1 (170g)',calories:490,protein:25,carbs:40,fat:25,fiber:1,iron:3.5,calcium:150,magnesium:30,vitaminC:2},
  {name:'Pizza Slice (cheese)',emoji:'🍕',serving:'1 slice (107g)',calories:272,protein:12,carbs:33,fat:10,fiber:1.5,iron:2.3,calcium:188,magnesium:24,vitaminC:2},
  {name:'Veggie Burger',emoji:'🍔',serving:'1 patty (113g)',calories:209,protein:12,carbs:24,fat:8,fiber:5,iron:2.5,calcium:60,magnesium:35,vitaminC:2},
  {name:'Smoothie Bowl (mixed berry)',emoji:'🫐',serving:'1 bowl (~350g)',calories:320,protein:8,carbs:60,fat:6,fiber:7,iron:2,calcium:150,magnesium:40,vitaminC:50},
  // ── US Beverages ──────────────────────────────────────────
  {name:'Coffee (black)',emoji:'☕',serving:'1 cup (240ml)',calories:5,protein:0.3,carbs:1,fat:0,fiber:0,iron:0.1,calcium:5,magnesium:7,vitaminC:0},
  {name:'Coffee with 2% Milk',emoji:'☕',serving:'1 cup (240ml)',calories:45,protein:2,carbs:5,fat:1.5,fiber:0,iron:0,calcium:80,magnesium:10,vitaminC:0},
  {name:'Orange Juice',emoji:'🍊',serving:'1 cup (240ml)',calories:112,protein:1.7,carbs:26,fat:0.5,fiber:0.5,iron:0.5,calcium:27,magnesium:27,vitaminC:124},
  {name:'Green Smoothie',emoji:'🥤',serving:'16 oz (480ml)',calories:200,protein:5,carbs:42,fat:2,fiber:5,iron:2,calcium:80,magnesium:40,vitaminC:60},
  {name:'Almond Milk (unsweetened)',emoji:'🥛',serving:'1 cup (240ml)',calories:37,protein:1,carbs:1.5,fat:2.5,fiber:0.5,iron:0.7,calcium:451,magnesium:17,vitaminC:0},
  {name:'Protein Bar (generic)',emoji:'🍫',serving:'1 bar (60g)',calories:230,protein:20,carbs:25,fat:7,fiber:3,iron:1.5,calcium:130,magnesium:55,vitaminC:0},
  {name:'Kombucha',emoji:'🧃',serving:'8 oz (240ml)',calories:30,protein:0,carbs:8,fat:0,fiber:0,iron:0.2,calcium:8,magnesium:5,vitaminC:0}
];