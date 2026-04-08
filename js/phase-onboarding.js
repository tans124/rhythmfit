// ══════════════════════════════════════════════════════
// ONBOARDING
// ══════════════════════════════════════════════════════
let obCurrentStep = 1;
const OB_TOTAL = 6;

function updateObProgress(){
  const pct = (obCurrentStep/OB_TOTAL)*100;
  const bar = document.getElementById('ob-progress');
  if(bar) bar.style.width = pct+'%';
}
function updateObDisplay(){
  document.querySelectorAll('.onboarding-step').forEach(s=>{
    s.classList.toggle('active', parseInt(s.dataset.step)===obCurrentStep);
  });
  if(obCurrentStep===6) buildObSummary();
}
function obNext(step){
  if(step===1){
    const name=document.getElementById('ob-name').value.trim();
    const dob=document.getElementById('ob-dob').value;
    const w=document.getElementById('ob-weight').value;
    const h=document.getElementById('ob-height').value;
    if(!name||!dob||!w||!h){ showToast('Please fill in all fields','error'); return; }
  }
  if(step===4){
    const lp=document.getElementById('ob-last-period').value;
    if(!lp){ showToast('Please select your last period start date','error'); return; }
  }
  obCurrentStep = Math.min(OB_TOTAL, obCurrentStep+1);
  updateObProgress(); updateObDisplay();
}
function obPrev(){
  obCurrentStep = Math.max(1, obCurrentStep-1);
  updateObProgress(); updateObDisplay();
}

function buildObSummary(){
  const name = document.getElementById('ob-name').value||'—';
  const dob  = document.getElementById('ob-dob').value||'';
  const w    = document.getElementById('ob-weight').value||'—';
  const h    = document.getElementById('ob-height').value||'—';
  const goal = getCard('ob-goal')||'maintenance';
  const act  = getCard('ob-activity')||'light';
  const diet = getCard('ob-diet')||'vegetarian';
  const fit  = getCard('ob-fitness')||'beginner';
  const lp   = document.getElementById('ob-last-period').value||'—';
  const cl   = document.getElementById('ob-cycle-len').value||'28';
  const conds= getChips('ob-conditions').filter(x=>x!=='none');
  const supps= getChips('ob-supps').filter(x=>x!=='none');

  let age = '—';
  if(dob){ const ms=Date.now()-new Date(dob).getTime(); age=Math.floor(ms/(365.25*86400000)); }
  const bmi = (w&&h) ? (parseFloat(w)/Math.pow(parseFloat(h)/100,2)).toFixed(1) : '—';

  const goalL={weight_loss:'Weight Loss',muscle_gain:'Muscle Gain',maintenance:'Wellness'};
  const actL={sedentary:'Sedentary',light:'Lightly Active',moderate:'Moderately Active',active:'Very Active'};
  const dietL={vegetarian:'Vegetarian',vegan:'Vegan',non_veg:'Non-Vegetarian'};

  const rows = [
    ['Name', name], ['Age', age+' years'], ['Weight / Height', w+' lbs / '+h+' cm'],
    ['BMI', bmi], ['Goal', goalL[goal]||goal], ['Activity', actL[act]||act],
    ['Diet', dietL[diet]||diet], ['Fitness Level', fit],
    ['Last Period', lp], ['Cycle Length', cl+' days'],
    ['Conditions', conds.length?conds.join(', '):'None'],
    ['Supplements', supps.length?supps.join(', '):'None']
  ];

  const el = document.getElementById('ob-summary');
  if(!el) return;
  el.innerHTML = rows.map(([l,v])=>`
    <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border)">
      <span style="color:var(--muted);font-size:13px">${l}</span>
      <span style="font-weight:600;font-size:13px">${v}</span>
    </div>`).join('');
}

async function completeOnboarding(){
  const btn = document.getElementById('ob-complete-btn');
  if(btn){ btn.disabled=true; btn.textContent='Saving…'; }
  try {
    const profile = {
      name:     document.getElementById('ob-name').value.trim(),
      dob:      document.getElementById('ob-dob').value,
      weight:   parseFloat(document.getElementById('ob-weight').value)||65,
      height:   parseFloat(document.getElementById('ob-height').value)||165,
      goal:     getCard('ob-goal')||'maintenance',
      activity: getCard('ob-activity')||'light',
      dietType: getCard('ob-diet')||'vegetarian',
      cuisines: getChips('ob-cuisine'),
      allergies:getChips('ob-allergies').filter(x=>x!=='none'),
      mealsPerDay: parseInt(getCard('ob-meals'))||3,
      exerciseTypes: getChips('ob-exercise'),
      sessionDuration: parseInt(getCard('ob-duration'))||45,
      fitnessLevel: getCard('ob-fitness')||'beginner',
      restDays: parseInt(getCard('ob-rest'))||2,
      lastPeriodDate: document.getElementById('ob-last-period').value,
      cycleLength: parseInt(document.getElementById('ob-cycle-len').value)||28,
      periodDuration: parseInt(document.getElementById('ob-period-dur').value)||4,
      conditions: getChips('ob-conditions').filter(x=>x!=='none'),
      symptoms:  getChips('ob-symptoms').filter(x=>x!=='none'),
      sleepGoal: parseInt(getCard('ob-sleep'))||8,
      wakeTime:  document.getElementById('ob-wake').value||'07:00',
      supplements: getChips('ob-supps').filter(x=>x!=='none'),
      wellnessGoals: getChips('ob-wellness'),
      createdAt: new Date().toISOString()
    };
    await fsSet('profile','profile', profile);
    showScreen('app-screen');
    initAppData();
    showToast('Welcome to RhythmFit, '+profile.name+'! 🎉','success');
  } catch(e){
    showToast('Error saving profile: '+e.message,'error');
    if(btn){ btn.disabled=false; btn.textContent='Start My Journey 🚀'; }
  }
}

// ══════════════════════════════════════════════════════
// APP DATA INIT
// ══════════════════════════════════════════════════════
let APP = { profile: null, today: todayStr() };

async function initAppData(){
  APP.today = todayStr();
  APP.profile = await fsGet('profile','profile');
  if(!APP.profile){ showOnboarding(); return; }
  updateSidebarUser();
  navTo('dashboard');
}

function updateSidebarUser(){
  const p = APP.profile;
  if(!p) return;
  const nameEl = document.getElementById('sidebar-name');
  if(nameEl) nameEl.textContent = p.name||'User';
  const topnavName = document.getElementById('topnav-name');
  if(topnavName) topnavName.textContent = p.name||'';
}

// ══════════════════════════════════════════════════════
// PHASE ENGINE
// ══════════════════════════════════════════════════════
function getCurrentPhase(profile){
  profile = profile || APP.profile;
  if(!profile||!profile.lastPeriodDate) return {name:'follicular',day:1,cycleLength:28};
  const lp  = parseDate(profile.lastPeriodDate);
  const now = new Date(); now.setHours(12,0,0,0);
  const daysSince = Math.max(0, Math.floor((now-lp)/86400000));
  const cl  = profile.cycleLength||28;
  const pd  = profile.periodDuration||4;
  const day = (daysSince % cl) + 1;
  let name = 'menstrual';
  if(day > pd && day <= 13) name = 'follicular';
  else if(day > 13 && day <= 16) name = 'ovulatory';
  else if(day > 16) name = 'luteal';
  return {name, day, cycleLength: cl, periodDuration: pd};
}

const PHASE_INFO = {
  menstrual: {
    label:'Menstrual Phase',
    emoji:'🔴',
    desc:'Your body is shedding the uterine lining. Estrogen and progesterone are at their lowest. Rest is key — go easy on yourself.',
    detail:'During this phase your energy is lowest and inflammation can be higher. Focus on iron-rich foods, warm foods, and gentle movement. This is the perfect time to set intentions for the month ahead and prioritise sleep.',
    color:'menstrual',
    calAdj:-100,
    keyNutrients:['Iron','Magnesium','Vitamin C','Omega-3'],
    foods:[
      {name:'Spinach 🥬', why:'High in iron to replenish what\'s lost during bleeding, plus folate and vitamin K to ease cramping and support cell repair.', dishes:'Creamed spinach, spinach lentil soup, green smoothie with banana, sautéed spinach with garlic'},
      {name:'Lentils 🫘', why:'Plant-based iron powerhouse — pair with vitamin C foods to maximize absorption. Also rich in protein to keep energy stable.', dishes:'Lentil soup with lemon, red dal with turmeric, lentil tacos, warm lentil salad'},
      {name:'Dark Chocolate 🍫', why:'High in magnesium which relaxes uterine muscles and reduces cramping. Also boosts serotonin to lift mood naturally.', dishes:'Melt into warm oat milk, dip strawberries, dark chocolate granola, hot cocoa'},
      {name:'Ginger Tea 🍵', why:'Potent anti-inflammatory that reduces prostaglandin levels — the hormones that cause menstrual cramps. Soothes nausea too.', dishes:'Fresh ginger tea with honey, ginger lemon water, turmeric ginger latte, add to soups'},
      {name:'Banana 🍌', why:'Rich in vitamin B6 which reduces bloating and mood swings, plus potassium to ease muscle cramps and fatigue.', dishes:'Banana smoothie, banana oatmeal, sliced with nut butter, banana nice cream'},
      {name:'Dates 🌴', why:'Natural iron source with a quick energy boost. Dates also contain compounds that can reduce uterine cramping.', dishes:'Date energy balls, dates with almond butter, blended into smoothies, date oat bars'},
      {name:'Warm Soup 🍲', why:'Heat helps relax the uterus and reduce cramping. Broth-based soups also replenish sodium and electrolytes lost during menstruation.', dishes:'Miso soup, chicken noodle soup, bone broth, tomato bisque, vegetable minestrone'},
      {name:'Sesame Seeds', why:'High in zinc and iron with a healthy fat profile that supports hormone production. Zinc specifically helps maintain progesterone levels.', dishes:'Sprinkle on salads, tahini sauce, sesame energy bars, add to stir-fries or oatmeal'},
    ],
    workoutTip:'Keep it gentle — yoga, stretching, light walks. Listen to your body.',
    supplements:['Iron','Vitamin C','Magnesium','Omega-3']
  },
  follicular: {
    label:'Follicular Phase',
    emoji:'🟢',
    desc:'Estrogen is rising, energy is building. Your brain is sharp and mood lifts. A great time to start new projects and push your workouts.',
    detail:'Rising estrogen improves insulin sensitivity and boosts metabolism. You can handle higher-intensity workouts and carb-rich foods better now. Your gut microbiome is more diverse — perfect for fermented foods and probiotics.',
    color:'follicular',
    calAdj:0,
    keyNutrients:['Zinc','B Vitamins','Probiotics','Folate'],
    foods:[
      {name:'Quinoa 🌾', why:'Complete protein with all essential amino acids plus iron and zinc — supports the surge in estrogen that requires adequate protein for synthesis.', dishes:'Quinoa Buddha bowl, quinoa breakfast porridge, stuffed bell peppers, quinoa tabbouleh'},
      {name:'Chickpeas 🫘', why:'Rich in phytoestrogens (isoflavones) that gently support rising estrogen. High fiber feeds the gut microbiome that metabolizes estrogen properly.', dishes:'Hummus with veggies, roasted chickpeas, chana masala, chickpea pasta, falafel'},
      {name:'Avocado 🥑', why:'Packed with healthy fats and vitamin E that support estrogen production. Also rich in folate which is critical for cell division during the follicular phase.', dishes:'Avocado toast with eggs, guacamole, avocado smoothie, sliced on salads, stuffed with tuna'},
      {name:'Greek Yogurt 🥛', why:'Probiotic-rich to diversify the gut microbiome — your gut bacteria directly regulate how estrogen is metabolized and recycled in the body.', dishes:'Yogurt parfait with berries, smoothie base, tzatziki dip, overnight oats with yogurt'},
      {name:'Berries 🫐', why:'High in antioxidants that protect eggs from oxidative stress during follicle development. Vitamin C boosts iron absorption and supports collagen.', dishes:'Mixed berry smoothie, berry overnight oats, chia seed pudding with berries, berry salad'},
      {name:'Eggs 🥚', why:'Complete protein with choline that supports follicle development and brain neurotransmitter production. Vitamin D in yolks supports hormone signaling.', dishes:'Scrambled eggs with veggies, shakshuka, egg muffins, boiled eggs in salads, frittata'},
      {name:'Kale 🥬', why:'Cruciferous vegetable that contains DIM (diindolylmethane) which helps the liver clear excess estrogen metabolites and maintain hormonal balance.', dishes:'Kale Caesar salad, sautéed kale with garlic, kale chips, kale smoothie, kale pesto'},
      {name:'Fermented Foods', why:'Kimchi, miso, sauerkraut — introduce beneficial bacteria that support the estrobolome, the gut bacteria responsible for estrogen metabolism.', dishes:'Kimchi fried rice, miso soup, sauerkraut on sandwiches, kefir smoothie, tempeh stir-fry'},
    ],
    workoutTip:'Great phase for HIIT, running, strength training. Push yourself!',
    supplements:['B12','Folate','Zinc','Probiotics']
  },
  ovulatory: {
    label:'Ovulatory Phase',
    emoji:'🟡',
    desc:'Peak performance window! Estrogen peaks and testosterone spikes. You\'re at your strongest, most social, and most energetic.',
    detail:'This is your power phase — estrogen and testosterone are both peaking, giving you maximum strength, coordination, and confidence. Perfect for PRs in the gym, important meetings, and high-intensity activities.',
    color:'ovulatory',
    calAdj:+100,
    keyNutrients:['Fiber','Antioxidants','Vitamin B6','Selenium'],
    foods:[
      {name:'Broccoli 🥦', why:'Sulforaphane and DIM in broccoli support the liver\'s detox of excess estrogen during peak levels, preventing estrogen dominance after ovulation.', dishes:'Roasted broccoli, broccoli cheddar soup, broccoli stir-fry, steamed with lemon tahini'},
      {name:'Flaxseeds 🌱', why:'Highest plant source of lignans — phytoestrogens that help modulate peak estrogen. Also rich in omega-3s that support anti-inflammatory hormone pathways.', dishes:'Add to smoothies, overnight oats, sprinkle on yogurt, flaxseed crackers, baked goods'},
      {name:'Berries 🫐', why:'Antioxidant-rich to protect the egg during ovulation — oxidative stress is highest at this point. Quercetin in berries reduces inflammation around the ovaries.', dishes:'Berry smoothie bowl, mixed berry salad, berry compote on pancakes, fresh berry parfait'},
      {name:'Paneer 🧀', why:'High-protein dairy with calcium and phosphorus that support muscle performance during your peak strength window. Calcium also prevents ovulation-related mood shifts.', dishes:'Paneer tikka, saag paneer, paneer bhurji, grilled paneer salad, paneer stir-fry'},
      {name:'Raw Veggies 🥗', why:'Your digestion is strongest and most efficient now. Raw vegetables deliver maximum enzymes and nutrients without cooking-related losses.', dishes:'Rainbow veggie plate with hummus, raw salads with seeds, veggie wraps, crudité platters'},
      {name:'Pomegranate 🍇', why:'Rich in ellagic acid and punicalagins that protect the uterine lining and reduce inflammation. Supports healthy LH surge timing for ovulation.', dishes:'Pomegranate juice, add arils to salads, pomegranate yogurt bowl, mocktails with pomegranate'},
      {name:'Almonds 🥜', why:'Vitamin E in almonds is critical during ovulation — it thickens the uterine lining for potential implantation. Also rich in magnesium and protein.', dishes:'Almond butter on apple, mixed nut trail mix, almond milk smoothie, almonds in salads'},
      {name:'Cruciferous Veggies', why:'Cauliflower, Brussels sprouts, cabbage — all support liver detoxification of peak estrogen levels to prevent the post-ovulation crash.', dishes:'Roasted cauliflower, slaw with apple cider vinegar, Brussels sprouts hash, cabbage soup'},
    ],
    workoutTip:'Go for PRs! HIIT, heavy lifting, CrossFit — your body can handle it.',
    supplements:['Selenium','Vitamin B6','Antioxidants','Zinc']
  },
  luteal: {
    label:'Luteal Phase',
    emoji:'🟣',
    desc:'Progesterone rises and your body prepares for either pregnancy or another period. PMS symptoms may emerge — self-care is key.',
    detail:'Your metabolism is 5–10% higher in this phase, which is why cravings intensify. Magnesium and calcium help manage PMS symptoms. Focus on complex carbs, reduce caffeine and alcohol, and switch to moderate-intensity workouts.',
    color:'luteal',
    calAdj:+150,
    keyNutrients:['Magnesium','Calcium','Vitamin B6','Vitamin D'],
    foods:[
      {name:'Sweet Potato 🍠', why:'Complex carbs raise serotonin — which drops with progesterone. Sweet potatoes satisfy carb cravings without blood sugar spikes that worsen PMS mood swings.', dishes:'Baked sweet potato, sweet potato soup, sweet potato toast, mashed sweet potato'},
      {name:'Brown Rice 🍚', why:'Whole grain carb with B vitamins that support progesterone metabolism. Serotonin synthesis from tryptophan requires carbs to get into the brain.', dishes:'Brown rice bowls, fried rice with veggies, rice pilaf, rice and beans, congee'},
      {name:'Almonds 🥜', why:'High in magnesium which regulates mood-affecting neurotransmitters. Studies show magnesium reduces PMS severity — bloating, breast tenderness, and anxiety.', dishes:'Almond butter cups, trail mix, sliced on oatmeal, almond milk, stuffed dates with almond'},
      {name:'Chamomile Tea 🍵', why:'Contains apigenin, an antioxidant that binds to GABA receptors — reducing anxiety and promoting sleep. Also reduces uterine spasms and bloating.', dishes:'Hot chamomile with honey, iced chamomile lemonade, chamomile oat smoothie, tea lattes'},
      {name:'Pumpkin Seeds 🎃', why:'Highest food source of zinc which supports progesterone production. Also rich in magnesium and tryptophan — the precursor to sleep-regulating melatonin.', dishes:'Toasted pumpkin seeds, pumpkin seed butter, sprinkle on soups and salads, trail mix'},
      {name:'Dark Chocolate 🍫', why:'Magnesium and theobromine reduce cortisol and relax smooth muscles. Polyphenols boost serotonin. This is why chocolate cravings are biologically real in this phase.', dishes:'Melt into oat milk, chocolate bark with nuts, dip fruit, dark chocolate almond clusters'},
      {name:'Leafy Greens 🥬', why:'Calcium and magnesium in greens reduce water retention and breast tenderness. Vitamin K regulates prostaglandins that cause cramping during PMS.', dishes:'Warm spinach salad, Swiss chard sauté, arugula pasta, collard green wraps, green soup'},
      {name:'Complex Carbs', why:'Oats, whole wheat, lentils — slow-release carbs maintain stable blood sugar throughout the day, preventing the energy crashes and mood swings of the luteal phase.', dishes:'Overnight oats, whole grain toast, lentil soup, whole wheat pasta, oat energy bars'},
    ],
    workoutTip:'Moderate intensity — strength training, pilates, swimming. Focus on form.',
    supplements:['Magnesium','Calcium','Vitamin B6','Vitamin D']
  }
};

// ══════════════════════════════════════════════════════
// CALORIE ENGINE
// ══════════════════════════════════════════════════════
function calcTDEE(profile){
  profile = profile||APP.profile;
  if(!profile) return 2000;
  const {weight,height,dob,activity,goal} = profile;
  const age = dob ? Math.floor((Date.now()-new Date(dob).getTime())/(365.25*86400000)) : 25;
  const weightKg = (weight||140) / 2.2046; // profile stores lbs, convert to kg for formula
  const bmr = 10*weightKg + 6.25*(height||165) - 5*age - 161;
  const actMult = {sedentary:1.2,light:1.375,moderate:1.55,active:1.725}[activity]||1.375;
  const tdee = bmr * actMult;
  const goalAdj = {weight_loss:-300, muscle_gain:+200, maintenance:0}[goal]||0;
  const phase = getCurrentPhase(profile);
  const phaseAdj = PHASE_INFO[phase.name]?.calAdj||0;
  return Math.round(tdee + goalAdj + phaseAdj);
}
function calcMacros(tdee, goal){
  const split = {
    weight_loss:  {p:0.35, c:0.35, f:0.30},
    muscle_gain:  {p:0.30, c:0.45, f:0.25},
    maintenance:  {p:0.25, c:0.50, f:0.25}
  }[goal]||{p:0.25,c:0.50,f:0.25};
  return {
    protein: Math.round(tdee*split.p/4),
    carbs:   Math.round(tdee*split.c/4),
    fat:     Math.round(tdee*split.f/9)
  };
}
function calcBMI(p){ return p ? parseFloat(((p.weight/2.2046)/Math.pow((p.height||165)/100,2)).toFixed(1)) : null; } // weight in lbs→kg
function bmiCategory(bmi){
  if(bmi<18.5) return {label:'Underweight',color:'#3B82F6'};
  if(bmi<25)   return {label:'Normal Weight',color:'var(--success)'};
  if(bmi<30)   return {label:'Overweight',color:'var(--warning)'};
  return             {label:'Obese',color:'var(--danger)'};
}