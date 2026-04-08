// ══════════════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════════════
async function refreshDashboard(){
  APP.profile = await fsGet('profile','profile');
  if(!APP.profile) return;
  const p = APP.profile;
  const phase = getCurrentPhase(p);
  const pi = PHASE_INFO[phase.name];
  const today = APP.today;

  // Greeting
  const hr = new Date().getHours();
  // greeting set below
  document.getElementById('dash-greeting').textContent = (hr<12?'Good morning':hr<18?'Good afternoon':'Good evening')+', '+p.name+'! 👋';
  document.getElementById('dash-date').textContent = new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});

  // Phase banner
  const banner = document.getElementById('dash-phase-banner');
  banner.className = 'phase-banner '+phase.name;
  document.getElementById('dash-phase-name').textContent = pi.emoji+' '+pi.label;
  document.getElementById('dash-phase-desc').textContent = pi.desc.substring(0,90)+'…';
  document.getElementById('dash-phase-day').textContent = 'Day '+phase.day+' of '+phase.cycleLength;
  const daysUntil = phase.cycleLength - phase.day;
  document.getElementById('dash-next-period').textContent = 'Next period in ~'+daysUntil+' days';

  // Streak
  updateStreak();

  // Stats
  const foodLog = await fsGet('food_logs', today) || {};
  const totalCal = sumFoodLog(foodLog);
  const tdee = calcTDEE(p);
  document.getElementById('dash-cal-eaten').textContent = totalCal;
  document.getElementById('dash-cal-goal').textContent = 'Goal: '+tdee+' kcal';

  const water = await fsGet('water_logs',today) || {glasses:0};
  document.getElementById('dash-water').textContent = (water.glasses||0)+'/8';

  const workoutLog = await fsGet('workout_logs',today);
  document.getElementById('dash-workout-status').textContent = workoutLog?.completed ? '✅' : '—';
  document.getElementById('dash-workout-sub').textContent = workoutLog?.completed ? 'Done!' : 'Not logged';

  const sleepLog = await fsGet('sleep_logs',today);
  document.getElementById('dash-sleep-val').textContent = sleepLog?.hours ? sleepLog.hours.toFixed(1) : '—';

  // Tips
  renderAITips(phase, p, totalCal, tdee, water.glasses||0, sleepLog);

  // Phase foods
  const foodsEl = document.getElementById('dash-phase-foods');
  if(foodsEl){
    foodsEl.innerHTML = pi.foods.slice(0,6).map(f=>`
      <div style="background:var(--bg);border-radius:10px;padding:8px 12px;font-size:13px;font-weight:500">${typeof f==='object'?f.name:f}</div>`).join('');
  }

  // Workout preview
  renderWorkoutPreview(phase, p);
}

function renderAITips(phase, p, calEaten, tdee, waterGlasses, sleepLog){
  const el = document.getElementById('dash-tips');
  if(!el) return;
  const tips = generateTips(phase, p, calEaten, tdee, waterGlasses, sleepLog);
  el.innerHTML = tips.slice(0,3).map(t=>`
    <div class="tip-card">
      <div class="tip-icon">${t.icon}</div>
      <div class="tip-title">${t.title}</div>
      <div class="tip-text">${t.text}</div>
    </div>`).join('');
}

function generateTips(phase, p, calEaten, tdee, water, sleep){
  const pn = phase.name;
  const goal = p.goal;
  const bmi = calcBMI(p);
  const day = new Date().getDay();
  const tips = [];
  const pi = PHASE_INFO[pn];

  // Phase tip
  tips.push({icon:pi.emoji, title:pi.label+' — What to Focus On', text:pi.detail.substring(0,120)+'…'});

  // Nutrition tip
  if(calEaten===0) tips.push({icon:'🍽️',title:'Log Your Meals',text:'You haven\'t logged any food today. Tracking helps you stay within your '+tdee+' kcal goal and meet your '+goal.replace('_',' ')+' target.'});
  else if(calEaten < tdee*0.6) tips.push({icon:'⚡',title:'You Need More Energy',text:'You\'ve only eaten '+calEaten+' kcal of your '+tdee+' kcal goal. Low intake can hurt metabolism and increase cravings later.'});
  else if(calEaten > tdee*1.1 && goal==='weight_loss') tips.push({icon:'⚠️',title:'Over Your Calorie Goal',text:'You\'ve exceeded your '+tdee+' kcal target. Try lighter options for your next meal — phase foods like '+(typeof pi.foods[0]==='object'?pi.foods[0].name:pi.foods[0])+' are great choices.'});

  // Water tip
  if(water<4) tips.push({icon:'💧',title:'Hydrate!',text:'You\'ve only had '+water+' glasses of water today. During the '+pn+' phase, staying hydrated helps manage '+( pn==='menstrual'?'cramps and bloating':'energy and focus')+'.'});

  // Sleep tip
  if(!sleep) tips.push({icon:'😴',title:'Track Your Sleep',text:'Log tonight\'s sleep to see patterns. During the '+pn+' phase, quality sleep supports hormone balance and '+( pn==='luteal'?'reduces PMS symptoms':'energy levels')+'.'});
  else if(sleep.hours<6) tips.push({icon:'😴',title:'You Need More Sleep',text:'You only slept '+sleep.hours.toFixed(1)+' hours. The '+pn+' phase benefits from at least '+(p.sleepGoal||8)+' hours for hormonal recovery.'});

  // Phase-specific
  if(pn==='menstrual') tips.push({icon:'🫀',title:'Iron is Key This Phase',text:'Your iron needs are higher now. Load up on lentils, spinach, and pair with Vitamin C (lemon water, orange) to maximise absorption.'});
  if(pn==='follicular') tips.push({icon:'🚀',title:'Energy is Rising — Use It!',text:'Estrogen boost means this is the best time to try new workouts, start new projects, and push your limits in the gym.'});
  if(pn==='ovulatory') tips.push({icon:'💪',title:'Your Strongest Phase',text:'Testosterone peaks now — go for personal records. Higher pain tolerance and coordination make this perfect for heavy lifting or HIIT.'});
  if(pn==='luteal') tips.push({icon:'🧘',title:'Manage PMS with Magnesium',text:'Magnesium deficiency worsens PMS. Eat almonds, pumpkin seeds, and dark chocolate. Consider a magnesium supplement if symptoms are severe.'});

  // PCOS
  if(p.conditions?.includes('PCOS')) tips.push({icon:'🌿',title:'PCOS Tip',text:'Low-GI carbs and regular meals help manage insulin resistance. Prioritise protein at each meal and avoid long gaps between eating.'});

  // Fitness level
  if(p.fitnessLevel==='beginner') tips.push({icon:'🌱',title:'Building Your Foundation',text:'Consistency beats intensity at your stage. Aim for 3–4 sessions this week. Proper form now prevents injuries later.'});

  // Monday motivation
  if(day===1) tips.push({icon:'🌟',title:'New Week, New Goals',text:'Set 3 small, specific goals for this week. Research shows weekly micro-goals improve habit formation by 40% compared to monthly goals.'});

  return tips.filter(Boolean).slice(0,5);
}

async function renderWorkoutPreview(phase, p){
  const el = document.getElementById('dash-workout-preview');
  if(!el) return;
  const exercises = getExercisesForPhase(phase.name, p.exerciseTypes||['home'], p.fitnessLevel||'beginner');
  if(!exercises.length){ el.innerHTML='<div class="empty-state"><div class="empty-state-icon">💪</div><div class="empty-state-text">Set exercise preferences in Profile</div></div>'; return; }
  el.innerHTML = exercises.slice(0,3).map(ex=>`
    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border)">
      <div>
        <div style="font-weight:600;font-size:13px">${ex.name}</div>
        <div style="font-size:12px;color:var(--muted)">${ex.muscleGroup} · ${ex.sets}×${ex.reps}</div>
      </div>
      <span class="badge badge-${ex.level}">${ex.level}</span>
    </div>`).join('');
}

async function updateStreak(){
  const el = document.getElementById('dash-streak');
  if(!el) return;
  let streak = await fsGet('streak','streak') || {count:0, lastDate:''};
  const today = todayStr();
  const yesterday = addDays(today,-1);
  if(streak.lastDate===today){
    // already updated today
  } else if(streak.lastDate===yesterday){
    streak.count = (streak.count||0)+1; streak.lastDate=today;
    await fsSet('streak','streak',streak);
  } else if(streak.lastDate!==today){
    streak.count=1; streak.lastDate=today;
    await fsSet('streak','streak',streak);
  }
  const streakText = streak.count>0 ? '🔥 '+streak.count+' day streak' : '';
  el.textContent = streakText;
  const topStreakEl = document.getElementById('topnav-streak');
  if(topStreakEl) topStreakEl.textContent = streakText;
}

// ══════════════════════════════════════════════════════
// FOOD LOG HELPERS
// ══════════════════════════════════════════════════════
const MEALS = ['breakfast','morning_snack','lunch','evening_snack','dinner'];
const MEAL_LABELS = {breakfast:'🌅 Breakfast',morning_snack:'🍎 Morning Snack',lunch:'☀️ Lunch',evening_snack:'🫐 Evening Snack',dinner:'🌙 Dinner'};

function sumFoodLog(log){
  let total = 0;
  MEALS.forEach(m=>{ (log[m]||[]).forEach(item=>{ total+=item.calories||0; }); });
  return Math.round(total);
}
function sumMacros(log){
  const t={protein:0,carbs:0,fat:0,fiber:0,iron:0,calcium:0,magnesium:0,vitaminC:0};
  MEALS.forEach(m=>{ (log[m]||[]).forEach(item=>{
    t.protein+=(item.protein||0); t.carbs+=(item.carbs||0); t.fat+=(item.fat||0);
    t.fiber+=(item.fiber||0); t.iron+=(item.iron||0); t.calcium+=(item.calcium||0);
    t.magnesium+=(item.magnesium||0); t.vitaminC+=(item.vitaminC||0);
  }); });
  Object.keys(t).forEach(k=>{ t[k]=parseFloat(t[k].toFixed(1)); });
  return t;
}