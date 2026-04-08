// ══════════════════════════════════════════════════════
// FOOD SEARCH (Open Food Facts — free, no API key needed)
// ══════════════════════════════════════════════════════
let selectedFood = null;
let searchTimer = null;

function searchFoodLocal(query){
  const q = query.toLowerCase();
  return FOOD_DB.filter(f => f.name.toLowerCase().includes(q)).slice(0, 8);
}

async function searchFood(query){
  clearTimeout(searchTimer);
  const results = document.getElementById('food-search-results');
  if(!query||query.length<2){ if(results) results.classList.remove('open'); return; }

  // Show local results immediately while API loads
  const localMatches = searchFoodLocal(query);
  if(localMatches.length) renderFoodResultsLocal(localMatches);

  searchTimer = setTimeout(async()=>{
    try {
      const url = `https://world.openfoodfacts.org/cgi/search.pl?action=process&search_terms=${encodeURIComponent(query)}&json=1&page_size=10&fields=product_name,nutriments,serving_size`;
      const res = await fetch(url, {signal: AbortSignal.timeout(7000)});
      if(!res.ok) throw new Error('API error');
      const data = await res.json();
      const products = (data.products||[]).filter(p => p.product_name && p.product_name.trim());
      if(products.length){
        renderFoodResultsOFF(products);
      } else {
        const local = searchFoodLocal(query);
        if(local.length) renderFoodResultsLocal(local);
        else {
          const el = document.getElementById('food-search-results');
          if(el){ el.innerHTML='<div style="padding:12px;color:var(--muted);font-size:13px">No results found. Try a different search.</div>'; el.classList.add('open'); }
        }
      }
    } catch(e){
      // Network error or timeout — use local DB
      const local = searchFoodLocal(query);
      if(local.length) renderFoodResultsLocal(local);
    }
  }, 400);
}

function renderFoodResults(foods){
  const el = document.getElementById('food-search-results');
  if(!el) return;
  if(!foods.length){ el.classList.remove('open'); return; } // let local results stay if already shown
  el.innerHTML = foods.map(f=>{
    const nutrients = f.foodNutrients||[];
    const cal = nutrients.find(n=>n.nutrientId===1008||n.nutrientName?.includes('Energy'))?.value||0;
    const prot = nutrients.find(n=>n.nutrientId===1003||n.nutrientName?.includes('Protein'))?.value||0;
    const carb = nutrients.find(n=>n.nutrientId===1005||n.nutrientName?.includes('Carbohydrate'))?.value||0;
    const fat  = nutrients.find(n=>n.nutrientId===1004||n.nutrientName?.includes('Total lipid'))?.value||0;
    const iron = nutrients.find(n=>n.nutrientId===1089||n.nutrientName?.includes('Iron'))?.value||0;
    const calc = nutrients.find(n=>n.nutrientId===1087||n.nutrientName?.includes('Calcium'))?.value||0;
    const mag  = nutrients.find(n=>n.nutrientId===1090||n.nutrientName?.includes('Magnesium'))?.value||0;
    const vitC = nutrients.find(n=>n.nutrientId===1162||n.nutrientName?.includes('Vitamin C'))?.value||0;
    const fiber= nutrients.find(n=>n.nutrientId===1079||n.nutrientName?.includes('Fiber'))?.value||0;
    const foodObj = {
      name:f.description, fdcId:f.fdcId,
      calories:Math.round(cal), protein:parseFloat(prot.toFixed(1)),
      carbs:parseFloat(carb.toFixed(1)), fat:parseFloat(fat.toFixed(1)),
      fiber:parseFloat(fiber.toFixed(1)), iron:parseFloat(iron.toFixed(2)),
      calcium:Math.round(calc), magnesium:Math.round(mag), vitaminC:parseFloat(vitC.toFixed(1)),
      serving:'100g'
    };
    const encoded = encodeURIComponent(JSON.stringify(foodObj));
    return `<div class="search-result-item" onclick="selectFoodItem('${encoded}')">
      <span class="search-result-name">${f.description.substring(0,50)}</span>
      <span class="search-result-cal">${Math.round(cal)} kcal/100g</span>
    </div>`;
  }).join('');
  el.classList.add('open');
}

function renderFoodResultsOFF(products){
  const el = document.getElementById('food-search-results');
  if(!el) return;
  const items = products.map(p => {
    const n = p.nutriments || {};
    const cal  = Math.round(n['energy-kcal_100g'] || n['energy_100g']/4.184 || 0);
    const prot = parseFloat((n['proteins_100g']||0).toFixed(1));
    const carb = parseFloat((n['carbohydrates_100g']||0).toFixed(1));
    const fat  = parseFloat((n['fat_100g']||0).toFixed(1));
    const fiber= parseFloat((n['fiber_100g']||0).toFixed(1));
    const iron = parseFloat((n['iron_100g']||0).toFixed(2));
    const calc = Math.round(n['calcium_100g']||0);
    const mag  = Math.round(n['magnesium_100g']||0);
    const vitC = parseFloat((n['vitamin-c_100g']||0).toFixed(1));
    const name = p.product_name.substring(0,60);
    const foodObj = {
      name, calories:cal, protein:prot, carbs:carb, fat:fat,
      fiber:fiber, iron:iron, calcium:calc, magnesium:mag, vitaminC:vitC,
      serving:'100g'
    };
    const encoded = encodeURIComponent(JSON.stringify(foodObj));
    return `<div class="search-result-item" onclick="selectFoodItem('${encoded}')">
      <span class="search-result-name">${name}</span>
      <span class="search-result-cal">${cal} kcal/100g</span>
    </div>`;
  }).join('');
  el.innerHTML = items;
  el.classList.add('open');
}

function renderFoodResultsLocal(foods){
  const el = document.getElementById('food-search-results');
  if(!el) return;
  if(!foods.length){ el.innerHTML='<div style="padding:12px;color:var(--muted);font-size:13px">No results found. Try a different search.</div>'; el.classList.add('open'); return; }
  el.innerHTML = foods.map(f=>{
    const encoded = encodeURIComponent(JSON.stringify(f));
    return `<div class="search-result-item" onclick="selectFoodItem('${encoded}')">
      <span class="search-result-name">${f.emoji||''} ${f.name}</span>
      <span class="search-result-cal">${f.calories} kcal/${f.serving}</span>
    </div>`;
  }).join('');
  el.classList.add('open');
}

function selectFoodItem(encoded){
  try {
    selectedFood = JSON.parse(decodeURIComponent(encoded));
    const preview = document.getElementById('food-selected-preview');
    if(preview){
      document.getElementById('food-preview-name').textContent = selectedFood.name;
      document.getElementById('food-preview-macros').textContent =
        `${selectedFood.calories} kcal · P: ${selectedFood.protein}g · C: ${selectedFood.carbs}g · F: ${selectedFood.fat}g · Fiber: ${selectedFood.fiber}g (per 100g)`;
      preview.style.display = 'block';
    }
    const results = document.getElementById('food-search-results');
    if(results) results.classList.remove('open');
    const input = document.getElementById('food-search-input');
    if(input) input.value = selectedFood.name;
  } catch(e){ console.error(e); }
}

async function addSelectedFood(){
  if(!selectedFood){ showToast('Select a food first','error'); return; }
  const meal = document.getElementById('food-meal-select').value;
  const servings = parseFloat(document.getElementById('food-servings').value)||1;
  const multiplier = servings; // per 100g already, so 1 serving = user-defined qty

  const item = {
    name: selectedFood.name,
    calories: Math.round(selectedFood.calories * multiplier),
    protein:  parseFloat((selectedFood.protein * multiplier).toFixed(1)),
    carbs:    parseFloat((selectedFood.carbs * multiplier).toFixed(1)),
    fat:      parseFloat((selectedFood.fat * multiplier).toFixed(1)),
    fiber:    parseFloat((selectedFood.fiber * multiplier).toFixed(1)),
    iron:     parseFloat(((selectedFood.iron||0) * multiplier).toFixed(2)),
    calcium:  Math.round((selectedFood.calcium||0) * multiplier),
    magnesium:Math.round((selectedFood.magnesium||0) * multiplier),
    vitaminC: parseFloat(((selectedFood.vitaminC||0) * multiplier).toFixed(1)),
    serving:  (multiplier*100)+'g',
    addedAt:  new Date().toISOString()
  };

  const today = APP.today;
  const log = await fsGet('food_logs', today) || {};
  if(!log[meal]) log[meal] = [];
  log[meal].push(item);
  await fsSet('food_logs', today, log);

  selectedFood = null;
  document.getElementById('food-search-input').value = '';
  document.getElementById('food-selected-preview').style.display = 'none';
  showToast(item.name+' added to '+MEAL_LABELS[meal],'success');
  refreshNutrition();
}

// Close search on outside click
document.addEventListener('click',e=>{
  const res = document.getElementById('food-search-results');
  if(res && !e.target.closest('.search-wrap')) res.classList.remove('open');
});

// ══════════════════════════════════════════════════════
// NUTRITION PAGE
// ══════════════════════════════════════════════════════
async function refreshNutrition(){
  APP.profile = await fsGet('profile','profile');
  if(!APP.profile) return;
  const p = APP.profile;
  const today = APP.today;
  const phase = getCurrentPhase(p);
  const tdee = calcTDEE(p);
  const macroTargets = calcMacros(tdee, p.goal);

  document.getElementById('nutrition-date').textContent = new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
  document.getElementById('nutr-phase-note').textContent = PHASE_INFO[phase.name].emoji+' '+PHASE_INFO[phase.name].label;

  const log = await fsGet('food_logs', today) || {};
  const eaten = sumFoodLog(log);
  const macros = sumMacros(log);

  // Calorie ring
  document.getElementById('nutr-cal-eaten').textContent = eaten;
  document.getElementById('nutr-cal-goal').textContent = tdee;
  document.getElementById('nutr-cal-goal2').textContent = tdee+' kcal';
  const remaining = Math.max(0, tdee - eaten);
  document.getElementById('nutr-remaining').textContent = remaining+' kcal left';
  const pct = Math.min(100, Math.round((eaten/tdee)*100));
  document.getElementById('nutr-cal-bar').style.width = pct+'%';
  // Ring animation
  const ring = document.getElementById('cal-ring');
  if(ring){ const offset = 276.5*(1-pct/100); ring.style.strokeDashoffset = offset; }

  // Macros
  document.getElementById('nutr-protein').textContent = macros.protein;
  document.getElementById('nutr-carbs').textContent   = macros.carbs;
  document.getElementById('nutr-fat').textContent     = macros.fat;
  document.getElementById('nutr-fiber').textContent   = macros.fiber;

  // Micronutrients
  const pi = PHASE_INFO[phase.name];
  document.getElementById('nutr-micro-phase').textContent = 'Focus for '+pi.label;
  const microData = [
    {name:'Iron',unit:'mg',eaten:macros.iron,target:18,key:'iron'},
    {name:'Calcium',unit:'mg',eaten:macros.calcium,target:1000,key:'calcium'},
    {name:'Magnesium',unit:'mg',eaten:macros.magnesium,target:310,key:'magnesium'},
    {name:'Vitamin C',unit:'mg',eaten:macros.vitaminC,target:75,key:'vitaminC'},
    {name:'Protein',unit:'g',eaten:macros.protein,target:macroTargets.protein,key:'protein'},
    {name:'Fiber',unit:'g',eaten:macros.fiber,target:25,key:'fiber'}
  ];
  const microTable = document.getElementById('micro-table');
  if(microTable){
    microTable.innerHTML = microData.map(m=>{
      const pct2 = Math.min(100, Math.round((m.eaten/m.target)*100));
      const color = pct2>=80?'var(--success)':pct2>=50?'var(--warning)':'var(--danger)';
      return `<tr>
        <td class="micro-name">${pi.keyNutrients.includes(m.name)?'⭐ ':''}<strong>${m.name}</strong></td>
        <td class="micro-val">${m.eaten} / ${m.target}${m.unit}</td>
        <td class="micro-bar-cell"><div class="progress-bar-wrap" style="height:6px"><div class="progress-bar-fill" style="width:${pct2}%;background:${color}"></div></div></td>
      </tr>`;
    }).join('');
  }

  // Food log by meal
  renderFoodLogSections(log);

  // Phase suggestions
  renderPhaseFoodSuggestions(phase);

  // Water
  const water = await fsGet('water_logs',today)||{glasses:0};
  renderWater(water.glasses||0);

  // Weekly calorie chart
  await drawNutritionWeeklyChart(tdee);
}

async function drawNutritionWeeklyChart(tdee){
  const canvas = document.getElementById('nutr-weekly-chart');
  const empty  = document.getElementById('nutr-weekly-empty');
  if(!canvas) return;
  const labels=[], consumed=[], burned=[], targets=[];
  let totalConsumed=0, totalBurned=0;
  for(let i=6;i>=0;i--){
    const d = addDays(APP.today,-i);
    const foodLog = await fsGet('food_logs',d)||{};
    const workoutLog = await fsGet('workout_logs',d)||{};
    const cal = sumFoodLog(foodLog);
    const kcalBurned = workoutLog.caloriesBurned||0;
    labels.push(d.slice(5)); consumed.push(cal); burned.push(kcalBurned); targets.push(tdee);
    totalConsumed += cal; totalBurned += kcalBurned;
  }
  const hasData = consumed.some(v=>v>0) || burned.some(v=>v>0);
  if(!hasData){ canvas.style.display='none'; if(empty) empty.style.display='block'; return; }
  canvas.style.display='block'; if(empty) empty.style.display='none';
  const el = document.getElementById('nutr-weekly-label');
  if(el) el.textContent = `${totalConsumed} kcal eaten · ${totalBurned} kcal burned this week`;
  drawDualBarChart(canvas, labels, consumed, burned, targets, tdee);
}

function drawDualBarChart(canvas, labels, consumed, burned, targets, tdee){
  const ctx = canvas.getContext('2d');
  const W = canvas.offsetWidth||600; const H=140;
  canvas.width=W; canvas.height=H;
  const pad={t:10,r:10,b:30,l:50};
  const w=W-pad.l-pad.r, h=H-pad.t-pad.b;
  const maxV = Math.max(...consumed,...burned, tdee*1.15, 200);
  ctx.clearRect(0,0,W,H);
  // Target line
  const ty = pad.t+h*(1-tdee/maxV);
  ctx.strokeStyle='#F59E0B'; ctx.setLineDash([4,3]); ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(pad.l,ty); ctx.lineTo(pad.l+w,ty); ctx.stroke();
  ctx.setLineDash([]);
  // Bars — two per day
  const groupW = w / labels.length;
  const barW = Math.max(5, groupW * 0.35);
  labels.forEach((l,i)=>{
    const gx = pad.l + w*(i+0.5)/labels.length;
    // Consumed bar
    const bh1 = Math.max(1,h*(consumed[i]/maxV));
    const y1 = pad.t+h-bh1;
    ctx.fillStyle='#E53935';
    ctx.fillRect(gx-barW-1, y1, barW, bh1);
    // Burned bar (greenish)
    if(burned[i]>0){
      const bh2 = Math.max(1,h*(burned[i]/maxV));
      const y2 = pad.t+h-bh2;
      ctx.fillStyle='#43A047';
      ctx.fillRect(gx+1, y2, barW, bh2);
    }
    ctx.fillStyle='#94A3B8'; ctx.font='10px Inter'; ctx.textAlign='center';
    ctx.fillText(l, gx, H-5);
  });
  ctx.fillStyle='#94A3B8'; ctx.textAlign='right'; ctx.font='10px Inter';
  for(let i=0;i<=4;i++){
    const yv=maxV*i/4;
    const yp=pad.t+h*(1-i/4);
    ctx.fillText(Math.round(yv),pad.l-4,yp+4);
  }
}

function renderFoodLogSections(log){
  const container = document.getElementById('food-log-container');
  if(!container) return;
  let html = '';
  let totalCal = 0;
  MEALS.forEach(meal=>{
    const items = log[meal]||[];
    const mealCal = items.reduce((s,i)=>s+(i.calories||0),0);
    totalCal += mealCal;
    html += `<div class="meal-section">
      <div class="meal-section-header">
        <span class="meal-title">${MEAL_LABELS[meal]}</span>
        <span class="meal-cal">${mealCal} kcal</span>
      </div>
      ${items.length ? items.map((item,idx)=>`
        <div class="food-item-row">
          <div class="food-item-name">${item.name}</div>
          <div class="food-item-meta">${item.serving} · P:${item.protein}g C:${item.carbs}g F:${item.fat}g</div>
          <div class="food-item-cal">${item.calories} kcal</div>
          <button class="btn btn-xs btn-danger" onclick="removeFoodItem('${meal}',${idx})">✕</button>
        </div>`).join('') :
        '<div style="font-size:12px;color:var(--muted);padding:8px 0">No foods logged</div>'}
    </div>`;
  });
  container.innerHTML = html || '<div class="empty-state"><div class="empty-state-icon">🍽️</div><div>No meals logged today</div></div>';
}

async function removeFoodItem(meal, idx){
  const today = APP.today;
  const log = await fsGet('food_logs',today)||{};
  if(log[meal]){ log[meal].splice(idx,1); await fsSet('food_logs',today,log); refreshNutrition(); }
}

function renderPhaseFoodSuggestions(phase){
  const el = document.getElementById('nutr-phase-suggestions');
  const title = document.getElementById('nutr-suggestions-title');
  if(!el) return;
  const pi = PHASE_INFO[phase.name];
  if(title) title.textContent = pi.emoji+' Best Foods for '+pi.label;
  el.innerHTML = pi.foods.map((f, idx) => {
    const food = typeof f === 'object' ? f : {name: f, why: '', dishes: ''};
    const id = `phase-food-${idx}`;
    return `
    <div class="phase-food-item" id="${id}">
      <div class="phase-food-header" onclick="togglePhaseFood('${id}')">
        <span class="phase-food-name">${food.name}</span>
        <span class="phase-food-chevron">▼</span>
      </div>
      <div class="phase-food-body">
        <div class="phase-food-body-inner">
          ${food.why ? `<div class="phase-food-why">${food.why}</div>` : ''}
          ${food.dishes ? `<div class="phase-food-dishes"><strong>🍽️ Dish Ideas</strong>${food.dishes}</div>` : ''}
        </div>
      </div>
    </div>`;
  }).join('');
}

function togglePhaseFood(id){
  const item = document.getElementById(id);
  if(!item) return;
  const isOpen = item.classList.contains('open');
  // Close all others
  document.querySelectorAll('.phase-food-item.open').forEach(el => el.classList.remove('open'));
  if(!isOpen) item.classList.add('open');
}

function searchAndAdd(name){
  const input = document.getElementById('food-search-input');
  if(input){ input.value = name; searchFood(name); input.focus(); }
}

function renderWater(glasses){
  const container = document.getElementById('water-glasses-track');
  const countEl = document.getElementById('water-count');
  if(!container) return;
  let html = '';
  for(let i=0;i<8;i++){
    html += `<span class="water-glass ${i<glasses?'filled':''}" onclick="toggleWaterGlass(${i})">💧</span>`;
  }
  container.innerHTML = html;
  if(countEl) countEl.textContent = glasses;
}

async function toggleWaterGlass(idx){
  const today = APP.today;
  const water = await fsGet('water_logs',today)||{glasses:0};
  const current = water.glasses||0;
  water.glasses = (idx < current) ? idx : idx+1;
  await fsSet('water_logs',today,water);
  renderWater(water.glasses);
  document.getElementById('dash-water').textContent = water.glasses+'/8';
}

async function logWaterQuick(){
  const today = APP.today;
  const water = await fsGet('water_logs',today)||{glasses:0};
  water.glasses = Math.min(8,(water.glasses||0)+1);
  await fsSet('water_logs',today,water);
  showToast('💧 Water logged! ('+water.glasses+'/8)','success');
  document.getElementById('dash-water').textContent = water.glasses+'/8';
}

async function resetWater(){
  await fsSet('water_logs',APP.today,{glasses:0});
  renderWater(0);
}