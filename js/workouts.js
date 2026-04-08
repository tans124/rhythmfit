// ══════════════════════════════════════════════════════
// EXERCISE DATABASE
// ══════════════════════════════════════════════════════
const EXERCISE_DB = [
  // GYM BEGINNER
  {name:'Goblet Squat',type:'gym',muscleGroup:'Legs',level:'beginner',phases:['follicular','ovulatory'],sets:3,reps:'12-15',instructions:'Hold dumbbell at chest, feet shoulder-width. Squat keeping chest up and knees tracking toes.',restTime:'60s'},
  {name:'Dumbbell Lunges',type:'gym',muscleGroup:'Legs',level:'beginner',phases:['follicular','ovulatory','luteal'],sets:3,reps:'10 each',instructions:'Step forward, lower back knee toward floor. Keep front knee over ankle.',restTime:'60s'},
  {name:'Lat Pulldown',type:'gym',muscleGroup:'Back',level:'beginner',phases:['follicular','luteal'],sets:3,reps:'12',instructions:'Grip bar wider than shoulders, pull to upper chest. Squeeze shoulder blades.',restTime:'60s'},
  {name:'Chest Press Machine',type:'gym',muscleGroup:'Chest',level:'beginner',phases:['follicular','ovulatory'],sets:3,reps:'12',instructions:'Sit with back flat, push handles forward. Control the return.',restTime:'60s'},
  {name:'Seated Row',type:'gym',muscleGroup:'Back',level:'beginner',phases:['follicular','luteal'],sets:3,reps:'12',instructions:'Pull handles to lower chest, elbows back. Keep back straight throughout.',restTime:'60s'},
  {name:'Leg Press',type:'gym',muscleGroup:'Legs',level:'beginner',phases:['follicular','ovulatory'],sets:3,reps:'15',instructions:'Feet shoulder-width on platform. Lower to 90° and press back up.',restTime:'90s'},
  {name:'Dumbbell Shoulder Press',type:'gym',muscleGroup:'Shoulders',level:'beginner',phases:['follicular','ovulatory'],sets:3,reps:'12',instructions:'Press dumbbells overhead from shoulder height. Lower with control.',restTime:'60s'},
  {name:'Bicep Curl',type:'gym',muscleGroup:'Arms',level:'beginner',phases:['follicular','luteal'],sets:3,reps:'12',instructions:'Curl with controlled motion. Keep elbows pinned to sides.',restTime:'45s'},
  // GYM INTERMEDIATE
  {name:'Barbell Squat',type:'gym',muscleGroup:'Legs',level:'intermediate',phases:['follicular','ovulatory'],sets:4,reps:'8-10',instructions:'Bar on upper traps, feet shoulder-width. Deep squat, drive through heels.',restTime:'90s'},
  {name:'Romanian Deadlift',type:'gym',muscleGroup:'Hamstrings',level:'intermediate',phases:['follicular','ovulatory','luteal'],sets:4,reps:'10',instructions:'Hip hinge with soft knee bend, bar close to legs. Feel hamstring stretch.',restTime:'90s'},
  {name:'Bench Press',type:'gym',muscleGroup:'Chest',level:'intermediate',phases:['follicular','ovulatory'],sets:4,reps:'8',instructions:'Bar to mid-chest, press up. Retract shoulder blades.',restTime:'90s'},
  {name:'Hip Thrust',type:'gym',muscleGroup:'Glutes',level:'intermediate',phases:['follicular','ovulatory','luteal'],sets:4,reps:'12',instructions:'Shoulders on bench, bar over hips. Drive hips up, squeeze glutes at top.',restTime:'60s'},
  {name:'Pull-ups (Assisted)',type:'gym',muscleGroup:'Back',level:'intermediate',phases:['follicular','ovulatory'],sets:3,reps:'8',instructions:'Full range of motion. Pull chest to bar, lower with control.',restTime:'90s'},
  // GYM ADVANCED
  {name:'Conventional Deadlift',type:'gym',muscleGroup:'Full Body',level:'advanced',phases:['follicular','ovulatory'],sets:5,reps:'5',instructions:'Hip-width stance, grip outside legs. Brace core, pull bar along shins, lock out at top.',restTime:'2-3min'},
  {name:'Back Squat',type:'gym',muscleGroup:'Legs',level:'advanced',phases:['follicular','ovulatory'],sets:5,reps:'5',instructions:'Heavy compound squat. Brace core, hit full depth.',restTime:'2-3min'},
  {name:'Overhead Press',type:'gym',muscleGroup:'Shoulders',level:'advanced',phases:['follicular','ovulatory'],sets:4,reps:'6',instructions:'Press barbell overhead from rack. Full lockout at top.',restTime:'2min'},
  // HOME BEGINNER
  {name:'Bodyweight Squat',type:'home',muscleGroup:'Legs',level:'beginner',phases:['follicular','ovulatory','luteal'],sets:3,reps:'15',instructions:'Feet shoulder-width, arms forward. Squat to parallel keeping chest up.',restTime:'45s'},
  {name:'Glute Bridge',type:'home',muscleGroup:'Glutes',level:'beginner',phases:['follicular','luteal','menstrual'],sets:3,reps:'15',instructions:'Lie on back, feet flat. Drive hips up, squeeze glutes at top.',restTime:'45s'},
  {name:'Knee Push-up',type:'home',muscleGroup:'Chest',level:'beginner',phases:['follicular','luteal'],sets:3,reps:'12',instructions:'From knees, lower chest to floor, push back up.',restTime:'45s'},
  {name:'Bird Dog',type:'home',muscleGroup:'Core',level:'beginner',phases:['menstrual','luteal'],sets:3,reps:'10 each',instructions:'From all fours, extend opposite arm and leg. Hold 2 seconds.',restTime:'45s'},
  {name:'Wall Push-up',type:'home',muscleGroup:'Chest',level:'beginner',phases:['menstrual'],sets:3,reps:'15',instructions:'Stand arm\'s length from wall. Lean in and push back out.',restTime:'30s'},
  // HOME INTERMEDIATE
  {name:'Jump Squat',type:'home',muscleGroup:'Legs',level:'intermediate',phases:['follicular','ovulatory'],sets:3,reps:'15',instructions:'Squat down then explode up. Land softly.',restTime:'60s'},
  {name:'Full Push-up',type:'home',muscleGroup:'Chest',level:'intermediate',phases:['follicular','ovulatory'],sets:3,reps:'12',instructions:'Full plank position. Lower chest to ground, push back up.',restTime:'60s'},
  {name:'Mountain Climber',type:'home',muscleGroup:'Core',level:'intermediate',phases:['follicular','ovulatory'],sets:3,reps:'30s',instructions:'Plank position, drive knees to chest alternately as fast as possible.',restTime:'45s'},
  {name:'Single-leg Glute Bridge',type:'home',muscleGroup:'Glutes',level:'intermediate',phases:['follicular','luteal'],sets:3,reps:'12 each',instructions:'One leg extended, drive other hip up. Full extension at top.',restTime:'45s'},
  // HOME ADVANCED
  {name:'Pistol Squat',type:'home',muscleGroup:'Legs',level:'advanced',phases:['follicular','ovulatory'],sets:3,reps:'8 each',instructions:'Single-leg squat to full depth. Use arms for balance.',restTime:'90s'},
  {name:'Explosive Push-up',type:'home',muscleGroup:'Chest',level:'advanced',phases:['follicular','ovulatory'],sets:4,reps:'8',instructions:'Push up with enough force to clap hands at top.',restTime:'90s'},
  // YOGA
  {name:'Child\'s Pose',type:'yoga',muscleGroup:'Full Body',level:'beginner',phases:['menstrual'],sets:1,reps:'90s hold',instructions:'Kneel and sink hips to heels, arms extended forward. Breathe deeply.',restTime:'0s'},
  {name:'Supta Baddha Konasana',type:'yoga',muscleGroup:'Hips',level:'beginner',phases:['menstrual'],sets:1,reps:'3min hold',instructions:'Lie on back, soles of feet together. Let hips open. Restorative pose.',restTime:'0s'},
  {name:'Cat-Cow',type:'yoga',muscleGroup:'Spine',level:'beginner',phases:['menstrual','follicular'],sets:1,reps:'10 breaths',instructions:'On all fours, arch and round spine with each breath.',restTime:'0s'},
  {name:'Sun Salutation A',type:'yoga',muscleGroup:'Full Body',level:'beginner',phases:['follicular','ovulatory'],sets:5,reps:'1 flow',instructions:'Flow through mountain, forward fold, plank, updog, downdog.',restTime:'30s'},
  {name:'Warrior I',type:'yoga',muscleGroup:'Legs',level:'beginner',phases:['follicular','ovulatory'],sets:1,reps:'60s each',instructions:'Front knee bent at 90°, back foot angled 45°. Arms overhead.',restTime:'0s'},
  {name:'Warrior II',type:'yoga',muscleGroup:'Legs',level:'beginner',phases:['follicular','ovulatory'],sets:1,reps:'60s each',instructions:'Front knee over ankle, back leg straight. Arms parallel to floor.',restTime:'0s'},
  {name:'Pigeon Pose',type:'yoga',muscleGroup:'Hips',level:'intermediate',phases:['luteal'],sets:1,reps:'2min each',instructions:'Deep hip opener. Front leg bent, back leg extended. Allow hips to sink.',restTime:'0s'},
  {name:'Seated Spinal Twist',type:'yoga',muscleGroup:'Spine',level:'beginner',phases:['luteal','follicular'],sets:1,reps:'60s each',instructions:'Seated twist. Helps with digestion and bloating during luteal phase.',restTime:'0s'},
  {name:'Legs Up the Wall',type:'yoga',muscleGroup:'Full Body',level:'beginner',phases:['menstrual'],sets:1,reps:'5min hold',instructions:'Lie on back, legs up wall at 90°. Deeply restorative for cramps.',restTime:'0s'},
  // CARDIO
  {name:'Brisk Walk',type:'cardio',muscleGroup:'Full Body',level:'beginner',phases:['menstrual','luteal'],sets:1,reps:'20-30 min',instructions:'Maintain a pace where you can hold a conversation but are slightly breathless.',restTime:'0s'},
  {name:'Light Jog',type:'cardio',muscleGroup:'Full Body',level:'beginner',phases:['follicular','luteal'],sets:1,reps:'20 min',instructions:'Easy conversational pace. Focus on form and breathing.',restTime:'0s'},
  {name:'Jump Rope',type:'cardio',muscleGroup:'Full Body',level:'intermediate',phases:['follicular','ovulatory'],sets:5,reps:'2 min',instructions:'Consistent rhythm. Mix single and double jumps.',restTime:'60s'},
  {name:'HIIT Sprints',type:'cardio',muscleGroup:'Full Body',level:'intermediate',phases:['follicular','ovulatory'],sets:8,reps:'30s on/30s off',instructions:'Sprint at 85% effort. Walk during recovery intervals.',restTime:'30s'},
  {name:'Cycling',type:'cardio',muscleGroup:'Legs',level:'beginner',phases:['follicular','ovulatory','luteal'],sets:1,reps:'30 min',instructions:'Moderate resistance. Maintain 70-90 RPM cadence.',restTime:'0s'},
  // DANCE
  {name:'Zumba Basics',type:'dance',muscleGroup:'Full Body',level:'beginner',phases:['follicular','ovulatory'],sets:1,reps:'30 min',instructions:'Follow basic salsa, cumbia, and merengue steps. Have fun!',restTime:'0s'},
  {name:'Bollywood Dance',type:'dance',muscleGroup:'Full Body',level:'beginner',phases:['follicular','ovulatory'],sets:1,reps:'30 min',instructions:'High-energy dance mixing classical and modern Indian moves.',restTime:'0s'},
  {name:'Zumba Intermediate',type:'dance',muscleGroup:'Full Body',level:'intermediate',phases:['follicular','ovulatory'],sets:1,reps:'45 min',instructions:'More complex footwork and hip movements. High cardio.',restTime:'0s'}
];

function getExercisesForPhase(phaseName, exerciseTypes, fitnessLevel){
  return EXERCISE_DB.filter(ex=>{
    const typeMatch = !exerciseTypes||exerciseTypes.length===0 || exerciseTypes.includes(ex.type);
    const phaseMatch = ex.phases.includes(phaseName);
    const levelMatch = ex.level === fitnessLevel || (fitnessLevel==='intermediate'&&ex.level==='beginner') || (fitnessLevel==='advanced');
    return typeMatch && phaseMatch && levelMatch;
  });
}

// ══════════════════════════════════════════════════════
// WORKOUTS PAGE
// ══════════════════════════════════════════════════════
async function refreshWorkouts(){
  APP.profile = await fsGet('profile','profile');
  if(!APP.profile) return;
  const p = APP.profile;
  const phase = getCurrentPhase(p);
  const pi = PHASE_INFO[phase.name];

  // Phase recommendation
  document.getElementById('workout-phase-note').textContent = pi.emoji+' '+pi.label+' — Workout Focus';
  document.getElementById('workout-phase-reason').textContent = pi.workoutTip;

  // AI suggestions
  renderWorkoutAISuggestions(phase, p);

  // Type tabs
  renderWorkoutTabs(phase, p);

  // History
  renderWorkoutHistory();

  // Fitness level progress
  renderFitnessLevelProgress(p);
}

function renderWorkoutAISuggestions(phase, p){
  const el = document.getElementById('workout-ai-suggestions');
  const label = document.getElementById('workout-ai-phase-label');
  if(!el) return;
  if(label) label.textContent = PHASE_INFO[phase.name].label;
  const pn = phase.name;
  const fl = p.fitnessLevel||'beginner';
  const suggestions = [];

  if(pn==='menstrual') suggestions.push('• 🧘 Your body needs gentle movement today. Yin yoga and walking will help with cramps and energy without taxing your system.','• 💊 Iron is depleting during your period — pair iron-rich foods with Vitamin C to maximise absorption and maintain energy.','• 🌡️ Heat therapy (hot water bottle) combined with light stretching reduces menstrual cramps more effectively than stretching alone.');
  if(pn==='follicular') suggestions.push('• 🚀 Estrogen is rising fast — your strength and endurance are increasing daily. This week is ideal for trying new exercises or increasing weights.','• 💪 Your recovery time is shorter in this phase. You can train 5–6 days if you feel good.','• 🧠 Coordination and reaction time are at their monthly peak — perfect for dance, HIIT combos, or sport.');
  if(pn==='ovulatory') suggestions.push('• 🏆 Go for personal records today! Testosterone peaks alongside estrogen — your maximum strength is highest right now.','• ⚡ High pain tolerance in this phase means you can push harder in HIIT or heavy compound lifts.','• 🎯 Motor control and balance are optimal — great for skill work, yoga inversions, or complex movement patterns.');
  if(pn==='luteal') suggestions.push('• 🌿 Switch to strength training with moderate weight and higher reps. Progesterone supports muscle building but increases injury risk from explosive movements.','• 🍫 Magnesium-rich foods (dark chocolate, pumpkin seeds) before workouts reduce muscle fatigue and cramp likelihood.','• 😴 Your body temperature is slightly higher — stay extra hydrated and reduce session intensity as PMS symptoms increase.');

  if(fl==='beginner') suggestions.push('• 🌱 Focus on form over weight. Record yourself to check technique — injuries from bad form set beginners back weeks.');
  if(fl==='advanced'&&pn!=='menstrual') suggestions.push('• 📈 Consider periodisation: heavy compound days vs. accessory/volume days to maximise gains across your cycle.');

  el.innerHTML = suggestions.map(s=>`<div style="margin-bottom:8px;font-size:13px;line-height:1.6">${s}</div>`).join('');
}

// ── GLOBAL WORKOUT CONTEXT (fixes closure/toString bug) ──
const WORKOUT_CTX = {phase:null,profile:null,activeType:null,activeCategory:null,activeDifficulty:null};

// ── STRETCHING DATABASE ──────────────────────────────────
// Muscle-group → array of stretches (duration in seconds)
const STRETCHING_DB = {
  'Chest':     [{name:'Chest Opener Stretch',      dur:30, instructions:'Clasp hands behind back, squeeze shoulder blades together and lift chest. Hold and breathe.'},
                {name:'Doorway Chest Stretch',      dur:30, instructions:'Place forearms on a doorframe at shoulder height. Step forward until you feel a stretch across the chest.'}],
  'Back':      [{name:'Cat-Cow Stretch',            dur:40, instructions:'On hands and knees. Inhale and arch back down (cow), exhale and round spine up (cat). Repeat slowly.'},
                {name:"Child's Pose",               dur:40, instructions:'Kneel and sit back on heels. Reach both arms forward on the floor. Breathe deeply into your back.'}],
  'Shoulders': [{name:'Cross-Body Shoulder Stretch',dur:30, instructions:'Pull one arm straight across your chest with the opposite hand. Hold 15 seconds each side.'},
                {name:'Overhead Tricep Stretch',    dur:30, instructions:'Raise one arm overhead, bend at elbow behind head. Use other hand to gently press elbow further back.'}],
  'Arms':      [{name:'Wrist Circles',              dur:20, instructions:'Extend both arms forward and slowly circle wrists 10 times in each direction.'},
                {name:'Bicep Wall Stretch',          dur:30, instructions:'Place palm flat on wall behind you with fingers pointing down. Gently rotate away from the wall.'}],
  'Legs':      [{name:'Standing Quad Stretch',      dur:35, instructions:'Balance on one leg, pull the opposite foot up to your glute. Hold 15 seconds each side. Use a wall if needed.'},
                {name:'Standing Hamstring Stretch',  dur:35, instructions:'Step one foot forward, hinge at hips keeping back flat and chest up. Feel the stretch in the back of the thigh.'},
                {name:'Calf Stretch',               dur:30, instructions:'Step one foot back, press heel into floor, bend front knee. Hold 15 seconds then switch.'}],
  'Hamstrings':[{name:'Standing Hamstring Stretch',  dur:35, instructions:'Step one foot forward, hinge at hips keeping back flat. Feel the pull behind the knee and thigh.'},
                {name:'Seated Forward Fold',        dur:45, instructions:'Sit with legs extended. Inhale to lengthen spine, exhale and reach toward your feet. Keep back flat.'}],
  'Glutes':    [{name:'Figure-4 Glute Stretch',    dur:45, instructions:'Lie on your back. Cross one ankle over the opposite knee. Pull both legs toward your chest. Hold each side 20 seconds.'},
                {name:'Pigeon Pose',                dur:50, instructions:'From a plank, bring one knee forward behind the same-side wrist. Lower hips toward the floor. Hold each side.'}],
  'Core':      [{name:'Cat-Cow Stretch',            dur:40, instructions:'On hands and knees. Arch back down on inhale, round spine up on exhale. Move slowly with breath.'},
                {name:'Cobra Stretch',              dur:35, instructions:'Lie face down. Place hands under shoulders, press up lifting chest off floor. Keep hips down and breathe.'},
                {name:'Seated Torso Twist',         dur:30, instructions:'Sit tall, cross-legged. Place one hand on the opposite knee and twist your torso gently. Hold 15 seconds each side.'}],
  'Full Body': [{name:"World's Greatest Stretch",  dur:45, instructions:'Step into a lunge, place same-side hand on floor, rotate opposite arm up toward the ceiling. Alternate sides.'},
                {name:'Standing Forward Fold',      dur:40, instructions:'Stand feet hip-width apart. Soften knees, hinge at hips and let your upper body hang heavy. Hold and breathe.'},
                {name:'Hip Circles',               dur:30, instructions:'Stand feet wide, hands on hips. Make large slow circles with your hips — 8 each direction.'}],
  'Hips':      [{name:'Hip Flexor Lunge Stretch',  dur:45, instructions:'Step one foot forward into a low lunge, lower the back knee down. Push hips forward and down. Hold each side 20 seconds.'},
                {name:'Figure-4 Glute Stretch',    dur:45, instructions:'Lie on your back, cross ankle over the opposite knee, pull both legs in. Hold each side 20 seconds.'}],
  'Spine':     [{name:'Cat-Cow Stretch',            dur:40, instructions:'Move between cat and cow poses slowly with your breath. Inhale drop belly, exhale round back.'},
                {name:'Seated Torso Twist',         dur:30, instructions:'Sit tall, place one hand on opposite knee, gently rotate. Hold 15 seconds each side.'}],
};

// Always start with these universal warm-up moves regardless of muscle group
const UNIVERSAL_WARMUP_STRETCHES = [
  {name:'Neck Rolls',                dur:25, instructions:'Drop your chin to chest. Slowly roll head to one shoulder, back, the other shoulder. 5 circles each direction. Keep it gentle.'},
  {name:'Arm Circles',               dur:25, instructions:'Extend arms out to the sides. Make small circles 10 times forward, then 10 backward. Gradually increase circle size.'},
  {name:'Hip Flexor Lunge Stretch',  dur:40, instructions:'Step one foot forward into a low lunge, lower back knee down. Push hips forward gently. Hold 20 seconds each side.'},
];

// ── CIRCUIT PLAN BUILDER ─────────────────────────────────
// Builds a flat exercise array: warm-up → circuit rounds of all exercises
// Dynamically fits within the user's chosen duration.
function buildCircuitPlan(exercises, userReps, durationMinutes){
  const totalSeconds = durationMinutes * 60;

  // 1. Pick relevant stretches
  const muscles = [...new Set(exercises.map(e => e.muscleGroup))];
  const seen = new Set();
  const stretches = [...UNIVERSAL_WARMUP_STRETCHES];
  seen.add('Neck Rolls'); seen.add('Arm Circles'); seen.add('Hip Flexor Lunge Stretch');

  muscles.forEach(m => {
    (STRETCHING_DB[m] || []).forEach(s => {
      if(!seen.has(s.name)){ seen.add(s.name); stretches.push(s); }
    });
  });
  const warmupStretches = stretches.slice(0, 6); // cap at 6 stretches

  // 2. Estimate time
  const warmupSec  = warmupStretches.reduce((a, s) => a + s.dur + 8, 0); // +8s transition
  const cooldownSec = 90;
  const mainSec    = Math.max(0, totalSeconds - warmupSec - cooldownSec);

  // Time per exercise per round: reps × 3s + 20s between
  const secPerExercise = (userReps * 3) + 20;
  // Time per round: all exercises + 60s round rest
  const secPerRound = (exercises.length * secPerExercise) + 60;

  let numRounds = Math.max(1, Math.floor(mainSec / secPerRound));
  numRounds = Math.min(numRounds, 6);

  const estimatedSec = warmupSec + (numRounds * secPerRound) - 60 + cooldownSec;

  // 3. Build flat plan array
  const plan = [];

  // Warm-up stretches (isStretch: true — player shows these differently)
  warmupStretches.forEach(s => {
    plan.push({
      name: s.name,
      muscleGroup: 'Warm-up',
      sets: 1,
      reps: `${s.dur}s hold`,
      instructions: s.instructions,
      restTime: '8s',
      isStretch: true,
      level: 'warmup',
      type: 'stretch',
      phases: ['menstrual','follicular','ovulatory','luteal'],
    });
  });

  // Main circuit: all exercises once per round
  for(let round = 1; round <= numRounds; round++){
    exercises.forEach(ex => {
      plan.push({
        ...ex,
        sets: 1,
        reps: String(userReps),
        roundNum: round,
        totalRounds: numRounds,
        restTime: '20s',
        isStretch: false,
      });
    });
  }

  return { plan, numRounds, numExercises: exercises.length, warmupCount: warmupStretches.length, warmupSec, estimatedSec };
}

// ── PRE-WORKOUT SETUP STATE ──────────────────────────────
let _pwQKey = null; // currently staged workout queue key

function showPreWorkoutModal(qKey){
  _pwQKey = qKey;
  const exercises = WORKOUT_QUEUE[qKey] || [];
  const cat   = WORKOUT_CTX.activeCategory || 'Workout';
  const level = WORKOUT_CTX.activeDifficulty || '';
  const profile = WORKOUT_CTX.profile || {};
  const defaultDur = parseInt(profile.duration) || 30;

  // Set summary
  const sumEl = document.getElementById('pw-summary');
  if(sumEl) sumEl.textContent = `${cat} · ${level.charAt(0).toUpperCase()+level.slice(1)} · ${exercises.length} exercises`;

  // Select profile duration by default
  document.querySelectorAll('#pw-dur-sel .card-option').forEach(el => {
    el.classList.toggle('selected', parseInt(el.dataset.value) === defaultDur);
  });
  // Default 12 reps
  document.querySelectorAll('#pw-reps-sel .card-option').forEach(el => {
    el.classList.toggle('selected', el.dataset.value === '12');
  });

  _updatePWCalc();
  openModal('pre-workout-modal');
}

function _updatePWCalc(){
  const repsEl = document.querySelector('#pw-reps-sel .card-option.selected');
  const durEl  = document.querySelector('#pw-dur-sel .card-option.selected');
  const reps   = parseInt(repsEl?.dataset.value || 12);
  const previewEl = document.getElementById('pw-preview');
  if(!previewEl) return;

  if(_pwTanyaMode){
    const tPlan = (typeof TANYA_WORKOUT !== 'undefined') ? TANYA_WORKOUT.currentPlan : null;
    if(!tPlan){ previewEl.innerHTML = ''; return; }
    const dur = tPlan.requestedDuration || 30;
    const mainExs = tPlan.exercises.filter(e => e.stage === 'main');
    const warmupExs = tPlan.exercises.filter(e => e.isStretch && e.stage !== 'cooldown');
    const cooldownExs = tPlan.exercises.filter(e => e.stage === 'cooldown');
    const warmupSec = warmupExs.reduce((a,e) => a + (e.sets*(e.reps*e.repSeconds+e.restSeconds)), 0);
    const cooldownSec = cooldownExs.reduce((a,e) => a + (e.reps*e.repSeconds+e.restSeconds), 0);
    const mainSec = Math.max(0, dur*60 - warmupSec - cooldownSec);
    const secPerRound = mainExs.length * (reps*3 + 20);
    const numRounds = Math.max(1, Math.min(6, Math.floor(mainSec/secPerRound)));
    const estMin = Math.round((warmupSec + numRounds*secPerRound + cooldownSec)/60);
    previewEl.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px;text-align:center">
        <div style="background:white;border-radius:10px;padding:10px">
          <div style="font-size:20px;font-weight:700;color:var(--primary)">${warmupExs.length}</div>
          <div style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin-top:2px">warm-up</div>
        </div>
        <div style="background:white;border-radius:10px;padding:10px">
          <div style="font-size:20px;font-weight:700;color:var(--primary)">${numRounds}</div>
          <div style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin-top:2px">rounds</div>
        </div>
        <div style="background:white;border-radius:10px;padding:10px">
          <div style="font-size:20px;font-weight:700;color:var(--primary)">~${estMin}</div>
          <div style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin-top:2px">total min</div>
        </div>
      </div>
      <div style="font-size:12px;color:var(--muted);line-height:1.7">
        🧘 <strong style="color:var(--text)">${warmupExs.length} warm-up</strong> exercises to start<br>
        💪 <strong style="color:var(--text)">${mainExs.length} exercises × ${numRounds} rounds</strong> — circuit style<br>
        🔢 <strong style="color:var(--text)">${reps} reps</strong> per exercise · 20s rest between exercises<br>
        ⏱ Estimated <strong style="color:var(--text)">~${estMin} min</strong> total
      </div>`;
    return;
  }

  const dur    = parseInt(durEl?.dataset.value || 30);
  const exercises = WORKOUT_QUEUE[_pwQKey] || [];

  const { numRounds, numExercises, warmupCount, warmupSec, estimatedSec } = buildCircuitPlan(exercises, reps, dur);
  const estMin = Math.round(estimatedSec / 60);

  previewEl.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px;text-align:center">
      <div style="background:white;border-radius:10px;padding:10px">
        <div style="font-size:20px;font-weight:700;color:var(--primary)">${Math.round(warmupSec/60)}</div>
        <div style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin-top:2px">min warm-up</div>
      </div>
      <div style="background:white;border-radius:10px;padding:10px">
        <div style="font-size:20px;font-weight:700;color:var(--primary)">${numRounds}</div>
        <div style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin-top:2px">rounds</div>
      </div>
      <div style="background:white;border-radius:10px;padding:10px">
        <div style="font-size:20px;font-weight:700;color:var(--primary)">~${estMin}</div>
        <div style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin-top:2px">total min</div>
      </div>
    </div>
    <div style="font-size:12px;color:var(--muted);line-height:1.7">
      🧘 <strong style="color:var(--text)">${warmupCount} stretches</strong> to warm up the right muscles<br>
      💪 <strong style="color:var(--text)">${numExercises} exercises × ${numRounds} rounds</strong> — circuit style (all exercises, then repeat)<br>
      🔢 <strong style="color:var(--text)">${reps} reps</strong> per exercise per round · 20s rest between exercises<br>
      ⏱ Estimated <strong style="color:var(--text)">~${estMin} min</strong> for a ${dur} min session
    </div>`;
}

let _pwTanyaMode = false;

function showTanyaPreWorkoutModal(){
  _pwTanyaMode = true;
  _pwQKey = null;
  const tPlan = (typeof TANYA_WORKOUT !== 'undefined') ? TANYA_WORKOUT.currentPlan : null;
  if(!tPlan){ startWorkoutPlayer(); return; }

  const dur = tPlan.requestedDuration || 30;
  const focus = tPlan.focus || 'Workout';
  const level = tPlan.level || '';

  const sumEl = document.getElementById('pw-summary');
  if(sumEl) sumEl.textContent = `${focus} · ${level.charAt(0).toUpperCase()+level.slice(1)} · ${dur} min`;

  // Pre-select duration matching the plan
  document.querySelectorAll('#pw-dur-sel .card-option').forEach(el => {
    el.classList.toggle('selected', parseInt(el.dataset.value) === dur);
  });
  // Default 12 reps
  document.querySelectorAll('#pw-reps-sel .card-option').forEach(el => {
    el.classList.toggle('selected', el.dataset.value === '12');
  });

  // Hide duration selector — already chosen in the builder
  const durSel = document.getElementById('pw-dur-sel');
  if(durSel) durSel.closest('.form-group').style.display = 'none';

  _updatePWCalc();
  openModal('pre-workout-modal');
}

function _confirmStartWorkout(){
  const repsEl = document.querySelector('#pw-reps-sel .card-option.selected');
  const durEl  = document.querySelector('#pw-dur-sel .card-option.selected');
  const reps   = parseInt(repsEl?.dataset.value || 12);

  closeModal('pre-workout-modal');

  // Restore duration selector visibility
  const durSel = document.getElementById('pw-dur-sel');
  if(durSel) durSel.closest('.form-group').style.display = '';

  if(_pwTanyaMode){
    _pwTanyaMode = false;
    _confirmTanyaCircuitStart(reps);
    return;
  }

  const exercises = WORKOUT_QUEUE[_pwQKey] || [];
  const dur    = parseInt(durEl?.dataset.value || 30);
  const { plan } = buildCircuitPlan(exercises, reps, dur);
  startWorkoutPlayer(plan);
}

function _confirmTanyaCircuitStart(userReps){
  const tPlan = (typeof TANYA_WORKOUT !== 'undefined') ? TANYA_WORKOUT.currentPlan : null;
  if(!tPlan){ startWorkoutPlayer(); return; }

  const dur = tPlan.requestedDuration || 30;
  const warmupExs  = tPlan.exercises.filter(e => e.isStretch && e.stage !== 'cooldown');
  const cooldownExs = tPlan.exercises.filter(e => e.stage === 'cooldown');
  const mainExs    = tPlan.exercises.filter(e => e.stage === 'main');

  if(!mainExs.length){ startWorkoutPlayer(); return; }

  // Calculate rounds based on available time
  const warmupSec   = warmupExs.reduce((a,e)  => a + (e.sets*(e.reps*e.repSeconds + e.restSeconds)), 0);
  const cooldownSec = cooldownExs.reduce((a,e) => a + (e.reps*e.repSeconds + e.restSeconds), 0);
  const totalSec    = dur * 60;
  const mainSec     = Math.max(0, totalSec - warmupSec - cooldownSec);
  const secPerExercise = userReps * 3 + 20; // ~3s/rep + 20s rest
  const secPerRound = mainExs.length * secPerExercise;
  const numRounds   = Math.max(1, Math.min(6, Math.floor(mainSec / secPerRound)));

  // Build circuit plan: warmup → [round×N] → cooldown
  const circuitExercises = [
    ...warmupExs.map(e => ({...e, sets:1})),
  ];
  for(let r=1; r<=numRounds; r++){
    mainExs.forEach(e => {
      circuitExercises.push({
        ...e,
        sets: 1,
        reps: userReps,
        repSeconds: 3,
        restSeconds: 20,
        id: e.id + '-r' + r,
        _roundNum: r,
        _totalRounds: numRounds
      });
    });
  }
  circuitExercises.push(...cooldownExs.map(e => ({...e, sets:1})));

  // Override plan exercises
  TANYA_WORKOUT.currentPlan = {
    ...tPlan,
    exercises: circuitExercises,
    _circuitRounds: numRounds,
    _circuitReps: userReps
  };

  startWorkoutPlayer();
}

const WORKOUT_CATEGORIES = {
  gym:{
    'Upper Body':    {emoji:'💪',muscles:['Chest','Back','Shoulders','Arms'],duration:'35 min',kcal:'~200 kcal'},
    'Lower Body':    {emoji:'🦵',muscles:['Legs','Hamstrings'],duration:'40 min',kcal:'~250 kcal'},
    'Arms':          {emoji:'💪',muscles:['Arms','Shoulders'],duration:'30 min',kcal:'~150 kcal'},
    'Chest & Back':  {emoji:'🏋️',muscles:['Chest','Back'],duration:'40 min',kcal:'~220 kcal'},
    'Core & Abs':    {emoji:'🔥',muscles:['Core'],duration:'25 min',kcal:'~130 kcal'},
    'Glutes & Legs': {emoji:'🍑',muscles:['Glutes','Legs','Hamstrings'],duration:'40 min',kcal:'~260 kcal'},
    'Full Body':     {emoji:'⚡',muscles:['Full Body'],duration:'50 min',kcal:'~320 kcal'}
  },
  home:{
    'Upper Body': {emoji:'💪',muscles:['Chest','Back','Shoulders','Arms'],duration:'25 min',kcal:'~160 kcal'},
    'Lower Body': {emoji:'🦵',muscles:['Legs','Hamstrings'],duration:'30 min',kcal:'~200 kcal'},
    'Core & Abs': {emoji:'🔥',muscles:['Core'],duration:'20 min',kcal:'~110 kcal'},
    'Glutes':     {emoji:'🍑',muscles:['Glutes'],duration:'25 min',kcal:'~180 kcal'},
    'Full Body':  {emoji:'⚡',muscles:['Full Body','Chest','Legs','Core','Glutes'],duration:'40 min',kcal:'~280 kcal'}
  },
  yoga:{
    'Morning Flow':  {emoji:'🌅',muscles:['Full Body','Spine','Legs'],duration:'30 min',kcal:'~90 kcal'},
    'Evening Flow':  {emoji:'🌙',muscles:['Full Body','Hips'],duration:'30 min',kcal:'~70 kcal'},
    'Flexibility':   {emoji:'🤸',muscles:['Hips','Spine'],duration:'35 min',kcal:'~80 kcal'},
    'Strength Yoga': {emoji:'💪',muscles:['Legs','Full Body'],duration:'40 min',kcal:'~120 kcal'}
  },
  cardio:{
    'HIIT':       {emoji:'⚡',muscles:['Full Body'],duration:'25 min',kcal:'~300 kcal'},
    'Treadmill':  {emoji:'🏃',muscles:['Full Body'],duration:'30 min',kcal:'~220 kcal'},
    'Jump Rope':  {emoji:'🪢',muscles:['Full Body'],duration:'20 min',kcal:'~250 kcal'},
    'Cycling':    {emoji:'🚴',muscles:['Legs'],duration:'30 min',kcal:'~200 kcal'},
    'Walk':       {emoji:'🚶',muscles:['Full Body'],duration:'30 min',kcal:'~120 kcal'}
  },
  dance:{
    'Zumba':      {emoji:'💃',muscles:['Full Body'],duration:'45 min',kcal:'~320 kcal'},
    'Bollywood':  {emoji:'🎵',muscles:['Full Body'],duration:'40 min',kcal:'~280 kcal'},
    'Hip-Hop':    {emoji:'🎤',muscles:['Full Body'],duration:'40 min',kcal:'~300 kcal'}
  }
};

const CATEGORY_MUSCLE_MAP = {
  'Upper Body':    ['Chest','Back','Shoulders','Arms'],
  'Lower Body':    ['Legs','Hamstrings'],
  'Arms':          ['Arms','Shoulders'],
  'Chest & Back':  ['Chest','Back'],
  'Core & Abs':    ['Core'],
  'Glutes & Legs': ['Glutes','Legs','Hamstrings'],
  'Glutes':        ['Glutes'],
  'Full Body':     ['Full Body','Chest','Legs','Core','Glutes','Arms','Back','Shoulders','Hips'],
  'Morning Flow':  ['Full Body','Spine','Legs'],
  'Evening Flow':  ['Full Body','Hips','Spine'],
  'Flexibility':   ['Hips','Spine'],
  'Strength Yoga': ['Legs','Full Body'],
  'HIIT':          ['Full Body'],
  'Treadmill':     ['Full Body'],
  'Jump Rope':     ['Full Body'],
  'Cycling':       ['Legs'],
  'Walk':          ['Full Body'],
  'Zumba':         ['Full Body'],
  'Bollywood':     ['Full Body'],
  'Hip-Hop':       ['Full Body']
};

function renderWorkoutTabs(phase, p){
  WORKOUT_CTX.phase = phase;
  WORKOUT_CTX.profile = p;
  const tabsEl = document.getElementById('workout-type-tabs');
  if(!tabsEl) return;
  const types = p.exerciseTypes||['home'];
  const typeLabels = {gym:'🏋️ Gym',home:'🏠 Home',yoga:'🧘 Yoga',cardio:'🏃 Cardio',dance:'💃 Dance'};
  WORKOUT_CTX.activeType = types[0]||'home';
  tabsEl.innerHTML = types.map(t=>`
    <div class="workout-tab" data-type="${t}" onclick="switchWorkoutType('${t}')"
      style="padding:12px 16px;cursor:pointer;font-size:13px;font-weight:600;border-bottom:3px solid transparent;white-space:nowrap;color:var(--muted);transition:all .15s">${typeLabels[t]||t}</div>`).join('');
  switchWorkoutType(WORKOUT_CTX.activeType);
}

function switchWorkoutType(type){
  WORKOUT_CTX.activeType = type;
  WORKOUT_CTX.activeCategory = null;
  WORKOUT_CTX.activeDifficulty = null;
  document.querySelectorAll('#workout-type-tabs .workout-tab').forEach(t=>{
    const active = t.dataset.type===type;
    t.style.borderBottom = active?'3px solid var(--primary)':'3px solid transparent';
    t.style.color = active?'var(--primary)':'var(--muted)';
  });
  renderWorkoutCategories(type);
}

function renderWorkoutCategories(type){
  const container = document.getElementById('workout-exercises-container');
  if(!container) return;
  const cats = WORKOUT_CATEGORIES[type]||{};
  const phase = WORKOUT_CTX.phase;
  const catNames = Object.keys(cats);
  container.innerHTML = `
    <div style="margin-bottom:12px;font-size:13px;color:var(--muted)">Choose a muscle group to target:</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px">
      ${catNames.map(cat=>{
        const info = cats[cat];
        const muscles = CATEGORY_MUSCLE_MAP[cat]||[];
        const exCount = EXERCISE_DB.filter(e=>e.type===type && muscles.includes(e.muscleGroup) && (phase?e.phases.includes(phase.name):true)).length;
        return `<div onclick="selectWorkoutCategory('${cat}')" style="background:white;border:2px solid var(--border);border-radius:14px;padding:16px;cursor:pointer;transition:all .2s;text-align:center" onmouseover="this.style.borderColor='var(--primary)';this.style.background='var(--primary-light)'" onmouseout="this.style.borderColor='var(--border)';this.style.background='white'">
          <div style="font-size:28px;margin-bottom:8px">${info.emoji}</div>
          <div style="font-weight:700;font-size:13px;margin-bottom:4px">${cat}</div>
          <div style="font-size:11px;color:var(--muted)">${info.duration} · ${info.kcal}</div>
          <div style="font-size:11px;color:var(--primary);margin-top:4px">${exCount} exercise${exCount!==1?'s':''}</div>
        </div>`;
      }).join('')}
    </div>`;
}

function selectWorkoutCategory(cat){
  WORKOUT_CTX.activeCategory = cat;
  WORKOUT_CTX.activeDifficulty = null;
  const container = document.getElementById('workout-exercises-container');
  if(!container) return;
  const type = WORKOUT_CTX.activeType;
  const catInfo = (WORKOUT_CATEGORIES[type]||{})[cat]||{};
  const difficulties = [
    {level:'beginner',    emoji:'🌱', label:'Beginner',     desc:'Great for starting out or recovery days'},
    {level:'intermediate',emoji:'🔥', label:'Intermediate', desc:'Moderate intensity, proven moves'},
    {level:'advanced',    emoji:'⚡', label:'Advanced',     desc:'High intensity, maximum gains'}
  ];
  const phase = WORKOUT_CTX.phase;
  const muscles = CATEGORY_MUSCLE_MAP[cat]||[];
  container.innerHTML = `
    <button onclick="switchWorkoutType('${type}')" style="background:none;border:none;color:var(--primary);cursor:pointer;font-size:13px;font-weight:600;margin-bottom:16px;padding:0">← Back to categories</button>
    <div style="font-size:15px;font-weight:700;margin-bottom:4px">${catInfo.emoji||''} ${cat}</div>
    <div style="font-size:12px;color:var(--muted);margin-bottom:16px">${catInfo.duration} · ${catInfo.kcal}</div>
    <div style="margin-bottom:12px;font-size:13px;color:var(--muted)">Select difficulty:</div>
    <div style="display:flex;flex-direction:column;gap:10px">
      ${difficulties.map(d=>{
        const exs = EXERCISE_DB.filter(e=>e.type===type && muscles.includes(e.muscleGroup) && e.level===d.level && (phase?e.phases.includes(phase.name):true));
        if(!exs.length && phase) {
          // fallback: show all phases
          const allPhaseExs = EXERCISE_DB.filter(e=>e.type===type && muscles.includes(e.muscleGroup) && e.level===d.level);
          if(!allPhaseExs.length) return '';
        }
        const cnt = exs.length||EXERCISE_DB.filter(e=>e.type===type && muscles.includes(e.muscleGroup) && e.level===d.level).length;
        const totalSets = EXERCISE_DB.filter(e=>e.type===type && muscles.includes(e.muscleGroup) && e.level===d.level).reduce((a,e)=>a+e.sets,0);
        return `<div onclick="selectWorkoutDifficulty('${d.level}')" style="background:white;border:2px solid var(--border);border-radius:14px;padding:16px;cursor:pointer;display:flex;align-items:center;gap:16px;transition:all .2s" onmouseover="this.style.borderColor='var(--primary)'" onmouseout="this.style.borderColor='var(--border)'">
          <div style="font-size:32px">${d.emoji}</div>
          <div style="flex:1">
            <div style="font-weight:700;font-size:14px">${d.label}</div>
            <div style="font-size:12px;color:var(--muted);margin-top:2px">${d.desc}</div>
            <div style="font-size:12px;color:var(--primary);margin-top:4px">${cnt} exercises · ${totalSets} total sets</div>
          </div>
          <div style="font-size:20px;color:var(--muted)">›</div>
        </div>`;
      }).join('')}
    </div>`;
}

function selectWorkoutDifficulty(level){
  WORKOUT_CTX.activeDifficulty = level;
  const type = WORKOUT_CTX.activeType;
  const cat = WORKOUT_CTX.activeCategory;
  const phase = WORKOUT_CTX.phase;
  const muscles = CATEGORY_MUSCLE_MAP[cat]||[];
  let exercises = EXERCISE_DB.filter(e=>e.type===type && muscles.includes(e.muscleGroup) && e.level===level && (phase?e.phases.includes(phase.name):true));
  // If none for current phase, fall back to all phases
  if(!exercises.length) exercises = EXERCISE_DB.filter(e=>e.type===type && muscles.includes(e.muscleGroup) && e.level===level);
  const container = document.getElementById('workout-exercises-container');
  if(!container) return;
  if(!exercises.length){
    container.innerHTML = `<button onclick="selectWorkoutCategory('${cat}')" style="background:none;border:none;color:var(--primary);cursor:pointer;font-size:13px;font-weight:600;margin-bottom:16px;padding:0">← Back</button>
      <div class="empty-state"><div class="empty-state-icon">💪</div><div class="empty-state-text">No exercises found. Try a different category or difficulty.</div></div>`;
    return;
  }
  const catInfo = (WORKOUT_CATEGORIES[type]||{})[cat]||{};
  const totalKcal = exercises.reduce((a,e)=>a+(e.caloriesPerSet||8)*e.sets,0);
  const totalMins = Math.round(exercises.reduce((a,e)=>a+(e.sets*(parseRestSeconds(e.restTime)+30)),0)/60);
  // Store in registry to avoid JSON double-quote breakage inside onclick=""
  const qKey = storeWorkoutQueue(exercises);
  container.innerHTML = `
    <button onclick="selectWorkoutCategory('${cat}')" style="background:none;border:none;color:var(--primary);cursor:pointer;font-size:13px;font-weight:600;margin-bottom:16px;padding:0">← Back</button>
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
      <div>
        <div style="font-size:15px;font-weight:700">${catInfo.emoji||''} ${cat} — ${level.charAt(0).toUpperCase()+level.slice(1)}</div>
        <div style="font-size:12px;color:var(--muted);margin-top:2px">${exercises.length} exercises</div>
      </div>
      <button class="btn btn-primary btn-sm" onclick="showPreWorkoutModal('${qKey}')">▶ Set Up & Start</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:10px">
      ${exercises.map((ex,i)=>renderExercisePreviewCard(ex,i)).join('')}
    </div>
    <div style="margin-top:16px;text-align:center">
      <button class="btn btn-primary" onclick="showPreWorkoutModal('${qKey}')">🔥 Set Up Workout</button>
    </div>`;
}

// Global exercise queue registry (avoids JSON-in-onclick double-quote breakage)
const WORKOUT_QUEUE = {};
let _wqId = 0;
function storeWorkoutQueue(exercises){ const k='wq'+(++_wqId); WORKOUT_QUEUE[k]=exercises; return k; }

function parseRestSeconds(restTime){
  if(!restTime||restTime==='0s') return 0;
  const m = restTime.match(/(\d+)\s*min/); if(m) return parseInt(m[1])*60;
  const s = restTime.match(/(\d+)\s*s/); if(s) return parseInt(s[1]);
  return 60;
}

function renderExercisePreviewCard(ex, i){
  return `<div style="background:white;border:1.5px solid var(--border);border-radius:12px;padding:14px;display:flex;align-items:center;gap:12px">
    <div style="width:36px;height:36px;border-radius:50%;background:var(--primary-light);color:var(--primary);font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center;flex-shrink:0">${i+1}</div>
    <div style="flex:1">
      <div style="font-weight:600;font-size:13px">${ex.name}</div>
      <div style="font-size:12px;color:var(--muted);margin-top:2px">${ex.muscleGroup} · ${ex.sets} sets × ${ex.reps}${ex.restTime&&ex.restTime!=='0s'?' · Rest '+ex.restTime:''}</div>
    </div>
    <div style="font-size:11px;padding:3px 8px;background:var(--bg);border-radius:20px;color:var(--muted)">${ex.level}</div>
  </div>`;
}

async function logExercise(exName, cardId, totalSets){
  const weight = document.getElementById(cardId+'-weight')?.value||0;
  const reps   = document.getElementById(cardId+'-reps')?.value||'—';
  const setsEl = document.getElementById(cardId+'-sets');
  const setsDone = setsEl ? setsEl.querySelectorAll('.set-chip.done').length : 0;
  const today = APP.today;
  const log = await fsGet('workout_logs',today)||{exercises:[]};
  if(!log.exercises) log.exercises=[];
  // Remove previous entry for this exercise
  log.exercises = log.exercises.filter(e=>e.name!==exName);
  log.exercises.push({name:exName, weight:parseFloat(weight)||0, reps, setsDone, totalSets, loggedAt:new Date().toISOString()});
  await fsSet('workout_logs',today,log);
  // Show previous performance
  const prevEl = document.getElementById(cardId+'-prev');
  if(prevEl) prevEl.textContent = `✅ Logged: ${setsDone}/${totalSets} sets · ${weight} lbs · ${reps} reps`;
  showToast(exName+' logged!','success');
}

async function markWorkoutComplete(){
  const today = APP.today;
  const log = await fsGet('workout_logs',today)||{exercises:[]};
  log.completed = true;
  log.completedAt = new Date().toISOString();
  log.type = APP.profile?.exerciseTypes?.[0]||'mixed';
  await fsSet('workout_logs',today,log);
  showToast('🎉 Workout complete! Great job!','success');
  document.getElementById('dash-workout-status').textContent = '✅';
  document.getElementById('dash-workout-sub').textContent = 'Done!';
}

async function renderWorkoutHistory(){
  const el = document.getElementById('workout-history-list');
  if(!el) return;
  const logs = await fsGetAll('workout_logs');
  if(!logs.length){ el.innerHTML='<div class="empty-state"><div class="empty-state-icon">📅</div><div class="empty-state-text">No workouts logged yet</div></div>'; return; }
  logs.sort((a,b)=>b.id.localeCompare(a.id));
  el.innerHTML = logs.slice(0,10).map(log=>{
    const exCount = log.exercises?.length||0;
    return `<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border)">
      <div>
        <div style="font-weight:600;font-size:13px">${formatDateDisplay(log.id)}</div>
        <div style="font-size:12px;color:var(--muted)">${exCount} exercise${exCount!==1?'s':''} ${log.durationMinutes?'· '+log.durationMinutes+' min':''} ${log.caloriesBurned?'· 🔥'+log.caloriesBurned+' kcal':''} ${log.completed?'· ✅ Complete':''}</div>
      </div>
      <button class="btn btn-xs btn-secondary" onclick="toggleWorkoutDetail('${log.id}')">Details</button>
    </div>
    <div id="wd-${log.id}" style="display:none;padding:8px;background:var(--bg);border-radius:8px;margin-bottom:8px">
      ${(log.exercises||[]).map(e=>`<div style="font-size:12px;padding:3px 0">${e.name}: ${e.setsDone||0}/${e.totalSets||'?'} sets · ${e.weight||0} lbs · ${e.reps||'—'} reps</div>`).join('') || 'No exercises logged'}
    </div>`;
  }).join('');
}

function toggleWorkoutDetail(id){
  const el = document.getElementById('wd-'+id);
  if(el) el.style.display = el.style.display==='none'?'block':'none';
}

function renderFitnessLevelProgress(p){
  const el = document.getElementById('fitness-level-display');
  if(!el) return;
  const fl = p.fitnessLevel||'beginner';
  const levels = ['beginner','intermediate','advanced'];
  const idx = levels.indexOf(fl);
  const workoutsNeeded = [20,50,0][idx];
  el.innerHTML = `
    <div style="display:flex;gap:8px;margin-bottom:12px">
      ${levels.map((l,i)=>`<span style="flex:1;text-align:center;padding:8px;border-radius:8px;font-size:13px;font-weight:${i===idx?700:400};background:${i===idx?'var(--primary)':'var(--bg)'};color:${i===idx?'white':'var(--muted)'}">
        ${['🌱','🔥','⚡'][i]} ${l.charAt(0).toUpperCase()+l.slice(1)}
      </span>`).join('')}
    </div>
    ${idx<2?`<div style="font-size:13px;color:var(--muted)">Complete workouts consistently to progress to <strong>${levels[idx+1]}</strong>. Update your level in Profile → Settings when you feel ready.</div>`:'<div style="font-size:13px;color:var(--primary);font-weight:600">🏆 You\'re at the Advanced level — keep dominating!</div>'}`;
}

function formatDateDisplay(dateStr){
  if(!dateStr) return '';
  const d = parseDate(dateStr);
  const today = new Date(); today.setHours(12,0,0,0);
  const yesterday = new Date(today); yesterday.setDate(yesterday.getDate()-1);
  if(dateStr===fmtDate(today)) return 'Today';
  if(dateStr===fmtDate(yesterday)) return 'Yesterday';
  return d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
}