// ══════════════════════════════════════════════════════
// SKINCARE INTELLIGENCE
// ══════════════════════════════════════════════════════

const SKIN_CATEGORY_ICONS = {
  cleanser:'🧼', toner:'💧', serum:'💊', moisturiser:'🫧',
  spf:'☀️', exfoliant:'⚗️', mask:'🎭', eye:'👁️', other:'🧴'
};

const PHASE_SKIN_INFO = {
  menstrual:{
    banner:'Period phase — skin is at its most sensitive. Hormones at lowest, inflammation peaks.',
    tips:['Use gentle, fragrance-free products','Skip actives (AHAs, retinol) for 1–2 days','Focus on barrier repair','Redness and sensitivity are normal right now'],
    avoid:['harsh exfoliants','strong retinoids','fragranced products'],
    focus:['ceramides','centella asiatica','niacinamide low %','gentle hydration']
  },
  follicular:{
    banner:'Follicular phase — rising estrogen means your skin is at peak resilience. Best time for actives.',
    tips:['Estrogen boosts collagen — great time for Vitamin C','Skin tolerates actives well now','Good window for exfoliation (AHAs/BHAs)','Cell turnover is faster — maximise with retinol'],
    avoid:['nothing specific — your skin is resilient'],
    focus:['Vitamin C','retinol','AHAs','SPF (skin is photosensitive after actives)']
  },
  ovulatory:{
    banner:'Ovulatory phase — estrogen peaks. Skin looks its best but oil may rise slightly.',
    tips:['Natural glow peaks — minimal base needed','Slight oil increase — balance without over-stripping','Good window for masks','Pores may appear larger — use BHA if needed'],
    avoid:['heavy oils','pore-clogging products'],
    focus:['BHA (salicylic acid)','lightweight hydration','clay mask 1–2x this week']
  },
  luteal:{
    banner:'Luteal phase — progesterone surges, oil production increases. Breakout risk is highest.',
    tips:['Pre-period breakouts are progesterone-driven','Increase cleansing but stay gentle','Spot treat early — salicylic acid or benzoyl peroxide','Reduce heavy creams — skin is oilier now'],
    avoid:['heavy occlusive creams','skipping SPF','touching your face'],
    focus:['salicylic acid','niacinamide 10%','lightweight gel moisturiser','targeted spot treatment']
  }
};

const INGREDIENT_CONFLICTS = [
  {a:'retinol', b:'vitamin c', msg:'Retinol + Vitamin C can destabilise each other. Use Vitamin C in AM, retinol in PM only.'},
  {a:'retinol', b:'aha', msg:'Retinol + AHAs together causes irritation and barrier damage. Alternate nights or separate AM/PM.'},
  {a:'retinol', b:'bha', msg:'Retinol + BHAs (salicylic acid) together is too harsh. Alternate or separate routines.'},
  {a:'niacinamide', b:'vitamin c', msg:'High-dose niacinamide + pure Vitamin C can cause flushing. Space them 20–30 min apart, or use stabilised Vitamin C derivatives.'},
  {a:'aha', b:'bha', msg:'Multiple acids layered can over-exfoliate. Alternate days or use a pre-mixed formula.'},
  {a:'benzoyl peroxide', b:'retinol', msg:'Benzoyl peroxide oxidises retinol, rendering it ineffective. Use on separate nights.'},
  {a:'benzoyl peroxide', b:'vitamin c', msg:'Benzoyl peroxide + Vitamin C cancel each other out. Separate AM/PM.'},
];

let _skinPhotoBase64 = null;
let _skinPhotoMime   = 'image/jpeg';

// ── Page refresh ──────────────────────────────────────
async function refreshSkincare(){
  renderSkinPhaseBanner();
  await renderSkinProductsList();
  await renderSkinDiary();
  await renderSkinRoutine();
}

function renderSkinPhaseBanner(){
  const el = document.getElementById('skin-phase-banner');
  if(!el) return;
  const phase = getCurrentPhase(APP.profile);
  const info  = PHASE_SKIN_INFO[phase.name];
  if(!info){ el.style.display='none'; return; }
  el.innerHTML = `
    <div class="skin-phase-banner-icon">${phase.name==='menstrual'?'🌑':phase.name==='follicular'?'🌱':phase.name==='ovulatory'?'⚡':'🌙'}</div>
    <div>
      <div class="skin-phase-banner-title">${PHASE_INFO[phase.name]?.label||phase.name} · Day ${phase.day} — Skin Mode</div>
      <div class="skin-phase-banner-text">${info.banner}</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">
        ${info.focus.map(f=>`<span style="background:var(--primary);color:#fff;font-size:10px;font-weight:600;padding:2px 8px;border-radius:8px">${f}</span>`).join('')}
      </div>
    </div>`;
}

// ── Photo handling ────────────────────────────────────
function triggerSkinScan(){
  document.getElementById('skin-photo-input')?.click();
}

function handleSkinPhoto(input){
  const file = input.files?.[0];
  if(!file) return;
  _skinPhotoMime = file.type || 'image/jpeg';
  const reader = new FileReader();
  reader.onload = e => {
    const dataUrl = e.target.result;
    _skinPhotoBase64 = dataUrl.split(',')[1];
    const img = document.getElementById('skin-preview-img');
    if(img) img.src = dataUrl;
    document.getElementById('skin-scan-placeholder').style.display = 'none';
    document.getElementById('skin-preview-wrap').style.display     = 'block';
    document.getElementById('skin-analysis-result').style.display  = 'none';
  };
  reader.readAsDataURL(file);
  input.value = '';
}

function resetSkinScan(){
  _skinPhotoBase64 = null;
  document.getElementById('skin-scan-placeholder').style.display = 'flex';
  document.getElementById('skin-preview-wrap').style.display     = 'none';
  document.getElementById('skin-analysis-result').style.display  = 'none';
}

// ── Core AI analysis ──────────────────────────────────
async function runSkinAnalysis(){
  const key = getGroqKey();
  if(!key){
    showToast('Add your Groq API key in Profile & Settings → AI Coach Setup','error');
    return;
  }
  if(!_skinPhotoBase64){
    showToast('Please select a photo first','error');
    return;
  }

  document.getElementById('skin-analysis-loading').style.display = 'block';
  document.getElementById('skin-analysis-result').style.display  = 'none';
  document.getElementById('skin-preview-wrap').style.display     = 'none';

  const phase    = getCurrentPhase(APP.profile);
  const phaseInfo= PHASE_SKIN_INFO[phase.name];
  const sweatScore = await calcSweatScore();
  const products = await getSkinProducts();
  const productList = products.length
    ? products.map(p=>`${p.name} (${p.category}, used ${p.when}, ingredients: ${p.ingredients||'unknown'}, feeling: ${p.feeling||'not noted'})`).join('; ')
    : 'No products logged yet';

  const prompt = `You are a professional skincare analyst with expertise in hormonal skin changes and cycle-aware beauty.

Analyze this face photo and provide a detailed skin assessment. Return your response as a valid JSON object — no markdown, no code blocks, just raw JSON.

CONTEXT:
- Cycle phase: ${phase.name} (day ${phase.day})
- Phase skin tendency: ${phaseInfo?.banner}
- Workout sweat score this week: ${sweatScore.label} (${sweatScore.days} workout days, avg ${sweatScore.avgDuration} min)
- Current products: ${productList}

Analyze visible skin concerns from the photo. Be specific but kind. Return exactly this JSON structure:

{
  "overallScore": 72,
  "overallSummary": "brief 1-sentence summary of skin condition",
  "concerns": [
    {"name": "Acne / Breakouts", "severity": "mild", "note": "specific observation"},
    {"name": "Oiliness", "severity": "moderate", "note": "specific observation"}
  ],
  "positives": ["clear forehead", "good hydration"],
  "phaseNote": "specific note about how current phase is affecting what you see",
  "sweatNote": "how their workout frequency is impacting their skin",
  "productEvaluation": [
    {"productName": "product name here", "status": "keep", "reason": "why"}
  ],
  "ingredientConflicts": [
    {"conflict": "description of conflict", "fix": "what to do"}
  ],
  "amRoutine": [
    {"step": 1, "name": "Gentle Cleanser", "detail": "specific product type or ingredient", "why": "reason tied to their phase and concerns"}
  ],
  "pmRoutine": [
    {"step": 1, "name": "Oil Cleanser", "detail": "double cleanse to remove sunscreen", "why": "reason"}
  ],
  "recommendations": [
    {"name": "Product Name", "reason": "why they need it", "searchTerm": "exact amazon search term", "category": "serum"}
  ]
}

Severity options: "clear", "mild", "moderate", "severe"
Status options: "keep", "adjust", "stop"
Limit: max 5 concerns, max 4 positives, max 5 AM steps, max 6 PM steps, max 3 recommendations.
Tailor everything to their ${phase.name} phase and ${sweatScore.label} sweat level.`;

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},
      body: JSON.stringify({
        model: 'meta-llama/llama-4-scout-17b-16e-instruct',
        max_tokens: 1500,
        temperature: 0.4,
        messages:[{
          role:'user',
          content:[
            {type:'image_url', image_url:{url:`data:${_skinPhotoMime};base64,${_skinPhotoBase64}`}},
            {type:'text', text: prompt}
          ]
        }]
      })
    });

    if(!res.ok){
      const err = await res.json().catch(()=>({}));
      throw new Error(err.error?.message || `Groq HTTP ${res.status}`);
    }

    const data = await res.json();
    const raw  = data.choices?.[0]?.message?.content || '';

    // Extract JSON from response (in case model wraps it)
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if(!jsonMatch) throw new Error('Could not parse AI response');

    const analysis = JSON.parse(jsonMatch[0]);

    // Save to diary
    await saveSkinDiaryEntry(analysis);

    // Render results
    renderSkinAnalysisResult(analysis, sweatScore);

    // Refresh routine
    renderParsedRoutine(analysis);

    // Refresh diary
    await renderSkinDiary();

  } catch(e){
    console.error('[Skincare AI]', e);
    const msg = e.message||'';
    const hint = msg.includes('401')||msg.includes('invalid_api_key')
      ? 'Your Groq key is invalid — check Profile & Settings.'
      : msg.includes('429') ? 'Groq rate limit — wait a moment and try again.'
      : msg.includes('vision')||msg.includes('image')
      ? 'This Groq model does not support images. Try updating your Groq key or check console.'
      : `Analysis failed: ${msg}`;
    showToast(hint, 'error');
    document.getElementById('skin-preview-wrap').style.display = 'block';
  } finally {
    document.getElementById('skin-analysis-loading').style.display = 'none';
  }
}

function renderSkinAnalysisResult(analysis, sweatScore){
  const el = document.getElementById('skin-analysis-result');
  if(!el) return;

  const scoreColor = analysis.overallScore >= 75 ? '#22C55E'
                   : analysis.overallScore >= 50 ? '#F59E0B' : '#EF4444';

  const concernsHtml = (analysis.concerns||[]).map(c=>`
    <span class="skin-concern-badge ${c.severity}" title="${c.note}">
      ${c.severity==='clear'?'✅':c.severity==='mild'?'⚡':c.severity==='moderate'?'⚠️':'🔴'} ${c.name}
    </span>`).join('');

  const positivesHtml = (analysis.positives||[]).map(p=>
    `<span class="skin-concern-badge clear">✅ ${p}</span>`).join('');

  const productEvalHtml = (analysis.productEvaluation||[]).map(p=>`
    <div class="product-card">
      <div class="product-info">
        <div class="product-name">${p.productName}</div>
        <div class="product-meta">${p.reason}</div>
        <span class="product-status ${p.status}">${p.status==='keep'?'✅ Continue':p.status==='adjust'?'⚡ Adjust':'🛑 Discontinue'}</span>
      </div>
    </div>`).join('') || '<div style="font-size:13px;color:var(--muted)">No products to evaluate — add yours above.</div>';

  const conflictsHtml = (analysis.ingredientConflicts||[]).map(c=>`
    <div class="conflict-alert">
      <div class="conflict-alert-icon">⚠️</div>
      <div class="conflict-alert-text"><strong>${c.conflict}</strong><br>${c.fix}</div>
    </div>`).join('');

  const recsHtml = (analysis.recommendations||[]).map(r=>`
    <div class="rec-product">
      <div class="rec-product-info">
        <div class="rec-product-name">${r.name}</div>
        <div class="rec-product-reason">${r.reason}</div>
        <div class="rec-product-links">
          <a class="buy-link amazon" href="https://www.amazon.com/s?k=${encodeURIComponent(r.searchTerm||r.name)}" target="_blank">🛒 Amazon</a>
          <a class="buy-link walmart" href="https://www.walmart.com/search?q=${encodeURIComponent(r.searchTerm||r.name)}" target="_blank">🏪 Walmart</a>
          <a class="buy-link iherb" href="https://www.iherb.com/search?kw=${encodeURIComponent(r.searchTerm||r.name)}" target="_blank">🌿 iHerb</a>
        </div>
      </div>
    </div>`).join('');

  el.style.display = 'block';
  el.innerHTML = `
    <div class="skin-result">
      <!-- Score + summary -->
      <div style="display:flex;align-items:center;gap:16px;padding:16px 0 8px;border-bottom:1px solid var(--border);margin-bottom:12px">
        <div style="width:60px;height:60px;border-radius:50%;border:3px solid ${scoreColor};display:flex;align-items:center;justify-content:center;flex-direction:column;flex-shrink:0">
          <div style="font-size:18px;font-weight:800;color:${scoreColor}">${analysis.overallScore}</div>
          <div style="font-size:9px;color:var(--muted);font-weight:600">SCORE</div>
        </div>
        <div>
          <div style="font-size:14px;font-weight:600;margin-bottom:4px">${analysis.overallSummary}</div>
          <span class="sweat-score">💦 Sweat: ${sweatScore.label}</span>
        </div>
      </div>

      <!-- Concerns -->
      <div class="skin-section-title">Concerns Detected</div>
      <div class="skin-concerns-row">${concernsHtml||'<span class="skin-concern-badge clear">✅ No major concerns</span>'}</div>

      <!-- Positives -->
      ${positivesHtml ? `<div class="skin-section-title">What's Looking Good</div><div class="skin-concerns-row">${positivesHtml}</div>` : ''}

      <!-- Phase note -->
      <div style="background:var(--primary-light);border-radius:10px;padding:10px 14px;margin:12px 0;font-size:12px;color:var(--primary-dark);line-height:1.6">
        🌸 <strong>Phase insight:</strong> ${analysis.phaseNote}
      </div>

      <!-- Sweat note -->
      ${analysis.sweatNote ? `<div style="background:#EFF6FF;border-radius:10px;padding:10px 14px;margin:8px 0;font-size:12px;color:#1E40AF;line-height:1.6">
        💪 <strong>Workout impact:</strong> ${analysis.sweatNote}
      </div>` : ''}

      <!-- Product evaluation -->
      <div class="skin-section-title">Your Products — Keep / Adjust / Stop</div>
      ${productEvalHtml}
      ${conflictsHtml}

      <!-- Ingredient conflicts from our local database -->
      ${buildLocalConflictWarnings()}

      <!-- Recommendations -->
      ${recsHtml ? `<div class="skin-section-title">Recommended Additions</div>${recsHtml}` : ''}
    </div>`;
}

// ── Ingredient conflict check (local, instant) ────────
function buildLocalConflictWarnings(){
  const prods = _cachedProducts || [];
  const allIngredients = prods.flatMap(p=>(p.ingredients||'').toLowerCase().split(/[,;]+/).map(s=>s.trim()));
  const found = [];
  INGREDIENT_CONFLICTS.forEach(rule => {
    if(allIngredients.some(i=>i.includes(rule.a)) && allIngredients.some(i=>i.includes(rule.b))){
      found.push(`<div class="conflict-alert">
        <div class="conflict-alert-icon">⚗️</div>
        <div class="conflict-alert-text"><strong>Ingredient conflict detected:</strong> ${rule.msg}</div>
      </div>`);
    }
  });
  return found.join('');
}

// ── Routine rendering ─────────────────────────────────
let _currentRoutineTab = 'AM';
let _cachedRoutine = null;

function renderParsedRoutine(analysis){
  _cachedRoutine = analysis;
  renderRoutineTab(_currentRoutineTab);
  const label = document.getElementById('routine-phase-label');
  const phase  = getCurrentPhase(APP.profile);
  if(label) label.textContent = `Based on your ${phase.name} phase scan`;
}

function switchRoutineTab(tab){
  _currentRoutineTab = tab;
  document.querySelectorAll('.routine-tab').forEach(t => t.classList.toggle('active', t.dataset.tab===tab));
  renderRoutineTab(tab);
}

function renderRoutineTab(tab){
  const el = document.getElementById('skin-routine-content');
  if(!el || !_cachedRoutine) return;
  const steps = tab === 'AM' ? (_cachedRoutine.amRoutine||[]) : (_cachedRoutine.pmRoutine||[]);
  if(!steps.length){ el.innerHTML = '<div style="font-size:13px;color:var(--muted)">Run a skin scan to generate your routine.</div>'; return; }
  el.innerHTML = `
    <div class="routine-tabs">
      <button class="routine-tab ${tab==='AM'?'active':''}" data-tab="AM" onclick="switchRoutineTab('AM')">☀️ AM</button>
      <button class="routine-tab ${tab==='PM'?'active':''}" data-tab="PM" onclick="switchRoutineTab('PM')">🌙 PM</button>
    </div>
    <div class="routine-steps">
      ${steps.map(s=>`
        <div class="routine-step">
          <div class="routine-step-num">${s.step}</div>
          <div class="routine-step-content">
            <div class="routine-step-name">${s.name}</div>
            <div class="routine-step-detail">${s.detail}</div>
            <div class="routine-step-why">${s.why}</div>
          </div>
        </div>`).join('')}
    </div>`;
}

async function renderSkinRoutine(){
  const el = document.getElementById('skin-routine-content');
  if(!el) return;
  // Try loading last scan from diary
  const diary = await fsGetAll('skin_diary');
  if(!diary.length){
    el.innerHTML = `
      <div class="routine-tabs">
        <button class="routine-tab active" data-tab="AM" onclick="switchRoutineTab('AM')">☀️ AM</button>
        <button class="routine-tab" data-tab="PM" onclick="switchRoutineTab('PM')">🌙 PM</button>
      </div>
      <div style="font-size:13px;color:var(--muted);padding:8px 0">Scan your skin to get a personalized routine.</div>`;
    return;
  }
  diary.sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  _cachedRoutine = diary[0].analysis;
  renderRoutineTab(_currentRoutineTab);
}

async function generateSkincareRoutine(){
  const diary = await fsGetAll('skin_diary');
  if(!diary.length){ showToast('Run a skin scan first to generate your routine','info'); return; }
  diary.sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  _cachedRoutine = diary[0].analysis;
  renderRoutineTab(_currentRoutineTab);
  showToast('Routine refreshed from your last scan ✓','success');
}

// ── Products ──────────────────────────────────────────
let _cachedProducts = [];

function openAddProduct(){
  // Reset form before opening
  const ids = ['sp-name','sp-ingredients','sp-search'];
  ids.forEach(id=>{ const el=document.getElementById(id); if(el) el.value=''; });
  ['sp-category','sp-when','sp-feeling'].forEach(id=>{ const el=document.getElementById(id); if(el) el.selectedIndex=0; });
  const prev = document.getElementById('sp-selected-preview');
  if(prev) prev.style.display='none';
  const res = document.getElementById('sp-search-results');
  if(res) res.style.display='none';
  openModal('add-product-modal');
}

// ── Product DB search ─────────────────────────────────
function searchProductDB(query){
  const resultsEl = document.getElementById('sp-search-results');
  if(!resultsEl) return;
  if(!query || query.length < 2){ resultsEl.style.display='none'; return; }

  const results = searchSkincareDB(query);
  if(!results.length){
    resultsEl.style.display = 'block';
    resultsEl.innerHTML = `<div style="padding:12px 14px;font-size:13px;color:var(--muted)">No matches — fill in the form below manually.</div>`;
    return;
  }

  resultsEl.style.display = 'block';
  resultsEl.innerHTML = results.map((p,i)=>`
    <div onclick="selectProductFromDB(${i}, ${JSON.stringify(query).replace(/"/g,"'")})"
      style="padding:10px 14px;cursor:pointer;border-bottom:1px solid var(--border);display:flex;gap:10px;align-items:center;transition:background .12s"
      onmouseover="this.style.background='var(--primary-light)'" onmouseout="this.style.background=''">
      <span style="font-size:20px">${SKIN_CATEGORY_ICONS[p.category]||'🧴'}</span>
      <div style="flex:1;min-width:0">
        <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.name}</div>
        <div style="font-size:11px;color:var(--muted)">${p.brand} · ${p.category} · ${p.price||''}</div>
        <div style="font-size:10px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.ingredients}</div>
      </div>
    </div>`).join('');

  // Store results in a temp variable for selection
  resultsEl.dataset.results = JSON.stringify(results);
}

function selectProductFromDB(idx, query){
  const resultsEl = document.getElementById('sp-search-results');
  let results;
  try { results = JSON.parse(resultsEl.dataset.results||'[]'); } catch(e){ return; }
  const p = results[idx];
  if(!p) return;

  // Fill form fields
  const setVal = (id, val) => { const el=document.getElementById(id); if(el) el.value=val; };
  setVal('sp-name',        p.name);
  setVal('sp-ingredients', p.ingredients);

  const catEl = document.getElementById('sp-category');
  if(catEl) catEl.value = p.category;
  const whenEl = document.getElementById('sp-when');
  if(whenEl) whenEl.value = p.when || 'both';

  // Show selected preview
  const prev = document.getElementById('sp-selected-preview');
  const nameEl = document.getElementById('sp-selected-name');
  const metaEl = document.getElementById('sp-selected-meta');
  if(prev)   prev.style.display  = 'block';
  if(nameEl) nameEl.textContent  = p.name;
  if(metaEl) metaEl.textContent  = `${p.brand} · ${p.category} · ${p.concern}`;

  // Hide search results and clear search field
  resultsEl.style.display = 'none';
  const searchEl = document.getElementById('sp-search');
  if(searchEl) searchEl.value = '';
}

function clearProductSelection(){
  const prev = document.getElementById('sp-selected-preview');
  if(prev) prev.style.display = 'none';
  ['sp-name','sp-ingredients'].forEach(id=>{ const el=document.getElementById(id); if(el) el.value=''; });
  ['sp-category','sp-when'].forEach(id=>{ const el=document.getElementById(id); if(el) el.selectedIndex=0; });
}

async function saveProduct(){
  const name = (document.getElementById('sp-name')?.value||'').trim();
  if(!name){ showToast('Please enter or select a product name','error'); return; }

  const product = {
    id:          Date.now(),
    name,
    category:    document.getElementById('sp-category')?.value    || 'other',
    when:        document.getElementById('sp-when')?.value        || 'both',
    ingredients: (document.getElementById('sp-ingredients')?.value||'').trim(),
    feeling:     document.getElementById('sp-feeling')?.value     || '',
    addedAt:     new Date().toISOString()
  };

  const all = await getSkinProducts();
  all.push(product);
  await fsSet('skin_products', 'products', { list: all });
  _cachedProducts = all;

  closeModal('add-product-modal');
  showToast(`${name} saved ✓`, 'success');
  await renderSkinProductsList();
}

async function removeProduct(id){
  const all = (await getSkinProducts()).filter(p => p.id !== id);
  await fsSet('skin_products', 'products', { list: all });
  _cachedProducts = all;
  await renderSkinProductsList();
  showToast('Product removed','info');
}

async function getSkinProducts(){
  const data = await fsGet('skin_products', 'products');
  _cachedProducts = data?.list || [];
  return _cachedProducts;
}

async function renderSkinProductsList(){
  const el = document.getElementById('skin-products-list');
  if(!el) return;
  const products = await getSkinProducts();
  if(!products.length){
    el.innerHTML = '<div style="font-size:13px;color:var(--muted);padding:8px 0">No products added yet. Add what you currently use.</div>';
    return;
  }
  el.innerHTML = products.map(p=>`
    <div class="product-card">
      <div class="product-icon">${SKIN_CATEGORY_ICONS[p.category]||'🧴'}</div>
      <div class="product-info">
        <div class="product-name">${p.name}</div>
        <div class="product-meta">${p.category} · ${p.when}${p.ingredients?' · '+p.ingredients:''}</div>
        ${p.feeling && p.feeling!=='neutral' && p.feeling!=='' ? `<span class="product-status ${p.feeling==='great'?'keep':p.feeling==='irritated'||p.feeling==='breakout'?'stop':'adjust'}">${p.feeling==='great'?'✅ Works well':p.feeling==='irritated'?'⚠️ Causes irritation':p.feeling==='breakout'?'🛑 Causing breakouts':p.feeling==='dry'?'💧 Too drying':p.feeling==='oily'?'⚗️ Too heavy':''}</span>` : '<span class="product-status pending">🔄 Being evaluated</span>'}
      </div>
      <button onclick="removeProduct(${p.id})" style="background:none;border:none;color:var(--muted);cursor:pointer;font-size:16px;padding:4px;flex-shrink:0" title="Remove">✕</button>
    </div>`).join('');

  // Show local ingredient conflict warnings
  const conflicts = buildLocalConflictWarnings();
  if(conflicts) el.innerHTML += conflicts;
}

// ── Sweat score ───────────────────────────────────────
async function calcSweatScore(){
  const today = APP.today;
  let days=0, totalMin=0;
  for(let i=1;i<=7;i++){
    const d = addDays(today,-i);
    const log = await fsGet('workout_logs',d)||{};
    if(log.completed && log.durationMinutes){
      days++;
      totalMin += log.durationMinutes||0;
    }
  }
  const avg = days>0 ? Math.round(totalMin/days) : 0;
  const label = days===0 ? 'None' : days<=2 ? 'Low' : days<=4 ? 'Moderate' : 'High';
  return {days, avgDuration:avg, label};
}

// ── Skin diary ────────────────────────────────────────
async function saveSkinDiaryEntry(analysis){
  const today = APP.today;
  // Use timestamp to allow multiple scans per day
  const id = today + '_' + Date.now();
  await fsSet('skin_diary', id, {
    date: today,
    loggedAt: new Date().toISOString(),
    analysis,
    // Save thumbnail (small base64)
    thumbnail: _skinPhotoBase64 ? _skinPhotoBase64.slice(0,200) : null
  });
}

async function renderSkinDiary(){
  const el = document.getElementById('skin-diary-list');
  if(!el) return;
  const all = await fsGetAll('skin_diary');
  if(!all.length){
    el.innerHTML = '<div style="font-size:13px;color:var(--muted);padding:8px 0">Your scan history will appear here after your first scan.</div>';
    return;
  }
  all.sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  const recent = all.slice(0,10);
  el.innerHTML = recent.map(entry=>{
    const a = entry.analysis || {};
    const concerns = (a.concerns||[]).filter(c=>c.severity!=='clear').map(c=>c.name);
    const dateStr = entry.date ? new Date(entry.date+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}) : '—';
    const scoreColor = (a.overallScore||0)>=75?'#22C55E':(a.overallScore||0)>=50?'#F59E0B':'#EF4444';
    return `
      <div class="diary-entry">
        <div class="diary-thumb-placeholder">📸</div>
        <div class="diary-info">
          <div class="diary-date">${dateStr}</div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
            <span style="font-size:16px;font-weight:800;color:${scoreColor}">${a.overallScore||'—'}</span>
            <span style="font-size:12px;color:var(--muted)">${a.overallSummary||''}</span>
          </div>
          <div class="diary-concerns">
            ${concerns.slice(0,3).map(c=>`<span class="diary-concern-chip">${c}</span>`).join('')}
            ${concerns.length===0?'<span class="diary-concern-chip" style="background:#D1FAE5;color:#065F46">Clear skin</span>':''}
          </div>
        </div>
      </div>`;
  }).join('');
}

// ── Hook into navTo ───────────────────────────────────
const _origNavToSkin = window.navTo;
window.navTo = function(page){
  _origNavToSkin(page);
  if(page==='skincare') setTimeout(refreshSkincare, 100);
};
