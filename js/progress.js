// ══════════════════════════════════════════════════════
// CYCLE PAGE
// ══════════════════════════════════════════════════════
async function refreshCycle(){
  APP.profile = await fsGet('profile','profile');
  if(!APP.profile) return;
  const p = APP.profile;
  const phase = getCurrentPhase(p);
  const pi = PHASE_INFO[phase.name];

  // Phase banner
  const banner = document.getElementById('cycle-phase-banner');
  banner.className = 'phase-banner '+phase.name;
  document.getElementById('cycle-phase-name').textContent = pi.emoji+' '+pi.label;
  document.getElementById('cycle-phase-desc').textContent = pi.desc;
  document.getElementById('cycle-phase-day').textContent = 'Day '+phase.day;
  const daysUntil = phase.cycleLength - phase.day;
  document.getElementById('cycle-next-period').textContent = 'Period in ~'+daysUntil+' days';
  document.getElementById('cycle-phase-detail').textContent = pi.detail;

  // Calendar
  initCal('cycle-cal','cycle-cal-label','cycle-cal-grid',null,null);
  renderCycleCalendar();

  // Predictions
  renderPredictions(p);

  // Load today's symptoms
  const today = APP.today;
  const sym = await fsGet('symptom_logs',today)||{};
  if(sym.cramps!=null) setCard('sym-cramps',String(sym.cramps));
  if(sym.bloating!=null) setCard('sym-bloating',String(sym.bloating));
  if(sym.flow) setCard('sym-flow',sym.flow);
  if(sym.mood) setCard('sym-mood',String(sym.mood));
  if(sym.notes) document.getElementById('sym-notes').value = sym.notes||'';
}

function renderCycleCalendar(){
  const p = APP.profile;
  if(!p||!p.lastPeriodDate) return;
  const state = calStates['cycle-cal'];
  if(!state) return;
  const {year, month} = state;
  const gridEl = document.getElementById('cycle-cal-grid');
  const labelEl = document.getElementById('cycle-cal-label');
  if(!gridEl||!labelEl) return;
  labelEl.textContent = new Date(year,month,1).toLocaleDateString('en-US',{month:'long',year:'numeric'});
  const firstDay = new Date(year,month,1).getDay();
  const daysInMonth = new Date(year,month+1,0).getDate();
  const today = new Date(); today.setHours(12,0,0,0);
  const cl = p.cycleLength||28;
  const pd = p.periodDuration||4;
  const lp = parseDate(p.lastPeriodDate);

  function getDayType(dateStr){
    const dt = parseDate(dateStr);
    const diff = Math.floor((dt-lp)/86400000);
    const cycleDay = ((diff%cl)+cl)%cl+1;
    const isActualPeriod = diff>=0 && diff < pd;
    const cycles = Math.ceil(90/cl)+1;
    let predicted = false;
    for(let i=1;i<=cycles;i++){
      const periodStart = diff - (diff%cl);
      const nextStart = Math.floor(diff/cl+i)*cl;
      if(diff>=nextStart && diff<nextStart+pd){ predicted=true; break; }
    }
    const cycleDay2 = ((diff%cl)+cl)%cl+1;
    if(diff>=0&&diff<pd) return 'period';
    if(cycleDay2===14||cycleDay2===15||cycleDay2===16) return 'ovulation';
    // predicted period
    const daysSinceLast = diff%cl;
    if(daysSinceLast===0&&diff>0) return 'predicted';
    if(diff>0&&diff%cl<pd&&diff%cl>=0&&diff>0) return 'predicted';
    return 'normal';
  }

  let html = '';
  for(let i=0;i<firstDay;i++) html += '<div></div>';
  for(let d=1;d<=daysInMonth;d++){
    const ds = year+'-'+String(month+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
    const dt = parseDate(ds);
    let cls = 'cal-day-btn';
    if(dt.toDateString()===today.toDateString()) cls+=' today';
    const type = getDayType(ds);
    if(type==='period') cls+=' period';
    else if(type==='predicted') cls+=' predicted';
    else if(type==='ovulation') cls+=' ovulation';
    html += `<button class="${cls}">${d}</button>`;
  }
  gridEl.innerHTML = html;
}

function renderPredictions(p){
  const el = document.getElementById('cycle-predictions');
  if(!el||!p.lastPeriodDate) return;
  const cl = p.cycleLength||28;
  const pd = p.periodDuration||4;
  const preds = [];
  for(let i=1;i<=3;i++){
    const start = addDays(p.lastPeriodDate, cl*i);
    const end   = addDays(start, pd-1);
    preds.push({start, end, cycle:i});
  }
  const ovDate = addDays(p.lastPeriodDate, cl+14);
  el.innerHTML = `
    <div style="margin-bottom:12px">
      <div style="font-size:13px;font-weight:700;margin-bottom:8px">Upcoming Periods</div>
      ${preds.map(pr=>`
        <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border);font-size:13px">
          <span>${formatDateDisplay(pr.start)} → ${formatDateDisplay(pr.end)}</span>
          <span class="badge badge-primary">Cycle ${pr.cycle}</span>
        </div>`).join('')}
    </div>
    <div>
      <div style="font-size:13px;font-weight:700;margin-bottom:4px">Next Ovulation (estimated)</div>
      <div style="font-size:13px;color:var(--warning);font-weight:600">🟡 ${formatDateDisplay(ovDate)} (~Day 14)</div>
    </div>`;
}

async function saveSymptoms(){
  const today = APP.today;
  const sym = {
    cramps:   parseInt(getCard('sym-cramps')||'0'),
    bloating: parseInt(getCard('sym-bloating')||'0'),
    flow:     getCard('sym-flow')||'none',
    mood:     parseInt(getCard('sym-mood')||'3'),
    notes:    document.getElementById('sym-notes').value,
    date:     today
  };
  await fsSet('symptom_logs',today,sym);
  showToast('Symptoms saved ✓','success');
}

async function savePeriodLog(){
  const date = document.getElementById('period-start-input').value;
  if(!date){ showToast('Select a date','error'); return; }
  APP.profile.lastPeriodDate = date;
  await fsSet('profile','profile', APP.profile);
  await fsSet('period_logs',date,{startDate:date,loggedAt:new Date().toISOString()});
  closeModal('log-period-modal');
  showToast('Period logged! Cycle updated.','success');
  refreshCycle();
}

// ══════════════════════════════════════════════════════
// PROGRESS PAGE
// ══════════════════════════════════════════════════════
async function refreshProgress(){
  APP.profile = await fsGet('profile','profile');
  if(!APP.profile) return;
  const p = APP.profile;
  const bmi = calcBMI(p);
  const cat = bmiCategory(bmi);
  document.getElementById('bmi-value').textContent = bmi||'—';
  document.getElementById('bmi-category').textContent = cat.label;
  document.getElementById('bmi-category').style.color = cat.color;
  document.getElementById('bmi-range').textContent = 'Healthy range for your height: '+Math.round(18.5*Math.pow((p.height||165)/100,2)*2.2046)+'–'+Math.round(24.9*Math.pow((p.height||165)/100,2)*2.2046)+' lbs';
  drawBMIGauge(bmi);
  await drawWeightChart();
  await drawCalorieChart();
  await drawWorkoutCaloriesChart();
  await renderMeasurements();
  await renderWorkoutStats();
  await renderProgressPhotos();
}

async function drawWeightChart(){
  const canvas = document.getElementById('weight-chart');
  const empty  = document.getElementById('weight-chart-empty');
  if(!canvas) return;
  const logs = await fsGetAll('weight_logs');
  if(!logs.length){ canvas.style.display='none'; if(empty) empty.style.display='block'; return; }
  canvas.style.display='block'; if(empty) empty.style.display='none';
  logs.sort((a,b)=>a.id.localeCompare(b.id));
  const last30 = logs.slice(-30);
  drawLineChart(canvas, last30.map(l=>l.id.slice(5)), last30.map(l=>l.weight), 'Weight (lbs)', '#C2185B');
  // Change label
  if(last30.length>=2){
    const change = (last30[last30.length-1].weight - last30[0].weight).toFixed(1);
    const el = document.getElementById('weight-change-label');
    if(el) el.textContent = (change>0?'+':'')+change+' lbs in '+last30.length+' logs';
  }
}

async function drawWorkoutCaloriesChart(){
  const canvas = document.getElementById('workout-cal-chart');
  const empty  = document.getElementById('workout-cal-chart-empty');
  if(!canvas) return;
  const labels=[], values=[];
  let totalWeek = 0;
  for(let i=6;i>=0;i--){
    const d = addDays(APP.today,-i);
    const log = await fsGet('workout_logs',d)||{};
    const cal = log.caloriesBurned||0;
    labels.push(d.slice(5)); values.push(cal);
    totalWeek += cal;
  }
  const hasData = values.some(v=>v>0);
  if(!hasData){ canvas.style.display='none'; if(empty) empty.style.display='block'; return; }
  canvas.style.display='block'; if(empty) empty.style.display='none';
  const el = document.getElementById('workout-cal-label');
  if(el) el.textContent = totalWeek > 0 ? '🔥 '+totalWeek+' kcal this week' : '';
  drawWorkoutBarChart(canvas, labels, values);
}

function drawWorkoutBarChart(canvas, labels, values){
  const ctx = canvas.getContext('2d');
  const W = canvas.offsetWidth||600; const H=160;
  canvas.width=W; canvas.height=H;
  const pad={t:10,r:10,b:30,l:50};
  const w=W-pad.l-pad.r, h=H-pad.t-pad.b;
  const maxV = Math.max(...values, 100);
  ctx.clearRect(0,0,W,H);
  const bw = Math.max(8, w/labels.length*0.6);
  labels.forEach((l,i)=>{
    const x=pad.l+w*(i+0.5)/labels.length - bw/2;
    const bh=Math.max(2,h*(values[i]/maxV));
    const y=pad.t+h-bh;
    const grad = ctx.createLinearGradient(x,y,x,y+bh);
    grad.addColorStop(0,'#E91E8C'); grad.addColorStop(1,'#C2185B');
    ctx.fillStyle = values[i]>0 ? grad : '#E2E8F0';
    ctx.fillRect(x,y,bw,bh);
    if(values[i]>0){
      ctx.fillStyle='#C2185B'; ctx.font='bold 9px Inter'; ctx.textAlign='center';
      ctx.fillText(values[i],x+bw/2,y-3);
    }
    ctx.fillStyle='#94A3B8'; ctx.font='10px Inter'; ctx.textAlign='center';
    ctx.fillText(l,x+bw/2,H-5);
  });
  ctx.fillStyle='#94A3B8'; ctx.textAlign='right'; ctx.font='10px Inter';
  for(let i=0;i<=4;i++){
    const yv=maxV*i/4;
    const yp=pad.t+h*(1-i/4);
    ctx.fillText(Math.round(yv),pad.l-4,yp+4);
  }
}

async function drawCalorieChart(){
  const canvas = document.getElementById('calorie-chart');
  const empty  = document.getElementById('calorie-chart-empty');
  if(!canvas) return;
  const tdee = calcTDEE(APP.profile);
  const labels=[], values=[], targets=[];
  for(let i=6;i>=0;i--){
    const d = addDays(APP.today,-i);
    const log = await fsGet('food_logs',d)||{};
    const cal = sumFoodLog(log);
    labels.push(d.slice(5)); values.push(cal); targets.push(tdee);
  }
  const hasData = values.some(v=>v>0);
  if(!hasData){ canvas.style.display='none'; if(empty) empty.style.display='block'; return; }
  canvas.style.display='block'; if(empty) empty.style.display='none';
  drawBarChart(canvas, labels, values, targets, tdee);
}

function drawLineChart(canvas, labels, data, label, color){
  const ctx = canvas.getContext('2d');
  const W = canvas.offsetWidth||600;
  const H = 160;
  canvas.width=W; canvas.height=H;
  const pad={t:20,r:20,b:30,l:50};
  const w=W-pad.l-pad.r, h=H-pad.t-pad.b;
  const min=Math.min(...data)-2, max=Math.max(...data)+2;
  ctx.clearRect(0,0,W,H);
  // Grid
  ctx.strokeStyle='#E2E8F0'; ctx.lineWidth=1;
  for(let i=0;i<=4;i++){
    const y=pad.t+h*(1-i/4);
    ctx.beginPath(); ctx.moveTo(pad.l,y); ctx.lineTo(pad.l+w,y); ctx.stroke();
    ctx.fillStyle='#94A3B8'; ctx.font='11px Inter';
    ctx.fillText((min+(max-min)*i/4).toFixed(1),4,y+4);
  }
  // Line
  ctx.strokeStyle=color; ctx.lineWidth=2.5; ctx.lineJoin='round';
  ctx.beginPath();
  data.forEach((v,i)=>{
    const x=pad.l+w*i/(data.length-1)||pad.l;
    const y=pad.t+h*(1-(v-min)/(max-min));
    i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
  });
  ctx.stroke();
  // Dots
  ctx.fillStyle=color;
  data.forEach((v,i)=>{
    const x=pad.l+w*(data.length>1?i/(data.length-1):0.5);
    const y=pad.t+h*(1-(v-min)/(max-min));
    ctx.beginPath(); ctx.arc(x,y,4,0,Math.PI*2); ctx.fill();
  });
  // X labels
  ctx.fillStyle='#94A3B8'; ctx.font='10px Inter'; ctx.textAlign='center';
  labels.forEach((l,i)=>{
    if(i%(Math.ceil(labels.length/6))===0||i===labels.length-1){
      const x=pad.l+w*(labels.length>1?i/(labels.length-1):0.5);
      ctx.fillText(l,x,H-5);
    }
  });
}

function drawBarChart(canvas, labels, values, targets, tdee){
  const ctx = canvas.getContext('2d');
  const W = canvas.offsetWidth||600; const H=160;
  canvas.width=W; canvas.height=H;
  const pad={t:10,r:10,b:30,l:50};
  const w=W-pad.l-pad.r, h=H-pad.t-pad.b;
  const maxV = Math.max(...values,...[tdee*1.2]);
  ctx.clearRect(0,0,W,H);
  // Target line
  const ty = pad.t+h*(1-tdee/maxV);
  ctx.strokeStyle='#F59E0B'; ctx.setLineDash([5,4]); ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(pad.l,ty); ctx.lineTo(pad.l+w,ty); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle='#F59E0B'; ctx.font='10px Inter'; ctx.fillText('Goal',pad.l+w+2,ty+4);
  // Bars
  const bw = Math.max(8, w/labels.length*0.6);
  labels.forEach((l,i)=>{
    const x=pad.l+w*(i+0.5)/labels.length - bw/2;
    const bh=Math.max(2,h*(values[i]/maxV));
    const y=pad.t+h-bh;
    ctx.fillStyle = values[i]>tdee*1.1?'#EF4444':values[i]>tdee*0.7?'#C2185B':'#94A3B8';
    ctx.fillRect(x,y,bw,bh);
    ctx.fillStyle='#94A3B8'; ctx.font='10px Inter'; ctx.textAlign='center';
    ctx.fillText(l,x+bw/2,H-5);
  });
  // Y axis
  ctx.fillStyle='#94A3B8'; ctx.textAlign='right'; ctx.font='10px Inter';
  for(let i=0;i<=4;i++){
    const yv=maxV*i/4;
    const yp=pad.t+h*(1-i/4);
    ctx.fillText(Math.round(yv),pad.l-4,yp+4);
  }
}

function drawBMIGauge(bmi){
  const canvas = document.getElementById('bmi-gauge');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const W=200,H=110; canvas.width=W; canvas.height=H;
  const cx=W/2, cy=H-10, r=80;
  // Background arc segments
  const segments=[{from:Math.PI,to:Math.PI*1.27,color:'#93C5FD'},{from:Math.PI*1.27,to:Math.PI*1.54,color:'#86EFAC'},{from:Math.PI*1.54,to:Math.PI*1.73,color:'#FCD34D'},{from:Math.PI*1.73,to:Math.PI*2,color:'#FCA5A5'}];
  segments.forEach(s=>{ ctx.beginPath(); ctx.arc(cx,cy,r,s.from,s.to); ctx.arc(cx,cy,r-18,s.to,s.from,true); ctx.closePath(); ctx.fillStyle=s.color; ctx.fill(); });
  // Needle
  if(bmi){
    const clamp=Math.min(40,Math.max(15,bmi));
    const angle=Math.PI+(clamp-15)/25*Math.PI;
    ctx.save(); ctx.translate(cx,cy); ctx.rotate(angle);
    ctx.fillStyle='#1E293B';
    ctx.beginPath(); ctx.moveTo(0,-r+20); ctx.lineTo(-3,0); ctx.lineTo(3,0); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx,cy,6,0,Math.PI*2); ctx.fillStyle='#1E293B'; ctx.fill();
  }
}

async function saveWeight(){
  const val = parseFloat(document.getElementById('weight-input-modal').value);
  const date = document.getElementById('weight-date-modal').value||APP.today;
  if(!val||isNaN(val)){ showToast('Enter a valid weight','error'); return; }
  await fsSet('weight_logs',date,{weight:val,date,loggedAt:new Date().toISOString()});
  // Update profile weight
  if(APP.profile){ APP.profile.weight=val; await fsSet('profile','profile',APP.profile); }
  closeModal('log-weight-modal');
  showToast('Weight logged: '+val+' lbs','success');
  refreshProgress();
}

async function saveMeasurements(){
  const date = document.getElementById('meas-date').value||APP.today;
  const meas = {
    waist:  parseFloat(document.getElementById('meas-waist').value)||null,
    hips:   parseFloat(document.getElementById('meas-hips').value)||null,
    chest:  parseFloat(document.getElementById('meas-chest').value)||null,
    arms:   parseFloat(document.getElementById('meas-arms').value)||null,
    thighs: parseFloat(document.getElementById('meas-thighs').value)||null,
    date, loggedAt: new Date().toISOString()
  };
  await fsSet('measurements',date,meas);
  closeModal('measurements-modal');
  showToast('Measurements saved','success');
  renderMeasurements();
}

async function renderMeasurements(){
  const el = document.getElementById('measurements-display');
  if(!el) return;
  const logs = await fsGetAll('measurements');
  if(!logs.length){ el.innerHTML='<div class="empty-state"><div class="empty-state-icon">📏</div><div class="empty-state-text">Log measurements to track your body composition</div></div>'; return; }
  logs.sort((a,b)=>b.id.localeCompare(a.id));
  const latest = logs[0];
  const prev   = logs[1];
  const fields = [{k:'waist',l:'Waist'},{k:'hips',l:'Hips'},{k:'chest',l:'Chest'},{k:'arms',l:'Arms'},{k:'thighs',l:'Thighs'}];
  el.innerHTML = `<div style="font-size:12px;color:var(--muted);margin-bottom:10px">Last logged: ${formatDateDisplay(latest.id)}</div>
    <div class="form-row">${fields.map(f=>{
      const val = latest[f.k]; if(!val) return '';
      const prevVal = prev?.[f.k];
      const diff = prevVal ? (val-prevVal).toFixed(1) : null;
      return `<div style="background:var(--bg);padding:12px;border-radius:10px">
        <div style="font-size:12px;color:var(--muted)">${f.l}</div>
        <div style="font-size:18px;font-weight:700">${val} cm</div>
        ${diff?`<div style="font-size:11px;color:${parseFloat(diff)<=0?'var(--success)':'var(--danger)'}">${diff>0?'+':''}${diff} cm</div>`:''}
      </div>`;
    }).join('')}</div>`;
}

async function renderWorkoutStats(){
  const el = document.getElementById('workout-stats-display');
  if(!el) return;
  const logs = await fsGetAll('workout_logs');
  const thisMonth = logs.filter(l=>l.id&&l.id.startsWith(APP.today.slice(0,7)));
  const completed = thisMonth.filter(l=>l.completed).length;
  const totalKcal = logs.reduce((s,l)=>s+(l.caloriesBurned||0),0);
  const monthKcal = thisMonth.reduce((s,l)=>s+(l.caloriesBurned||0),0);
  const totalMins = logs.reduce((s,l)=>s+(l.durationMinutes||0),0);
  const totalExercises = logs.reduce((s,l)=>s+(l.exercises?.length||0),0);
  el.innerHTML = [
    {label:'Workouts This Month',value:completed},
    {label:'kcal Burned This Month',value:monthKcal>0?monthKcal+'🔥':'—'},
    {label:'Total kcal All Time',value:totalKcal>0?totalKcal+'🔥':'—'},
    {label:'Total Time (min)',value:totalMins>0?totalMins:'—'},
    {label:'Total Exercises Done',value:totalExercises>0?totalExercises:'—'},
    {label:'Fitness Level',value:APP.profile?.fitnessLevel||'—'}
  ].map(s=>`<div class="stat-card"><div class="stat-value" style="font-size:20px">${s.value}</div><div class="stat-label">${s.label}</div></div>`).join('');
}

async function renderProgressPhotos(){
  const grid = document.getElementById('progress-photo-grid');
  const empty = document.getElementById('photo-empty');
  if(!grid) return;
  const photos = await fsGetAll('progress_photos');
  if(!photos.length){ grid.innerHTML=''; if(empty) empty.style.display='block'; return; }
  if(empty) empty.style.display='none';
  photos.sort((a,b)=>b.id.localeCompare(a.id));
  grid.innerHTML = photos.slice(0,12).map(ph=>`
    <div class="photo-item">
      <img src="${ph.dataUrl}" alt="Progress ${ph.id}">
      <div style="position:absolute;bottom:0;left:0;right:0;background:rgba(0,0,0,.5);color:white;font-size:10px;padding:3px 6px">${formatDateDisplay(ph.id)}</div>
      <button class="photo-delete" onclick="deletePhoto('${ph.id}')">✕</button>
    </div>`).join('');
}

async function addProgressPhoto(input){
  const file = input.files?.[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = async(e)=>{
    await fsSet('progress_photos',APP.today,{dataUrl:e.target.result, date:APP.today, loggedAt:new Date().toISOString()});
    showToast('Photo added!','success');
    renderProgressPhotos();
  };
  reader.readAsDataURL(file);
}

async function deletePhoto(id){
  if(!confirm('Delete this photo?')) return;
  await fsDel('progress_photos',id);
  renderProgressPhotos();
}