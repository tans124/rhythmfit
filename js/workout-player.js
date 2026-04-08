(function(){
  // ── Main exercise library — video-backed only ──────────────
  // Each entry has a local video in exercise-videos/ (matched by LOCAL_WORKOUT_MEDIA key = name)
  function ex(id, name, focus, type, level, muscles, reps, repSec, restSec, cue, met, weighted, phases){
    return {id, name, stage:'main', focus, type, level, muscles, sets:1, reps, repSeconds:repSec, restSeconds:restSec, cue, anim:'curl', met, weighted:!!weighted, phases:phases||['follicular','ovulatory','luteal']};
  }
  const ALL_PHASES = ['menstrual','follicular','ovulatory','luteal'];

  const WORKOUT_LIBRARY = [
    // ── ARMS ──────────────────────────────────────────────────
    ex('hammer-curl',        'Hammer Curl',              'Arms','gym','beginner', ['Biceps','Forearms'],     12,3,25,'Neutral grip, no swinging. Control up and down.',4.8,true),
    ex('cable-pushdown',     'Cable Pushdown',           'Arms','gym','beginner', ['Triceps'],               12,3,25,'Lock elbows at sides, fully extend downward.',    4.8,true),
    ex('concentration-curl', 'Concentration Curl',       'Arms','gym','intermediate',['Biceps'],             10,3,25,'Elbow on inner thigh. Squeeze at the top.',       5.5,true),
    ex('preacher-curl',      'Preacher Curl',            'Arms','gym','intermediate',['Biceps'],             10,3,25,'Full stretch at bottom, hard squeeze at top.',    5.8,true),
    ex('skull-crusher',      'Skull Crusher',            'Arms','gym','intermediate',['Triceps'],            10,3,25,'Only elbows move. Control the descent.',          5.8,true),
    ex('cable-skull-crush',  'Cable Skull Crusher',      'Arms','gym','intermediate',['Triceps'],            12,2.5,25,'Constant tension from cable. Elbows in.',       5.5,true),
    ex('kb-skull-crush',     'Kettlebell Skull Crusher', 'Arms','gym','advanced',   ['Triceps'],              8,3,25,'Both hands on KB. Slow negative.',               6.5,true),
    ex('chin-up',            'Chin-Up',                  'Arms','gym','advanced',   ['Biceps','Back'],        8,3,30,'Chest to bar. Drive elbows down.',               7.0,false),
    ex('ring-row',           'Ring Row',                 'Arms','home','beginner',  ['Back','Biceps'],       12,3,25,'Body rigid. Pull chest to rings.',               4.5,false),
    ex('push-up',            'Push-Up',                  'Arms','home','beginner',  ['Chest','Triceps'],     10,3,25,'Rigid plank from head to heel.',                 5.0,false),
    ex('knee-push-up',       'Knee Push-Up',             'Arms','home','beginner',  ['Chest','Triceps'],     12,3,20,'Knees on floor, chest to ground, push up fully.',4.2,false,ALL_PHASES),
    // ── UPPER BODY ────────────────────────────────────────────
    ex('single-arm-row',     'Single Arm Row',           'Upper Body','gym','beginner', ['Back','Biceps'],   12,3,25,'Row from hip. Don\'t rotate torso.',             5.1,true),
    ex('cable-pullover',     'Cable Pullover',           'Upper Body','gym','beginner', ['Back','Chest'],    12,3,25,'Keep arms almost straight. Lat-led pull.',        4.8,true),
    ex('face-pulls',         'Face Pulls',               'Upper Body','gym','beginner', ['Shoulders','Back'],15,2.5,25,'Pull to face. Elbows high and wide.',           4.5,true),
    ex('seated-oh-press',    'Seated Overhead Press',    'Upper Body','gym','intermediate',['Shoulders'],    10,3,25,'Press straight overhead. No arching back.',      5.5,true),
    ex('back-extension',     'Back Extension',           'Upper Body','gym','beginner', ['Back','Glutes'],   12,3,25,'Hinge at hip, squeeze glutes at top.',           4.2,false,ALL_PHASES),
    ex('incline-shrug',      'Incline Shrug',            'Upper Body','gym','beginner', ['Shoulders','Traps'],15,2,20,'Retract shoulder blades. Hold at top.',          4.0,true),
    ex('kettlebell-row',     'Kettlebell Row',           'Upper Body','gym','intermediate',['Back'],         10,3,25,'Flat back. Drive elbow straight up.',             5.3,true),
    // ── GLUTES ────────────────────────────────────────────────
    ex('hip-thrust',         'Hip Thrust',               'Glutes','gym','beginner',  ['Glutes'],              12,3,30,'Drive through heels. Squeeze glutes at top.',    5.4,true),
    ex('goblet-rev-lunge',   'Goblet Reverse Lunge',     'Glutes','gym','beginner',  ['Glutes','Legs'],       10,3,25,'Step back, knee hovers, push through front heel.',5.8,true),
    ex('rdl-single',         'Single Leg Romanian Deadlift','Glutes','gym','intermediate',['Glutes','Hamstrings'],10,3,25,'Hinge at hip, slight bend in standing knee.',6.0,true),
    ex('single-arm-rev-lunge','Single Arm Reverse Lunge','Glutes','gym','intermediate',['Glutes','Legs'],     10,3,25,'KB in opposite hand to front foot.',             5.5,true),
    ex('goblet-good-morning','Goblet Good Morning',      'Glutes','gym','intermediate',['Glutes','Hamstrings'],12,3,25,'Hinge with soft knees, feel the hamstring stretch.',5.2,true),
    // ── LOWER BODY ────────────────────────────────────────────
    ex('goblet-squat',       'Goblet Squat',             'Lower Body','gym','beginner', ['Legs','Glutes'],   12,3,25,'Sit deep between hips. Drive through heels.',    5.5,true),
    ex('hamstring-curl',     'Hamstring Curl',           'Lower Body','gym','beginner', ['Hamstrings'],       12,3,25,'Full extension to full curl. Control the descent.',5.0,true),
    ex('leg-extension',      'Leg Extension',            'Lower Body','gym','beginner', ['Quads'],            12,3,25,'Extend fully and squeeze quads at top.',          4.8,true),
    ex('calf-raises',        'Standing Calf Raises',     'Lower Body','gym','beginner', ['Calves'],           15,2,20,'Full range — heel up, heel down slowly.',         3.8,true,ALL_PHASES),
    ex('goblet-sq-lb',       'Goblet Squat',             'Lower Body','gym','intermediate',['Legs'],          12,3,25,'Sit deep between hips. Drive through heels.',    5.5,true),
    // ── CORE ──────────────────────────────────────────────────
    ex('russian-twist',      'Russian Twist',            'Core','gym','beginner',    ['Core','Obliques'],     15,2.5,20,'Rotate fully each side. Control with abs.',     5.0,true,ALL_PHASES),
    ex('sit-up',             'Sit-Up',                   'Core','gym','beginner',    ['Core'],                15,2.5,20,'Exhale as you rise. Slow return.',               4.5,false,ALL_PHASES),
    ex('plank',              'Hand Plank',               'Core','home','beginner',   ['Core'],                30,1,20,'Hold rigid. No hips rising or sagging.',          3.8,false,ALL_PHASES),
    ex('side-plank',         'Side Plank',               'Core','home','beginner',   ['Core','Obliques'],     20,1,20,'Stack feet or stagger. Hip up.',                 3.5,false,ALL_PHASES),
    ex('hanging-knee-raise', 'Hanging Knee Raises',      'Core','gym','intermediate',['Core'],                12,2.5,25,'Control the swing. Drive knees to chest.',      6.0,false),
    ex('weighted-plank',     'Weighted Plank',           'Core','gym','intermediate',['Core'],                30,1,20,'Plate on back. Brace hard.',                      4.2,true),
    // ── FULL BODY ─────────────────────────────────────────────
    ex('farmers-carry',      'Farmers Carry',            'Full Body','gym','beginner',['Full Body'],          20,2,25,'Walk tall. Grip hard. Shoulders packed.',         6.5,true,ALL_PHASES),
    ex('rdl-full',           'Romanian Deadlift',        'Full Body','gym','intermediate',['Hamstrings','Glutes','Back'],10,3,30,'Hinge deep, bar close to legs.',       6.8,true),
  ];

  const FOCUS_OPTIONS = [
    {key:'Arms', emoji:'💪', note:'Biceps, triceps, forearms'},
    {key:'Upper Body', emoji:'🏋️', note:'Back, shoulders, chest'},
    {key:'Lower Body', emoji:'🦵', note:'Quads, hamstrings, calves'},
    {key:'Glutes', emoji:'🍑', note:'Glutes and posterior chain'},
    {key:'Core', emoji:'🔥', note:'Abs, anti-rotation, stability'},
    {key:'Full Body', emoji:'⚡', note:'Balanced total-body session'}
  ];

  const LEVEL_META = {
    beginner:{emoji:'🌱', title:'Basic', desc:'Low barrier, controlled tempo'},
    intermediate:{emoji:'🔥', title:'Intermediate', desc:'More volume and faster density'},
    advanced:{emoji:'⚡', title:'Expert', desc:'High output and harder progressions'}
  };

  const MEDIA_ALIASES = {};

  // ── Stretch library: 3 per focus ─────────────────────────
  function stretch(id, name, focus, holdSec, cue){
    return {id, name, stage:'stretch', focus, type:'home', level:'beginner', muscles:[focus],
      sets:1, reps:holdSec, repSeconds:1, restSeconds:8, cue, anim:'bird', met:1.5,
      weighted:false, isStretch:true, dur:holdSec, phases:['menstrual','follicular','ovulatory','luteal']};
  }
  const STRETCH_LIBRARY = [
    // Arms focus
    stretch('str-arm-cross',   'Cross-Body Shoulder Stretch','Arms',      30,'Pull arm across chest. Feel the rear shoulder open.'),
    stretch('str-arm-bicep',   'Bicep Wall Stretch',         'Arms',      30,'Palm on wall, arm straight. Rotate body away gently.'),
    stretch('str-arm-tricep',  'Overhead Tricep Stretch',    'Arms',      25,'Elbow bent behind head. Gentle pressure downward.'),
    // Upper Body focus
    stretch('str-ub-chest',    'Chest Opener',               'Upper Body',30,'Hands clasped behind back. Lift and open chest.'),
    stretch('str-ub-lat',      'Standing Lat Stretch',       'Upper Body',30,'Grab overhead surface or raise arm. Lean to side.'),
    stretch('str-ub-neck',     'Neck Side Stretch',          'Upper Body',20,'Tilt ear to shoulder. Hand gently assists. Breathe.'),
    // Glutes focus
    stretch('str-gl-pigeon',   'Pigeon Hip Stretch',         'Glutes',    40,'Front shin parallel to body. Sink hips down.'),
    stretch('str-gl-fig4',     'Figure-Four Glute Stretch',  'Glutes',    35,'Ankle on opposite knee. Press knee away.'),
    stretch('str-gl-hip-flex', 'Kneeling Hip Flexor',        'Glutes',    30,'Low lunge. Push hips forward gently.'),
    // Lower Body focus
    stretch('str-lb-hamstring','Standing Hamstring Stretch',  'Lower Body',35,'Hinge forward. Keep spine long. Feel hamstrings.'),
    stretch('str-lb-quad',     'Standing Quad Stretch',       'Lower Body',30,'Heel to glute. Balance on one foot. Knees together.'),
    stretch('str-lb-calf',     'Calf Stretch on Step',        'Lower Body',30,'Heel drops below step. Feel deep calf stretch.'),
    // Core focus
    stretch('str-core-catcow', 'Cat-Cow Mobilisation',       'Core',      30,'Arch and round spine on all fours. Flow with breath.'),
    stretch('str-core-cobra',  'Cobra Press',                'Core',      25,'Press up from hips on floor. Keep glutes relaxed.'),
    stretch('str-core-thread', 'Thread the Needle',          'Core',      25,'Reach one arm under body. Rotate thoracic spine.'),
    // Full Body focus
    stretch('str-fb-worlds',   "World's Greatest Stretch",   'Full Body', 40,'Lunge with thoracic rotation. Slow and deliberate.'),
    stretch('str-fb-downdog',  'Downward Dog',               'Full Body', 35,'Push heels toward floor. Long spine, long hamstrings.'),
    stretch('str-fb-squat-hold','Deep Squat Hold',           'Full Body', 30,'Feet shoulder-width. Sit low. Elbows push knees out.'),
  ];

  // ── Cooldown: 3 universal exercises ──────────────────────
  function cool(id, name, holdSec, cue){
    return {id, name, stage:'cooldown', focus:'Full Body', type:'home', level:'beginner', muscles:['Full Body'],
      sets:1, reps:holdSec, repSeconds:1, restSeconds:8, cue, anim:'bird', met:1.4,
      weighted:false, isStretch:true, dur:holdSec, phases:['menstrual','follicular','ovulatory','luteal']};
  }
  const COOLDOWN_EXERCISES = [
    cool('cool-childs-pose','Child\'s Pose',         45,'Kneel and reach arms forward. Forehead down. Slow breathe.'),
    cool('cool-pigeon',     'Seated Pigeon',         40,'Ankle on knee. Sit tall or hinge forward gently.'),
    cool('cool-breathing',  'Slow Breathing Reset',  30,'Eyes closed. Inhale 4s, hold 2s, exhale 6s. Settle.'),
  ];

  const TANYA_WORKOUT = {
    selectedType:null,
    selectedFocus:null,
    selectedLevel:null,
    selectedDuration:null,
    currentPlan:null,
    session:null,
    _voiceMuted:false
  };
  window.TANYA_WORKOUT = TANYA_WORKOUT;

  function getWorkoutDefaults(){
    const p = APP.profile || {};
    const prefs = Array.isArray(p.exerciseTypes) && p.exerciseTypes.length ? p.exerciseTypes : ['gym'];
    return {
      type: prefs.includes('gym') ? 'gym' : prefs[0] || 'gym',
      focus: 'Arms',
      level: (p.fitnessLevel || 'beginner'),
      duration: parseInt(p.sessionDuration || 30,10)
    };
  }

  function getPhaseFriendlyLine(phaseName){
    const map = {
      menstrual:'Today should bias toward lower strain and cleaner recovery.',
      follicular:'Energy is rising, so volume and learning new patterns work well.',
      ovulatory:'Peak output window — strength and speed are usually best here.',
      luteal:'Keep intensity smart and use steady pacing with cleaner rest.'
    };
    return map[phaseName] || 'Build a session that matches your recovery and energy.';
  }

  function renderWorkoutRebuild(){
    APP.profile = APP.profile || {};
    const p = APP.profile;
    const phase = getCurrentPhase(p);
    const defaults = getWorkoutDefaults();
    if(!TANYA_WORKOUT.selectedType) TANYA_WORKOUT.selectedType = defaults.type;
    if(!TANYA_WORKOUT.selectedFocus) TANYA_WORKOUT.selectedFocus = defaults.focus;
    if(!TANYA_WORKOUT.selectedLevel) TANYA_WORKOUT.selectedLevel = defaults.level;
    if(!TANYA_WORKOUT.selectedDuration) TANYA_WORKOUT.selectedDuration = defaults.duration;

    const body = document.querySelector('#page-workouts .page-body');
    if(!body) return;

    body.innerHTML = `
      <div class="card ai-box" style="margin-bottom:16px">
        <div class="card-header" style="margin-bottom:8px">
          <div class="card-title">🤖 AI Workout Builder</div>
          <div class="badge badge-primary">${PHASE_INFO[phase.name].label}</div>
        </div>
        <div style="font-size:13px;color:var(--muted);line-height:1.65">
          ${getPhaseFriendlyLine(phase.name)} I’ll build a proper session based on what you choose: warm-up first, then the main blocks, then a cool-down. The plan expands or compresses to fit the selected workout time without absurd exercise repetition.
        </div>
      </div>

      <div class="workout-rebuild-grid">
        <div class="planner-card">
          <div class="section-title">Build your workout</div>
          <div class="section-sub">Choose the setup, then I’ll generate a proper session with synced reps, automatic rest, next exercise autoplay, and calorie burn estimation.</div>

          <div class="form-group">
            <label class="form-label">Workout type</label>
            <div class="segmented" id="tw-type-row">
              ${['gym','home','cardio'].map(type => `<button class="seg-btn ${TANYA_WORKOUT.selectedType===type?'active':''}" onclick="tanyaSelectWorkoutType('${type}')">${({gym:'🏋️ Gym',home:'🏠 Home',cardio:'🏃 Cardio'})[type]}</button>`).join('')}
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Muscle focus</label>
            <div class="focus-grid">
              ${FOCUS_OPTIONS.filter(opt => typeAllowsFocus(TANYA_WORKOUT.selectedType,opt.key)).map(opt => `
                <div class="focus-card ${TANYA_WORKOUT.selectedFocus===opt.key?'active':''}" onclick="tanyaSelectWorkoutFocus('${opt.key}')">
                  <div style="font-size:24px;margin-bottom:8px">${opt.emoji}</div>
                  <div style="font-weight:700;font-size:13px">${opt.key}</div>
                  <div style="font-size:11px;color:var(--muted);margin-top:4px">${opt.note}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Difficulty</label>
            <div class="lvl-row">
              ${Object.entries(LEVEL_META).map(([key,val]) => `
                <div class="lvl-card ${TANYA_WORKOUT.selectedLevel===key?'active':''}" onclick="tanyaSelectWorkoutLevel('${key}')">
                  <div style="font-size:26px;margin-bottom:8px">${val.emoji}</div>
                  <div style="font-weight:700;font-size:13px">${val.title}</div>
                  <div style="font-size:11px;color:var(--muted);margin-top:4px">${val.desc}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Workout duration</label>
            <div class="segmented">
              ${[15,20,30,45,60].map(mins => `<button class="seg-btn ${TANYA_WORKOUT.selectedDuration===mins?'active':''}" onclick="tanyaSelectWorkoutDuration(${mins})">${mins} min</button>`).join('')}
            </div>
          </div>

          <div class="btn-group">
            <button class="btn btn-primary" onclick="tanyaGenerateWorkout()">Generate Workout</button>
          </div>
        </div>

        <div class="planner-card" id="tanya-plan-panel"></div>
      </div>
    `;

    tanyaGenerateWorkout(false);
  }

  function typeAllowsFocus(type, focus){
    if(type==='cardio') return focus==='Full Body' || focus==='Lower Body' || focus==='Core';
    if(type==='home') return focus!=='Arms' ? true : true;
    return true;
  }

  window.tanyaSelectWorkoutType = function(type){
    TANYA_WORKOUT.selectedType = type;
    const allowedFocus = FOCUS_OPTIONS.filter(opt => typeAllowsFocus(type,opt.key)).map(x=>x.key);
    if(!allowedFocus.includes(TANYA_WORKOUT.selectedFocus)) TANYA_WORKOUT.selectedFocus = allowedFocus[0];
    renderWorkoutRebuild();
  };
  window.tanyaSelectWorkoutFocus = function(focus){ TANYA_WORKOUT.selectedFocus = focus; renderWorkoutRebuild(); };
  window.tanyaSelectWorkoutLevel = function(level){ TANYA_WORKOUT.selectedLevel = level; renderWorkoutRebuild(); };
  window.tanyaSelectWorkoutDuration = function(mins){ TANYA_WORKOUT.selectedDuration = mins; renderWorkoutRebuild(); };
  window.tanyaRegenerateWorkout = function(){ tanyaGenerateWorkout(true); };

  function getWorkoutWeightMemory(){
    const saved = parseFloat(localStorage.getItem('tanya_workout_default_weight') || '5');
    return Number.isFinite(saved) ? saved : 5;
  }

  function saveWorkoutWeightMemory(val){
    localStorage.setItem('tanya_workout_default_weight', String(Math.max(0, val)));
  }

  // ── buildPlan — dynamic, video-backed, circuit-style ─────
  function buildPlan({type, focus, level, duration, reshuffle=false}){
    const phaseName = getCurrentPhase(APP.profile).name;
    const userWeight = parseFloat((APP.profile && APP.profile.weight) || 140) / 2.2046; // lbs→kg for MET formula
    const selectedLoad = getWorkoutWeightMemory();

    // 1. Pick 3 stretches for this focus
    const stretchPool = STRETCH_LIBRARY.filter(s => s.focus === focus);
    const fallbackStretches = STRETCH_LIBRARY.filter(s => s.focus === 'Full Body');
    const stretches = [...stretchPool, ...fallbackStretches].slice(0, 3);

    // 2. Cooldowns (always same 3)
    const cooldowns = COOLDOWN_EXERCISES.slice(0, 3);

    // 3. Pick main exercises from video library
    const levelOrder = ['beginner','intermediate','advanced'];
    const levelIdx = levelOrder.indexOf(level);
    const allowedLevels = levelOrder.slice(0, Math.max(1, levelIdx + 1));

    let pool = WORKOUT_LIBRARY.filter(e =>
      e.focus === focus && allowedLevels.includes(e.level) && (e.type === type || e.type === 'home')
    );
    if(!pool.length) pool = WORKOUT_LIBRARY.filter(e => e.focus === focus && allowedLevels.includes(e.level));
    if(!pool.length) pool = WORKOUT_LIBRARY.filter(e => allowedLevels.includes(e.level));

    // Remove duplicate names
    const seenNames = new Set();
    const dedupedPool = pool.filter(e => { if(seenNames.has(e.name)) return false; seenNames.add(e.name); return true; });

    // Level-priority sort: exercises AT the selected level appear first,
    // then lower levels as backup. Within each tier, phase-prioritise.
    const phaseScore = (e) => (e.phases||[]).includes(phaseName) ? 1 : 0;
    const levelScore = (e) => e.level === level ? 2 : 1;
    const uniquePool = [...dedupedPool].sort((a,b) =>
      (levelScore(b) + phaseScore(b)) - (levelScore(a) + phaseScore(a))
    );

    // 4. Determine how many unique exercises to fill the requested duration
    // Each exercise: 2 sets × (30s active + 60s rest) = 180s per exercise
    const stretchSec    = stretches.reduce((a,s) => a + (s.dur||30) + (s.restSeconds||15), 0);
    const cooldownSec   = cooldowns.reduce((a,c) => a + (c.dur||30) + (c.restSeconds||15), 0);
    const totalSec      = duration * 60;
    const mainBudgetSec = Math.max(0, totalSec - stretchSec - cooldownSec);
    const secPerExercise = 180; // 2 sets × (30s active + 60s rest) = 180s
    const targetCount = Math.max(2, Math.round(mainBudgetSec / secPerExercise));

    // If the primary pool is too small to fill the duration, supplement with other focus exercises
    let mainExercises = uniquePool.slice(0, targetCount);
    if (mainExercises.length < targetCount) {
      const usedNames = new Set(mainExercises.map(e => e.name));
      const supplementPool = WORKOUT_LIBRARY.filter(e =>
        allowedLevels.includes(e.level) && !usedNames.has(e.name) && e.focus !== focus
      );
      // Sort supplement by level match too
      supplementPool.sort((a,b) => levelScore(b) - levelScore(a));
      let i = 0;
      while (mainExercises.length < targetCount && i < supplementPool.length) {
        const ex = supplementPool[i++];
        if (!usedNames.has(ex.name)) { usedNames.add(ex.name); mainExercises.push(ex); }
      }
    }

    // 5. Build flat exercise list — each exercise appears once with sets:2 (max 2 sets per workout rule)
    const planExercises = [];
    stretches.forEach((s,i) => planExercises.push({...s, id:`str-${i}`, _roundNum:null}));

    mainExercises.forEach((e,i) => {
      planExercises.push({
        ...e,
        id: `${e.id}-main`,
        sets: 2,
        _setLabel: '2 sets',
      });
    });

    cooldowns.forEach((c,i) => planExercises.push({...c, id:`cool-${i}`}));

    // 6. Stats
    const estimatedSec = stretchSec + (mainExercises.length * secPerExercise) + cooldownSec;
    const estimatedMinutes = Math.round(estimatedSec / 60);
    // Calorie estimate: avg MET × EPOC factor × load bonus × body weight × full duration
    const avgMet = mainExercises.length
      ? mainExercises.reduce((s,e) => s + (e.met||5), 0) / mainExercises.length
      : 5;
    const loadKg = (selectedLoad || 5) * 0.453592;
    const loadFactor = 1 + Math.min(loadKg / Math.max(userWeight, 40), 0.6);
    const estimatedCalories = Math.round(avgMet * 1.4 * loadFactor * userWeight * (estimatedMinutes / 60));

    return {
      type, focus, level, requestedDuration: duration,
      phase: phaseName,
      exercises: planExercises,
      mainCount: mainExercises.length,
      setsPerExercise: 2,
      estimatedMinutes,
      estimatedCalories
    };
  }

  window.tanyaGenerateWorkout = function(showToastMsg=true){
    TANYA_WORKOUT.currentPlan = buildPlan({
      type: TANYA_WORKOUT.selectedType,
      focus: TANYA_WORKOUT.selectedFocus,
      level: TANYA_WORKOUT.selectedLevel,
      duration: TANYA_WORKOUT.selectedDuration
    });
    renderPlanPanel();
    if(showToastMsg) showToast('Fresh workout plan generated','success');
  };

  function renderPlanPanel(){
    const wrap = document.getElementById('tanya-plan-panel');
    const plan = TANYA_WORKOUT.currentPlan;
    if(!wrap || !plan){ return; }
    const meta = LEVEL_META[plan.level];
    wrap.innerHTML = `
      <div class="section-title">${FOCUS_OPTIONS.find(x=>x.key===plan.focus)?.emoji || '💪'} ${plan.focus} · ${meta.title}</div>
      <div class="section-sub">Dynamic plan built for ${plan.requestedDuration} minutes. If you change type, focus, level, or time, the session rebuilds automatically.</div>

      <div class="mini-kpi">
        <div><div style="font-size:20px;font-weight:800;color:var(--primary)">${plan.mainCount||plan.exercises.length}</div><div style="font-size:11px;color:var(--muted);text-transform:uppercase">Exercises</div></div>
        <div><div style="font-size:20px;font-weight:800;color:var(--primary)">2×</div><div style="font-size:11px;color:var(--muted);text-transform:uppercase">Sets each</div></div>
        <div><div style="font-size:20px;font-weight:800;color:var(--primary)">${plan.estimatedMinutes}</div><div style="font-size:11px;color:var(--muted);text-transform:uppercase">Minutes</div></div>
        <div><div style="font-size:20px;font-weight:800;color:var(--primary)">${plan.estimatedCalories}</div><div style="font-size:11px;color:var(--muted);text-transform:uppercase">kcal est.</div></div>
        <div><div style="font-size:20px;font-weight:800;color:var(--primary)">${plan.phase[0].toUpperCase()+plan.phase.slice(1)}</div><div style="font-size:11px;color:var(--muted);text-transform:uppercase">Phase bias</div></div>
      </div>

      <div style="margin-top:16px">
        ${plan.exercises.length ? plan.exercises.map((ex,idx) => {
          const stageLabel = ex.isStretch ? (ex.stage==='cooldown'?'Cool-down':'Warm-up stretch') : ex.stage==='cooldown'?'Cool-down':'Main set';
          const stageColor = ex.isStretch ? (ex.stage==='cooldown'?'#9c59d1':'#22a05a') : 'var(--primary)';
          const repLabel = ex.isStretch ? `${ex.dur}s hold` : `${ex.reps} reps`;
          const setsLabel = (!ex.isStretch && ex.stage !== 'cooldown' && ex._setLabel) ? ` · ${ex._setLabel}` : '';
          return `
          <div class="exercise-line">
            <div>
              <div style="font-weight:700;font-size:14px">${ex.isStretch?'🧘 ':ex.stage==='cooldown'?'🧊 ':''} ${ex.name}${setsLabel}</div>
              <div style="font-size:12px;color:var(--muted);margin-top:4px;line-height:1.55">${ex.cue}</div>
              <div style="margin-top:8px">
                <span class="tag" style="background:${stageColor}22;color:${stageColor}">${stageLabel}</span>
                <span class="tag">${repLabel}</span>
                ${!ex.isStretch ? `<span class="tag">${ex.restSeconds}s rest</span>` : ''}
              </div>
            </div>
          </div>`;
        }).join('') : `<div class="empty-plan">No exercises available for this combination yet.</div>`}
      </div>

      <div class="btn-group" style="margin-top:18px">
        <button class="btn btn-primary" onclick="showTanyaPreWorkoutModal()">🔥 Set Up &amp; Start</button>
      </div>
    `;
  }

  // ── Queued speech — prevents words eating each other ──────
  let _speechQ = [];
  let _speechBusy = false;

  function safeSpeak(text, delayMs){
    if(TANYA_WORKOUT._voiceMuted) return;
    if(!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return;
    _speechQ.push({text:String(text||''), delay:delayMs||0});
    if(!_speechBusy) _drainSpeechQ();
  }

  function _drainSpeechQ(){
    if(!_speechQ.length){ _speechBusy = false; return; }
    _speechBusy = true;
    const {text, delay} = _speechQ.shift();
    setTimeout(()=>{
      try{
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(text);
        utt.rate = 0.92; utt.pitch = 1.0; utt.volume = 1;
        utt.onend = ()=> setTimeout(_drainSpeechQ, 300);
        utt.onerror = ()=> setTimeout(_drainSpeechQ, 300);
        window.speechSynthesis.speak(utt);
      }catch(e){
        TANYA_WORKOUT._voiceMuted = true;
        _speechBusy = false;
      }
    }, delay);
  }

  function clearSpeechQ(){
    _speechQ = [];
    _speechBusy = false;
    try{ window.speechSynthesis && window.speechSynthesis.cancel(); }catch(e){}
  }

  function buildMotionDemo(anim, exerciseName, cue){
    const arrows = {
      curl:'↕', press:'↕', pulldown:'↕', row:'↔', thrust:'↕', squat:'↕', lunge:'↕', pushup:'↕', extension:'↕', dip:'↕', climber:'⇵', rope:'↕', bird:'↔', pushdown:'↕', pullup:'↕'
    };
    const chips = {
      curl:'Curl pattern',
      press:'Vertical press',
      pulldown:'Vertical pull',
      row:'Horizontal pull',
      thrust:'Hip extension',
      squat:'Knee dominant',
      lunge:'Split stance',
      pushup:'Horizontal press',
      extension:'Elbow extension',
      dip:'Dip pattern',
      climber:'Core pace',
      rope:'Reactive cardio',
      bird:'Stability hold',
      pushdown:'Cable extension',
      pullup:'Bodyweight pull'
    };
    const data = demoPoseData(anim);
    return `
      <div class="tanya-demo-card">
        <div class="demo-top">
          <div class="demo-pill">guided demo</div>
          <div class="demo-pill">${chips[anim] || 'movement'}</div>
        </div>
        <div class="demo-body">
          ${renderMotionSvg(data, anim)}
        </div>
        <div class="demo-bottom">
          <div class="demo-name">${exerciseName}</div>
          <div class="demo-cue">${cue}</div>
        </div>
      </div>
    `;
  }

  function demoPoseData(anim){
    const base = {
      head:[64,18], neck:[64,35], sL:[42,48], sR:[86,48], hL:[50,104], hR:[78,104], kL:[52,142], kR:[76,142], aL:[50,182], aR:[78,182]
    };
    const variants = {
      curl:{eL:[44,88], eR:[84,88], wL:[50,60], wR:[78,60]},
      press:{eL:[42,78], eR:[86,78], wL:[42,38], wR:[86,38]},
      pulldown:{eL:[36,70], eR:[92,70], wL:[28,26], wR:[100,26], bar:[24,18,80]},
      row:{eL:[30,80], eR:[98,80], wL:[18,88], wR:[110,88]},
      thrust:{eL:[44,72], eR:[84,72], wL:[32,84], wR:[96,84], hL:[50,96], hR:[78,96], kL:[30,140], kR:[98,140], aL:[24,176], aR:[104,176]},
      squat:{eL:[44,78], eR:[84,78], wL:[36,102], wR:[92,102], kL:[40,144], kR:[88,144], aL:[34,182], aR:[96,182]},
      lunge:{eL:[44,78], eR:[84,78], wL:[38,98], wR:[90,98], kL:[44,142], kR:[98,128], aL:[40,182], aR:[106,176]},
      pushup:{head:[64,48], neck:[64,60], sL:[42,72], sR:[86,72], eL:[30,88], eR:[98,88], wL:[18,102], wR:[110,102], hL:[54,118], hR:[74,118], kL:[76,142], kR:[96,142], aL:[102,172], aR:[118,172]},
      extension:{eL:[48,78], eR:[80,78], wL:[42,40], wR:[86,40]},
      dip:{head:[64,26], neck:[64,42], sL:[44,56], sR:[84,56], eL:[38,90], eR:[90,90], wL:[34,122], wR:[94,122], hL:[52,112], hR:[76,112], kL:[56,150], kR:[72,150], aL:[60,186], aR:[68,186]},
      climber:{head:[64,28], neck:[64,44], sL:[42,58], sR:[86,58], eL:[30,74], eR:[98,74], wL:[18,90], wR:[110,90], hL:[54,110], hR:[74,110], kL:[88,130], kR:[64,144], aL:[104,170], aR:[76,176]},
      rope:{eL:[34,74], eR:[94,74], wL:[26,106], wR:[102,106], arrowY:88},
      bird:{eL:[36,70], eR:[92,70], wL:[18,70], wR:[110,70], hL:[54,110], hR:[74,110], kL:[70,144], kR:[98,144], aL:[92,174], aR:[118,174]},
      pushdown:{eL:[42,68], eR:[86,68], wL:[42,106], wR:[86,106], bar:[38,18,52]},
      pullup:{eL:[44,68], eR:[84,68], wL:[44,22], wR:[84,22], bar:[28,12,72]}
    };
    return Object.assign({}, base, variants[anim] || variants.curl);
  }

  function buildVideoPlaceholder(ex){
    return `
      <div style="width:240px;height:240px;border-radius:22px;background:linear-gradient(180deg,#181818,#101010);box-shadow:0 16px 36px rgba(0,0,0,.36);display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden;position:relative;border:1px solid rgba(255,255,255,.06)">
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;padding:18px;text-align:center">
          <div style="width:68px;height:68px;border-radius:50%;background:rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center;font-size:28px;margin-bottom:12px">🎬</div>
          <div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.55)">Video to be inserted</div>
          <div style="font-size:15px;font-weight:700;color:#fff;margin-top:8px">${ex.name}</div>
          <div style="font-size:12px;line-height:1.5;color:rgba(255,255,255,.65);margin-top:8px">${ex.cue}</div>
        </div>
        <div style="position:absolute;left:10px;right:10px;bottom:10px;background:rgba(0,0,0,.55);backdrop-filter:blur(8px);padding:10px 12px;border-radius:14px">
          <div style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.7)">${ex.stage==='warmup' ? 'warm-up block' : ex.stage==='cooldown' ? 'cool-down block' : 'media placeholder'}</div>
          <div style="font-size:14px;font-weight:700;color:#fff;margin-top:4px">${ex.name}</div>
        </div>
      </div>
    `;
  }

  function renderMotionSvg(p, anim){
    function limb(a,b,w=7){
      const dx=b[0]-a[0], dy=b[1]-a[1], len=Math.sqrt(dx*dx+dy*dy), ang=Math.atan2(dy,dx)*180/Math.PI;
      const x=(a[0]+b[0])/2, y=(a[1]+b[1])/2;
      return `<div class="limb" style="left:${x-len/2}px;top:${y-w/2}px;width:${len}px;height:${w}px;transform:rotate(${ang}deg)"></div>`;
    }
    function j(pt){ return `<div class="joint" style="left:${pt[0]-6}px;top:${pt[1]-6}px"></div>`; }
    const extraBar = p.bar ? `<div class="bar" style="left:${p.bar[0]}px;top:${p.bar[1]}px;width:${p.bar[2]}px"></div>` : '';
    const arrow = `<div class="arrow" style="left:102px;top:${p.arrowY || 82}px">${({'row':'↔','bird':'↔'})[anim] || '↕'}</div>`;
    return `<div class="tanya-motion-wrap">${extraBar}${arrow}
      ${limb(p.head,p.neck,6)}${limb(p.neck,p.sL)}${limb(p.neck,p.sR)}${limb(p.neck,[(p.hL[0]+p.hR[0])/2,(p.hL[1]+p.hR[1])/2],8)}
      ${limb(p.sL,p.eL)}${limb(p.eL,p.wL)}${limb(p.sR,p.eR)}${limb(p.eR,p.wR)}
      ${limb(p.hL,p.kL,8)}${limb(p.kL,p.aL,8)}${limb(p.hR,p.kR,8)}${limb(p.kR,p.aR,8)}
      ${j(p.head)}${j(p.neck)}${j(p.sL)}${j(p.sR)}${j(p.eL)}${j(p.eR)}${j(p.wL)}${j(p.wR)}${j(p.hL)}${j(p.hR)}${j(p.kL)}${j(p.kR)}${j(p.aL)}${j(p.aR)}
    </div>`;
  }

  // ── Video filename helper ──────────────────────────────────
  function vid(file, label){ return { type:'video', url:'exercise-videos/'+file, matchedName:label||file }; }

  const LOCAL_WORKOUT_MEDIA = {
    // Barbell
    'Hip Thrust':                    vid('female-Barbell-barbell-hip-thrust-side.mp4','Hip Thrust'),
    'Barbell Hip Thrust':            vid('female-Barbell-barbell-hip-thrust-side.mp4','Hip Thrust'),
    'Skull Crusher':                 vid('female-Barbell-barbell-skullcrusher-side.mp4','Skull Crusher'),
    'Barbell Skull Crusher':         vid('female-Barbell-barbell-skullcrusher-side.mp4','Skull Crusher'),
    // Bodyweight
    'Knee Push-Up':                  vid('female-Bodyweight-bodyweight-knee-push-ups-front.mp4','Knee Push-Up'),
    'Knee Push-up':                  vid('female-Bodyweight-bodyweight-knee-push-ups-front.mp4','Knee Push-Up'),
    'Push-Up':                       vid('female-Bodyweight-push-up-front.mp4','Push-Up'),
    'Push-up':                       vid('female-Bodyweight-push-up-front.mp4','Push-Up'),
    'Full Push-up':                  vid('female-Bodyweight-push-up-front.mp4','Push-Up'),
    'Ring Row':                      vid('female-Bodyweight-ring-row-front.mp4','Ring Row'),
    // Cables
    'Cable Pullover':                vid('female-Cables-cable-pullover-front.mp4','Cable Pullover'),
    'Cable Pushdown':                vid('female-Cables-cable-push-down-side.mp4','Cable Pushdown'),
    'Tricep Pushdown':               vid('female-Cables-cable-push-down-side.mp4','Cable Pushdown'),
    'Cable Push-down':               vid('female-Cables-cable-push-down-side.mp4','Cable Pushdown'),
    'Cable Skull Crusher':           vid('female-Cables-cable-skullcrusher-side.mp4','Cable Skull Crusher'),
    // Cardio
    'Treadmill Walk':                vid('female-Cardio-treadmill-walk-side.mp4','Treadmill Walk'),
    // Dumbbells
    'Goblet Good Morning':           vid('female-Dumbbells-dumbbell-goblet-good-morning-side.mp4','Goblet Good Morning'),
    'Goblet Reverse Lunge':          vid('female-Dumbbells-dumbbell-goblet-reverse-lunge-side.mp4','Goblet Reverse Lunge'),
    'Dumbbell Reverse Lunge':        vid('female-Dumbbells-dumbbell-goblet-reverse-lunge-side.mp4','Goblet Reverse Lunge'),
    'Dumbbell Lunge':                vid('female-Dumbbells-dumbbell-goblet-reverse-lunge-side.mp4','Goblet Reverse Lunge'),
    'Hammer Curl':                   vid('female-Dumbbells-dumbbell-hammer-curl-side.mp4','Hammer Curl'),
    'Preacher Curl':                 vid('female-Dumbbells-dumbbell-preacher-curl-front.mp4','Preacher Curl'),
    'Single Arm Row':                vid('female-Dumbbells-dumbbell-single-arm-row-front.mp4','Single Arm Row'),
    'Dumbbell Row':                  vid('female-Dumbbells-dumbbell-single-arm-row-front.mp4','Single Arm Row'),
    'Seated Row':                    vid('female-Dumbbells-dumbbell-single-arm-row-front.mp4','Single Arm Row'),
    // Kettlebells
    'Concentration Curl':            vid('female-Kettlebells-kettlebell-concentration-curl-front.mp4','Concentration Curl'),
    'Farmers Carry':                 vid('female-Kettlebells-kettlebell-farmers-carry-side.mp4','Farmers Carry'),
    'Incline Shrug':                 vid('female-Kettlebells-kettlebell-incline-shrug-front_Sdl58oB.mp4','Incline Shrug'),
    'Single Leg Romanian Deadlift':  vid('female-Kettlebells-kettlebell-romanian-deadlift-single-front_LLQ00DH.mp4','Single Leg RDL'),
    'Romanian Deadlift':             vid('female-Kettlebells-kettlebell-romanian-deadlift-single-front_LLQ00DH.mp4','Romanian Deadlift'),
    'Russian Twist':                 vid('female-Kettlebells-kettlebell-russian-twist-front.mp4','Russian Twist'),
    'Single Arm Reverse Lunge':      vid('female-Kettlebells-kettlebell-single-arm-reverse-lunge-side.mp4','Single Arm Reverse Lunge'),
    'Kettlebell Row':                vid('female-Kettlebells-kettlebell-single-arm-row-front.mp4','Kettlebell Row'),
    'Sit-Up':                        vid('female-Kettlebells-kettlebell-situp-front.mp4','Sit-Up'),
    'Kettlebell Skull Crusher':      vid('female-Kettlebells-kettlebell-skull-crusher-front.mp4','KB Skull Crusher'),
    // Machine
    'Back Extension':                vid('female-Machine-machine-45-degree-back-extension-side.mp4','Back Extension'),
    'Face Pulls':                    vid('female-Machine-machine-face-pulls-side.mp4','Face Pulls'),
    // Bodyweight (continued)
    'Chin-Up':                       vid('female-bodyweight-chinup-front.mp4','Chin-Up'),
    'Hand Plank':                    vid('female-bodyweight-hand-plank-side_PurCsSV.mp4','Plank'),
    'Plank':                         vid('female-bodyweight-hand-plank-side_PurCsSV.mp4','Plank'),
    'Side Plank':                    vid('female-bodyweight-hand-side-plank-front.mp4','Side Plank'),
    'Hanging Knee Raises':           vid('female-bodyweight-hanging-knee-raises-front.mp4','Hanging Knee Raises'),
    // Dumbbell (continued)
    'Goblet Squat':                  vid('female-dumbbell-goblet-squat-front.mp4','Goblet Squat'),
    'Seated Overhead Press':         vid('female-dumbbell-seated-overhead-press-front.mp4','Seated Overhead Press'),
    // Machine (continued)
    'Hamstring Curl':                vid('female-machine-hamstring-curl-front.mp4','Hamstring Curl'),
    'Leg Extension':                 vid('female-machine-leg-extension-front.mp4','Leg Extension'),
    'Standing Calf Raises':          vid('female-machine-standing-calf-raises-front.mp4','Calf Raises'),
    'Calf Raises':                   vid('female-machine-standing-calf-raises-front.mp4','Calf Raises'),
    // Plate
    'Weighted Plank':                vid('female-plate-weighted-forearm-plank-front.mp4','Weighted Plank'),
    'Forearm Plank':                 vid('female-plate-weighted-forearm-plank-front.mp4','Forearm Plank'),
    // New exercise videos
    'Overhead Press':              vid('female-Dumbbells-dumbbell-overhead-press-side.mp4','Overhead Press'),
    'Dumbbell Overhead Press':     vid('female-Dumbbells-dumbbell-overhead-press-side.mp4','Overhead Press'),
    'Overhead Tricep Extension':   vid('female-Dumbbells-dumbbell-overhead-tricep-extension-front.mp4','Overhead Tricep Extension'),
    'Dumbbell Bench Press':        vid('female-dumbbell-bench-press-front_9Asgczg.mp4','Dumbbell Bench Press'),
    'Bench Press':                 vid('female-dumbbell-bench-press-front_9Asgczg.mp4','Dumbbell Bench Press'),
    // Stretch videos
    'Ab Stretch':                  vid('female-abdominals-stretch-variation-1-front.mp4','Ab Stretch'),
    'Abdominal Stretch':           vid('female-abdominals-stretch-variation-1-front.mp4','Ab Stretch'),
    'Core Stretch':                vid('female-abdominals-stretch-variation-2-front.mp4','Core Stretch'),
    'Bicep Stretch':               vid('female-biceps-stretch-variation-5-front.mp4','Bicep Stretch'),
    'Calf Stretch':                vid('female-calves-stretch-variation-1-front.mp4','Calf Stretch'),
    'Calf Stretch 2':              vid('female-calves-stretch-variation-2-front.mp4','Calf Stretch'),
    'Chest Stretch':               vid('female-chest-stretch-variation-4-front.mp4','Chest Stretch'),
    'Forearm Stretch':             vid('female-forearms-stretch-variation-1-front.mp4','Forearm Stretch'),
    'Glute Stretch':               vid('female-glutes-stretch-variation-3-front.mp4','Glute Stretch'),
    'Hamstring Stretch':           vid('female-hamstrings-stretch-variation-1-front.mp4','Hamstring Stretch'),
    'Lat Stretch':                 vid('female-lats-stretch-variation-1-front.mp4','Lat Stretch'),
    'Lats Stretch':                vid('female-lats-stretch-variation-2-front.mp4','Lat Stretch'),
    'Lower Back Stretch':          vid('female-lower-back-stretch-variation-1-front.mp4','Lower Back Stretch'),
    'Shoulder Stretch':            vid('female-shoulders-stretch-variation-3-front.mp4','Shoulder Stretch'),
    'Trap Stretch':                vid('female-traps-stretch-variation-1-front.mp4','Trap Stretch'),
    'Tricep Stretch':              vid('female-triceps-stretch-variation-1-front.mp4','Tricep Stretch'),
    // Yoga cooldown videos
    'Yoga Core Pose':              vid('female-yoga-core-pose-side.mp4','Yoga Core Pose'),
    'Downward Dog':                vid('female-yoga-downward-dog-side.mp4','Downward Dog'),
    'Child\'s Pose':               vid('female-yoga-downward-dog-side.mp4','Child\'s Pose'),
    'Seated Pigeon':               vid('female-yoga-core-pose-side.mp4','Seated Pigeon'),
    'Slow Breathing Reset':        vid('female-yoga-downward-dog-with-fingers-facing-feet-side (1).mp4','Breathing Reset'),

    // ── Stretch library video mappings ───────────────────────────
    // Arms focus stretches
    'Cross-Body Shoulder Stretch': vid('female-shoulders-stretch-variation-3-front.mp4','Shoulder Stretch'),
    'Bicep Wall Stretch':          vid('female-biceps-stretch-variation-5-front.mp4','Bicep Stretch'),
    'Overhead Tricep Stretch':     vid('female-triceps-stretch-variation-1-front.mp4','Tricep Stretch'),
    // Upper Body focus stretches
    'Chest Opener':                vid('female-chest-stretch-variation-4-front.mp4','Chest Stretch'),
    'Standing Lat Stretch':        vid('female-lats-stretch-variation-1-front.mp4','Lat Stretch'),
    'Neck Side Stretch':           vid('female-traps-stretch-variation-1-front.mp4','Neck Stretch'),
    // Glutes focus stretches
    'Pigeon Hip Stretch':          vid('female-glutes-stretch-variation-3-front.mp4','Glute Stretch'),
    'Figure-Four Glute Stretch':   vid('female-glutes-stretch-variation-3-front.mp4','Figure-Four Stretch'),
    'Kneeling Hip Flexor':         vid('female-yoga-core-pose-side.mp4','Hip Flexor Stretch'),
    // Lower Body focus stretches
    'Standing Hamstring Stretch':  vid('female-hamstrings-stretch-variation-1-front.mp4','Hamstring Stretch'),
    'Standing Quad Stretch':       vid('female-calves-stretch-variation-1-front.mp4','Quad Stretch'),
    'Calf Stretch on Step':        vid('female-calves-stretch-variation-2-front.mp4','Calf Stretch'),
    // Core focus stretches
    'Cat-Cow Mobilisation':        vid('female-lower-back-stretch-variation-1-front.mp4','Lower Back Stretch'),
    'Cobra Press':                 vid('female-abdominals-stretch-variation-1-front.mp4','Ab Stretch'),
    'Thread the Needle':           vid('female-traps-mid-back-stretch-variation-1-front.mp4','Thread the Needle'),
    // Full Body focus stretches
    "World's Greatest Stretch":    vid('female-yoga-downward-dog-side.mp4','Worlds Greatest Stretch'),
    'Deep Squat Hold':             vid('female-abdominals-stretch-variation-2-front.mp4','Deep Squat Hold'),

    // ── Supermans / kickbacks ─────────────────────────────────────
    'Supermans':                   vid('female-Bodyweight-supermans-front.mp4','Supermans'),
    'Superman':                    vid('female-Bodyweight-supermans-front.mp4','Supermans'),
    'Kickbacks':                   vid('female-Bodyweight-kickbacks-front.mp4','Kickbacks'),
    'Glute Kickback':              vid('female-Bodyweight-kickbacks-front.mp4','Kickbacks'),
    'Dead Hang':                   vid('female-Bodyweight-dead-hang-side.mp4','Dead Hang'),
    'Forward Lunges':              vid('female-Bodyweight-forward-lunges-front.mp4','Forward Lunges'),
    'Calf Raises Bodyweight':      vid('female-Bodyweight-calf-raises-side.mp4','Calf Raises'),
    'Bench Dips':                  vid('female-Bodyweight-bench-dips-side.mp4','Bench Dips'),
    'Lateral Raise':               vid('female-Dumbbells-dumbbell-lateral-raise-front.mp4','Lateral Raise'),
    'Dumbbell Lateral Raise':      vid('female-Dumbbells-dumbbell-lateral-raise-front.mp4','Lateral Raise'),
    'Reverse Row':                 vid('female-bodyweight-reverse-row-front.mp4','Reverse Row'),
    'Elbow Side Plank':            vid('female-bodyweight-elbow-side-plank-front.mp4','Elbow Side Plank'),
    'Forearm Side Plank':          vid('female-bodyweight-hand-side-plank-front.mp4','Side Plank'),
  };

  const MUSCLEWIKI_API_URL = 'https://api.musclewiki.com/exercises';
  const MUSCLEWIKI_API_KEY = 'mw_RNY-vD7jE1QUPLMjUj9C5j3nXruGfdNYdZIrL8x5SSo';
  const TANYA_MEDIA_CACHE = {};

  function normalizeWorkoutName(name){
    return String(name || '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function deepCollectMediaUrls(value, bucket = []){
    if(!value) return bucket;
    if(typeof value === 'string'){
      const v = value.trim();
      if(/^https?:\/\//i.test(v) && /(mp4|webm|mov|m3u8|gif|jpg|jpeg|png|webp)(\?|$)/i.test(v)) bucket.push(v);
      return bucket;
    }
    if(Array.isArray(value)){
      value.forEach(item => deepCollectMediaUrls(item, bucket));
      return bucket;
    }
    if(typeof value === 'object'){
      Object.values(value).forEach(item => deepCollectMediaUrls(item, bucket));
      return bucket;
    }
    return bucket;
  }

  function pickExerciseArray(payload){
    if(Array.isArray(payload)) return payload;
    if(payload && Array.isArray(payload.exercises)) return payload.exercises;
    if(payload && Array.isArray(payload.data)) return payload.data;
    if(payload && Array.isArray(payload.results)) return payload.results;
    return [];
  }

  function scoreWorkoutExerciseMatch(targetName, candidate){
    const target = normalizeWorkoutName(targetName);
    const candidateName = normalizeWorkoutName(candidate && (candidate.name || candidate.exercise_name || candidate.title || candidate.slug || candidate.id));
    if(!candidateName) return -1;
    if(target === candidateName) return 200;

    const tWords = target.split(' ').filter(Boolean);
    const cWords = new Set(candidateName.split(' ').filter(Boolean));
    let score = 0;
    let matched = 0;
    tWords.forEach(word => {
      if(cWords.has(word)){
        matched += 1;
        score += word.length > 4 ? 18 : 12;
      }
    });

    if(candidateName.includes(target) || target.includes(candidateName)) score += 30;
    if(matched === 0) return -1;
    if(tWords.length >= 2 && matched / tWords.length < 0.6) score -= 20;
    return score;
  }

  async function fetchMuscleWikiMediaByName(exerciseName){
    if(TANYA_MEDIA_CACHE[exerciseName] !== undefined) return TANYA_MEDIA_CACHE[exerciseName];

    const url = new URL(MUSCLEWIKI_API_URL);
    url.searchParams.set('name', exerciseName);
    url.searchParams.set('limit', '8');

    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'X-API-Key': MUSCLEWIKI_API_KEY,
        'Accept': 'application/json'
      }
    });

    if(!res.ok){
      throw new Error('MuscleWiki API request failed: ' + res.status);
    }

    const payload = await res.json();
    const exercises = pickExerciseArray(payload)
      .map(item => ({ item, score: scoreWorkoutExerciseMatch(exerciseName, item) }))
      .filter(w => w.score >= 20)
      .sort((a,b) => b.score - a.score);

    for(const wrap of exercises){
      const urls = [...new Set(deepCollectMediaUrls(wrap.item))];
      const videoUrl = urls.find(u => /(mp4|webm|mov|m3u8)(\?|$)/i.test(u));
      const gifUrl = urls.find(u => /gif(\?|$)/i.test(u));
      const imageUrls = urls.filter(u => /(jpg|jpeg|png|webp)(\?|$)/i.test(u));

      if(videoUrl){
        TANYA_MEDIA_CACHE[exerciseName] = {
          type: 'video',
          url: videoUrl,
          matchedName: wrap.item.name || wrap.item.exercise_name || exerciseName
        };
        return TANYA_MEDIA_CACHE[exerciseName];
      }

      if(gifUrl){
        TANYA_MEDIA_CACHE[exerciseName] = {
          type: 'gif',
          url: gifUrl,
          matchedName: wrap.item.name || wrap.item.exercise_name || exerciseName
        };
        return TANYA_MEDIA_CACHE[exerciseName];
      }

      if(imageUrls.length){
        TANYA_MEDIA_CACHE[exerciseName] = {
          type: 'frames',
          frame0: imageUrls[0],
          frame1: imageUrls[1] || imageUrls[0],
          matchedName: wrap.item.name || wrap.item.exercise_name || exerciseName
        };
        return TANYA_MEDIA_CACHE[exerciseName];
      }
    }

    TANYA_MEDIA_CACHE[exerciseName] = null;
    return null;
  }

  async function resolveWorkoutMedia(ex){
    const alias = MEDIA_ALIASES[ex.name] || ex.mediaAlias || ex.name;
    // Local videos only — no external API calls
    return LOCAL_WORKOUT_MEDIA[ex.name] || LOCAL_WORKOUT_MEDIA[alias] || null;
  }

  async function showPlayerExercise(ex){
    const mediaWrap = document.getElementById('wp-figure-container');
    if(!mediaWrap) return;
    mediaWrap.innerHTML = buildVideoPlaceholder(ex);

    const media = await resolveWorkoutMedia(ex);
    if(!(media && TANYA_WORKOUT.session && TANYA_WORKOUT.session.activeExerciseId === ex.id)){
      if(TANYA_WORKOUT.session) TANYA_WORKOUT.session.media = null;
      return;
    }

    let mediaInner = '';
    if(media.type === 'video'){
      mediaInner = `<video id="tanya-media-video" src="${media.url}" autoplay muted loop playsinline preload="metadata" style="width:100%;height:240px;object-fit:cover;display:block;background:#000"></video>`;
    }else if(media.type === 'gif'){
      mediaInner = `<img id="tanya-media-gif" src="${media.url}" alt="${ex.name}" style="width:100%;height:240px;object-fit:cover;display:block">`;
    }else if(media.type === 'frames'){
      mediaInner = `<img id="tanya-media-frame" src="${media.frame0}" alt="${ex.name}" style="width:100%;height:240px;object-fit:cover;display:block">`;
    }else if(media.url){
      mediaInner = `<img id="tanya-media-gif" src="${media.url}" alt="${ex.name}" style="width:100%;height:240px;object-fit:cover;display:block">`;
    }

    mediaWrap.innerHTML = `<div style="width:240px;border-radius:22px;overflow:hidden;background:#111;box-shadow:0 16px 36px rgba(0,0,0,.36)">${mediaInner}</div>`;
    TANYA_WORKOUT.session.media = media;
  }

  function formatClock(totalSeconds){
    const m = Math.floor(totalSeconds/60);
    const s = totalSeconds%60;
    return `${m}:${String(s).padStart(2,'0')}`;
  }

  function updateElapsedClock(){
    const el = document.getElementById('wp-elapsed-display');
    if(el && TANYA_WORKOUT.session) el.textContent = formatClock(TANYA_WORKOUT.session.elapsed);
  }

  function updateRepUI(){
    const s = TANYA_WORKOUT.session;
    const ex = s.exercise;
    const repEl = document.getElementById('wp-rep-counter');
    const barEl = document.getElementById('wp-rep-bar');
    const setEl = document.getElementById('wp-current-set');
    const repsLabel = repEl?.nextElementSibling;
    const progressText = document.getElementById('wp-progress-text');
    const wc = document.getElementById('wp-weight-controls');

    if(ex.isStretch){
      if(repEl) repEl.textContent = `${ex.dur}s`;
      if(repsLabel) repsLabel.textContent = 'HOLD';
      if(barEl) barEl.style.width = '100%';
      if(setEl) setEl.textContent = ex.stage === 'cooldown' ? '🧊' : '🧘';
      if(wc) wc.style.display = 'none';
    } else {
      if(repEl) repEl.textContent = `${s.currentRep}/${ex.reps}`;
      if(repsLabel) repsLabel.textContent = 'REPS';
      if(barEl) barEl.style.width = `${(s.currentRep/ex.reps)*100}%`;
      if(setEl) setEl.textContent = `${s.currentSet}/${ex.sets}`;
      if(wc) wc.style.display = '';
    }
    if(progressText) progressText.textContent = `Exercise ${s.exerciseIndex+1} of ${s.plan.exercises.length}`;
  }

  function setExerciseHeader(){
    const s = TANYA_WORKOUT.session;
    const ex = s.exercise;
    const isWeighted = !!ex.weighted;
    const savedLoad = s.selectedWeightKg || 0;
    document.getElementById('wp-workout-name').textContent = `${s.plan.focus} workout`;
    document.getElementById('wp-exercise-name').textContent = ex.name;
    document.getElementById('wp-muscle-group').textContent = (ex.muscles||[]).join(' • ');
    document.getElementById('wp-instructions').textContent = ex.cue;
    document.getElementById('wp-reps-val').textContent = ex.reps;
    document.getElementById('wp-weight-val').textContent = isWeighted ? `${savedLoad} lbs` : 'BW';
    document.getElementById('wp-calories-burned').textContent = s.calories;
    document.getElementById('wp-next-exercise-name').textContent = getNextExerciseName();
    // Round badge for circuit workouts
    const roundBadge = document.getElementById('wp-round-badge');
    if(roundBadge){
      if(ex._roundNum && ex._totalRounds){
        roundBadge.style.display = 'inline-block';
        roundBadge.textContent = `Round ${ex._roundNum}/${ex._totalRounds}`;
      } else if(ex.isStretch && ex.stage !== 'cooldown'){
        roundBadge.style.display = 'inline-block';
        roundBadge.textContent = '🔥 Warm-Up';
      } else if(ex.stage === 'cooldown'){
        roundBadge.style.display = 'inline-block';
        roundBadge.textContent = '🧊 Cool-Down';
      } else {
        roundBadge.style.display = 'none';
      }
    }
    // Hide weight controls for warmup/cooldown
    const wc = document.getElementById('wp-weight-controls');
    if(wc) wc.style.display = (ex.isStretch && ex.stage !== 'cooldown' || ex.stage === 'cooldown') ? 'none' : '';
    // Update set display
    const setEl = document.getElementById('wp-current-set');
    if(setEl) setEl.textContent = (ex.isStretch && ex.stage !== 'cooldown' || ex.stage === 'cooldown') ? ex.isStretch && ex.stage !== 'cooldown' ? '🔥' : '🧊' : `${s.currentSet}/${ex.sets}`;
  }

  function getNextExerciseName(){
    const s = TANYA_WORKOUT.session;
    const sameExerciseNextSet = s.currentSet < s.exercise.sets;
    if(sameExerciseNextSet) return `${s.exercise.name} · set ${s.currentSet+1}`;
    const next = s.plan.exercises[s.exerciseIndex+1];
    return next ? next.name : 'Workout complete';
  }

  function clearWorkoutTimers(){
    const s = TANYA_WORKOUT.session;
    if(!s) return;
    clearInterval(s.elapsedTimer);
    clearInterval(s.repTimer);
    clearInterval(s.restTimer);
    clearInterval(s.mediaTimer);
    clearTimeout(s.countdownTimer);
    clearSpeechQ();
  }

  function startElapsedTimer(){
    const s = TANYA_WORKOUT.session;
    clearInterval(s.elapsedTimer);
    s.elapsedTimer = setInterval(()=>{
      if(s.paused) return;
      s.elapsed += 1;
      updateElapsedClock();
    },1000);
  }

  function startCountdownThenSet(){
    const s = TANYA_WORKOUT.session;
    const overlay = document.getElementById('wp-countdown-overlay');
    const num = document.getElementById('wp-countdown-num');
    const isFirstEver = s.exerciseIndex === 0 && s.currentSet === 1;

    if(!isFirstEver){
      // Subsequent exercises: just announce name, no 3-2-1
      if(overlay) overlay.style.display = 'none';
      const ex = s.exercise;
      clearSpeechQ();
      if(ex.isStretch){
        safeSpeak(`Next: ${ex.name}. Hold for ${ex.dur} seconds.`, 1800);
      } else {
        safeSpeak(`Next: ${ex.name}.`, 1800);
      }
      setTimeout(startRepLoop, 2200);
      return;
    }

    // First exercise: full 3-2-1
    if(!overlay || !num){ startRepLoop(); return; }
    overlay.style.display = 'flex';
    let count = 3;
    num.textContent = 'Ready';
    clearSpeechQ();
    safeSpeak('Workout starting. Get ready!', 0);
    s.countdownTimer = setTimeout(function tick(){
      if(s.paused){ s.countdownTimer = setTimeout(tick, 200); return; }
      if(count > 0){
        num.textContent = String(count);
        safeSpeak(String(count), 0);
        count -= 1;
        s.countdownTimer = setTimeout(tick, 1000);
      } else {
        num.textContent = 'Go!';
        safeSpeak('Go!', 0);
        s.countdownTimer = setTimeout(()=>{ overlay.style.display = 'none'; startRepLoop(); }, 800);
      }
    }, 1200);
  }

  function startRepLoop(){
    const s = TANYA_WORKOUT.session;
    const ex = s.exercise;
    s.currentRep = 0;
    updateRepUI();

    // For stretches/holds: countdown timer instead of rep loop
    if(ex.isStretch){
      let remaining = ex.dur || 30;
      const counterEl = document.getElementById('wp-rep-counter');
      const barEl = document.getElementById('wp-rep-bar');
      if(counterEl){ counterEl.textContent = `${remaining}s`; counterEl.nextElementSibling && (counterEl.nextElementSibling.textContent = 'HOLD'); }
      if(barEl) barEl.style.width = '100%';
      s.repTimer = setInterval(()=>{
        if(s.paused) return;
        remaining--;
        if(counterEl) counterEl.textContent = `${remaining}s`;
        if(barEl) barEl.style.width = `${Math.max(0,(remaining/ex.dur)*100)}%`;
        if(remaining <= 3 && remaining > 0) safeSpeak(String(remaining), 0);
        if(remaining <= 0){ clearInterval(s.repTimer); setTimeout(completeCurrentSet, 400); }
      }, 1000);
      return;
    }

    // Normal rep loop — count reps, speak only halfway and last 3
    s.repTimer = setInterval(()=>{
      if(s.paused) return;
      s.currentRep += 1;
      updateRepUI();
      const half = Math.floor(ex.reps / 2);
      if(s.currentRep === half) safeSpeak('Halfway', 0);
      else if(s.currentRep >= ex.reps - 2 && s.currentRep < ex.reps) safeSpeak(String(ex.reps - s.currentRep + 1 + ' more'), 0);
      if(s.media && s.media.type === 'frames'){
        const frame = document.getElementById('tanya-media-frame');
        if(frame) frame.src = (s.currentRep % 2 === 0) ? s.media.frame1 : s.media.frame0;
      }
      if(s.currentRep >= ex.reps){
        clearInterval(s.repTimer);
        setTimeout(completeCurrentSet, 450);
      }
    }, Math.max(700, Math.round(ex.repSeconds * 1000)));
  }

  function startRest(seconds=25){
    const s = TANYA_WORKOUT.session;
    const restScreen = document.getElementById('wp-rest-screen');
    const exScreen = document.getElementById('wp-exercise-screen');
    const restNum = document.getElementById('wp-rest-timer-display');
    if(restScreen) restScreen.style.display = 'block';
    if(exScreen) exScreen.style.display = 'none';
    const nextName = getNextExerciseName();
    document.getElementById('wp-next-exercise-name').textContent = nextName;
    let left = seconds;
    if(restNum) restNum.textContent = left;
    clearSpeechQ();
    safeSpeak('Rest.', 800); // 0.8s gap before speaking
    s.restTimer = setInterval(()=>{
      if(s.paused) return;
      left -= 1;
      if(restNum) restNum.textContent = left;
      if(left === 3) safeSpeak('Get ready.', 0);
      if(left <= 0){
        clearInterval(s.restTimer);
        proceedAfterRest();
      }
    },1000);
  }

  function proceedAfterRest(){
    const s = TANYA_WORKOUT.session;
    if(s.currentSet < s.exercise.sets){
      s.currentSet += 1;
      startExerciseScreen();
      return;
    }
    s.exerciseIndex += 1;
    if(s.exerciseIndex >= s.plan.exercises.length){
      finishWorkoutPlayer();
      return;
    }
    s.exercise = s.plan.exercises[s.exerciseIndex];
    s.currentSet = 1;
    startExerciseScreen();
  }

  async function startExerciseScreen(){
    const s = TANYA_WORKOUT.session;
    s.activeExerciseId = s.exercise.id;
    document.getElementById('wp-rest-screen').style.display = 'none';
    document.getElementById('wp-exercise-screen').style.display = 'block';
    document.getElementById('wp-complete-screen').style.display = 'none';
    document.getElementById('wp-pause-btn').textContent = '⏸ Pause';
    document.getElementById('wp-progress-bar').style.width = `${((s.exerciseIndex)/s.plan.exercises.length)*100}%`;
    setExerciseHeader();
    await showPlayerExercise(s.exercise);
    updateRepUI();
    startCountdownThenSet();
  }

  function completeCurrentSet(){
    const s = TANYA_WORKOUT.session;
    const ex = s.exercise;
    const userWeightLbs = parseFloat((APP.profile && APP.profile.weight) || 140);
    const userWeight = userWeightLbs / 2.2046; // convert to kg for MET formula
    const loadLbs = ex.weighted ? (s.selectedWeightLbs || 0) : 0;
    const loadKg = loadLbs * 0.453592;
    const perSetMinutes = ((ex.reps * ex.repSeconds) / 60);
    const loadFactor = ex.weighted ? (1 + Math.min(loadKg / Math.max(userWeight, 20), 0.55)) : 1;
    s.calories += Math.max(1, Math.round((ex.met || 5) * loadFactor * userWeight * (perSetMinutes / 60)));
    document.getElementById('wp-calories-burned').textContent = s.calories;
    startRest(ex.restSeconds || 30);
  }

  function finishWorkoutPlayer(){
    const s = TANYA_WORKOUT.session;
    clearWorkoutTimers();
    document.getElementById('wp-rest-screen').style.display = 'none';
    document.getElementById('wp-exercise-screen').style.display = 'none';
    document.getElementById('wp-complete-screen').style.display = 'block';
    document.getElementById('wp-progress-bar').style.width = '100%';
    document.getElementById('wp-final-kcal').textContent = s.calories;
    document.getElementById('wp-final-exercises').textContent = s.plan.exercises.length;
    document.getElementById('wp-final-time').textContent = formatClock(s.elapsed);
  }

  window.startWorkoutPlayer = function(){
    if(!TANYA_WORKOUT.currentPlan) tanyaGenerateWorkout(false);
    const plan = TANYA_WORKOUT.currentPlan;
    if(!plan || !plan.exercises.length){
      showToast('No exercises available for this plan','error');
      return;
    }
    const overlay = document.getElementById('workout-player-overlay');
    if(!overlay) return;
    overlay.style.display = 'flex';
    TANYA_WORKOUT.session = {
      plan,
      exerciseIndex:0,
      currentSet:1,
      currentRep:0,
      elapsed:0,
      calories:0,
      paused:false,
      exercise:plan.exercises[0],
      activeExerciseId:plan.exercises[0].id,
      selectedWeightLbs:getWorkoutWeightMemory(),
      elapsedTimer:null, repTimer:null, restTimer:null, mediaTimer:null, countdownTimer:null, media:null
    };
    startElapsedTimer();
    startExerciseScreen();
  };

  window.pauseResumeWorkout = function(){
    const s = TANYA_WORKOUT.session;
    if(!s) return;
    s.paused = !s.paused;
    document.getElementById('wp-pause-btn').textContent = s.paused ? '▶ Resume' : '⏸ Pause';
    const vid = document.getElementById('tanya-media-video');
    if(vid){
      if(s.paused) vid.pause();
      else vid.play().catch(()=>{});
    }
  };

  window.markSetDoneEarly = function(){
    const s = TANYA_WORKOUT.session;
    if(!s) return;
    clearInterval(s.repTimer);
    s.currentRep = s.exercise.reps;
    updateRepUI();
    completeCurrentSet();
  };

  window.skipExercise = function(){
    const s = TANYA_WORKOUT.session;
    if(!s) return;
    clearInterval(s.repTimer);
    clearInterval(s.restTimer);
    s.currentSet = s.exercise.sets;
    proceedAfterRest();
  };

  window.skipRest = function(){
    const s = TANYA_WORKOUT.session;
    if(!s) return;
    clearInterval(s.restTimer);
    proceedAfterRest();
  };

  window.endWorkoutEarly = function(){
    const overlay = document.getElementById('workout-player-overlay');
    if(overlay) overlay.style.display = 'none';
    clearWorkoutTimers();
    TANYA_WORKOUT.session = null;
    if(window.speechSynthesis) window.speechSynthesis.cancel();
  };

  window.saveAndClosePlayer = async function(){
    const s = TANYA_WORKOUT.session;
    if(!s) return endWorkoutEarly();
    const log = {
      completed:true,
      date: APP.today,
      focus: s.plan.focus,
      level: s.plan.level,
      duration: s.elapsed,
      calories: s.calories,
      exercises: s.plan.exercises.map(ex => ({name:ex.name, sets:ex.sets, reps:ex.reps}))
    };
    await fsSet('workout_logs', APP.today, log);
    showToast(`Workout saved · ${s.calories} kcal`, 'success');
    endWorkoutEarly();
    if(typeof refreshDashboard === 'function') refreshDashboard();
    if(typeof renderWorkoutHistory === 'function') renderWorkoutHistory();
  };

  window.adjustWeight = function(delta){
    const s = TANYA_WORKOUT.session;
    if(!s) return;
    if(!s.exercise.weighted){
      showToast('This movement uses bodyweight only.','info');
      return;
    }
    s.selectedWeightLbs = Math.max(0, Math.round(((s.selectedWeightLbs || 0) + delta)));
    saveWorkoutWeightMemory(s.selectedWeightLbs);
    document.getElementById('wp-weight-val').textContent = s.selectedWeightLbs > 0 ? `${s.selectedWeightLbs} lbs` : 'BW';
  };
  window.adjustReps = function(delta){
    const s = TANYA_WORKOUT.session;
    if(!s) return;
    s.exercise.reps = Math.max(4, s.exercise.reps + delta);
    document.getElementById('wp-reps-val').textContent = s.exercise.reps;
    updateRepUI();
  };
  window.watchExerciseDemo = function(){ showToast('The workout already uses the matched or guided demo on screen.','info'); };

  // Override workouts page refresh completely
  window.refreshWorkouts = function(){
    APP.profile = APP.profile || JSON.parse(localStorage.getItem(LS.key('profile_profile')) || '{}');
    renderWorkoutRebuild();
    if(typeof renderWorkoutHistory === 'function') renderWorkoutHistory();
    if(typeof renderFitnessLevelProgress === 'function') renderFitnessLevelProgress(APP.profile || {});
  };
})();