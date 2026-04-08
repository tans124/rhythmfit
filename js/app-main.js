// ══════════════════════════════════════════════════════
// WORKOUT PLAYER ENGINE
// ══════════════════════════════════════════════════════

// ── LOCAL VIDEO LOOKUP ────────────────────────────────
// Converts exercise name to kebab-case filename and checks exercise-videos/ folder
function exNameToFilename(name){
  return name.toLowerCase()
    .replace(/['']/g,"")          // remove apostrophes
    .replace(/[^a-z0-9]+/g,'-')   // non-alphanumeric → hyphen
    .replace(/^-+|-+$/g,'');       // trim leading/trailing hyphens
}

async function checkLocalVideo(exName){
  const base = 'exercise-videos/' + exNameToFilename(exName);
  for(const ext of ['.mp4','.webm','.gif']){
    const url = base + ext;
    try {
      const r = await fetch(url, {method:'HEAD'});
      if(r.ok) return { type:'localvideo', url, ext };
    } catch(e){}
  }
  return null;
}

// ── FREE EXERCISE MEDIA (no API key required) ─────────
// Uses the open-source free-exercise-db hosted on GitHub raw CDN.
// Falls back to Wger's free API, then to the kinematic SVG.
const GIF_CACHE = {};
const FREE_DB_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
const FREE_DB_JSON = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';
let FREE_DB_INDEX = null;

const EXERCISE_MEDIA_ALIASES = {
  'Goblet Squat': 'Dumbbell Goblet Squat',
  'Dumbbell Lunges': 'Dumbbell Lunge',
  'Lat Pulldown': 'Wide-Grip Lat Pulldown',
  'Chest Press Machine': 'Lever Chest Press',
  'Seated Row': 'Cable Seated Row',
  'Leg Press': 'Lever Leg Press',
  'Dumbbell Shoulder Press': 'Seated Dumbbell Press',
  'Bicep Curl': 'Barbell Curl',
  'Barbell Squat': 'Barbell Full Squat',
  'Back Squat': 'Barbell Full Squat',
  'Romanian Deadlift': 'Barbell Romanian Deadlift',
  'Bench Press': 'Barbell Bench Press',
  'Hip Thrust': 'Barbell Hip Thrust',
  'Pull-ups (Assisted)': 'Pull-up',
  'Conventional Deadlift': 'Barbell Deadlift',
  'Overhead Press': 'Standing Barbell Shoulder Press',
  'Bodyweight Squat': 'Bodyweight Squat',
  'Glute Bridge': 'Butt Lift Bridge',
  'Knee Push-up': 'Push-up',
  'Wall Push-up': 'Push-up',
  'Jump Squat': 'Jump Squat',
  'Full Push-up': 'Push-up',
  'Mountain Climber': 'Mountain Climbers',
  'Single-leg Glute Bridge': 'Single Leg Butt Lift Bridge',
  'Explosive Push-up': 'Plyo Push-up',
  'Jump Rope': 'Jump Rope',
  "Child's Pose": "Child Pose",
  'Cat-Cow': 'Cat Stretch',
  'Warrior I': 'Warrior Pose I',
  'Warrior II': 'Warrior Pose II',
  'Pigeon Pose': 'Pigeon Stretch',
  'Seated Spinal Twist': 'Seated Floor Twists',
  'Legs Up the Wall': 'Legs-Up-the-Wall Pose',
  'Dumbbell Row': 'Dumbbell Bent Over Row'
};

const BUILTIN_ANIMATION_ONLY = new Set([
  'Lat Pulldown',
  'Overhead Press',
  'Dumbbell Shoulder Press',
  'Pull-ups (Assisted)'
]);

const STRICT_MEDIA_ONLY = new Set([
  'Lat Pulldown',
  'Overhead Press',
  'Hip Thrust',
  'Bench Press',
  'Romanian Deadlift',
  'Conventional Deadlift',
  'Pull-ups (Assisted)',
  'Dumbbell Shoulder Press',
  'Chest Press Machine',
  'Seated Row',
  'Leg Press'
]);

const BODY_PART_GROUPS = {
  shoulders:['shoulder','deltoid'],
  back:['lat','back','row','pulldown','pullup'],
  chest:['chest','bench','pressup','pushup','push-up','pec'],
  glutes:['glute','hip','thrust','bridge','butt'],
  legs:['leg','squat','lunge','quad','hamstring','calf'],
  arms:['bicep','tricep','curl'],
  core:['core','ab','abs','crunch','mountain','plank']
};

function getTargetMediaName(appName){
  return EXERCISE_MEDIA_ALIASES[appName] || appName;
}

function getBodyPartTags(name){
  const norm = normalizeExerciseName(name);
  const tags = [];
  Object.entries(BODY_PART_GROUPS).forEach(([group, words]) => {
    if(words.some(word => norm.includes(word))) tags.push(group);
  });
  return tags;
}

function hasConflictingBodyPart(appName, candidate){
  const targetTags = getBodyPartTags(getTargetMediaName(appName));
  const candTags = getBodyPartTags(candidate.name + ' ' + candidate.id);
  if(!targetTags.length || !candTags.length) return false;
  if(targetTags.some(tag => candTags.includes(tag))) return false;
  return true;
}

function normalizeExerciseName(name){
  return (name || '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

async function loadFreeExerciseIndex(){
  if(FREE_DB_INDEX) return FREE_DB_INDEX;
  try {
    const r = await fetch(FREE_DB_JSON, { signal: AbortSignal.timeout(7000) });
    if(!r.ok) throw new Error('free-db fetch failed');
    const items = await r.json();
    FREE_DB_INDEX = items.map(item => ({
      ...item,
      _normName: normalizeExerciseName(item.name),
      _normId: normalizeExerciseName(item.id)
    }));
  } catch (e) {
    FREE_DB_INDEX = [];
  }
  return FREE_DB_INDEX;
}

function tryLoadImg(url){
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(url);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function scoreExerciseMatch(appName, candidate){
  const target = normalizeExerciseName(getTargetMediaName(appName));
  if(!target) return -1;
  if(hasConflictingBodyPart(appName, candidate)) return -1;
  if(candidate._normName === target || candidate._normId === target) return 120;

  const tWords = target.split(' ').filter(Boolean);
  const cWords = new Set(`${candidate._normName} ${candidate._normId}`.split(' ').filter(Boolean));
  let score = 0;
  let matchedWords = 0;

  tWords.forEach(word => {
    if(cWords.has(word)){
      matchedWords += 1;
      score += (word.length > 5 ? 20 : 12);
    }
  });

  const coverage = matchedWords / Math.max(1, tWords.length);
  if(candidate._normName.includes(target) || candidate._normId.includes(target)) score += 35;
  if(target.includes(candidate._normName) && candidate._normName.length > 8) score += 25;

  if(matchedWords === 0) return -1;
  if(tWords.length >= 3 && coverage < 0.67) score -= 35;
  if(tWords.length === 2 && coverage < 1) score -= 20;
  if(STRICT_MEDIA_ONLY.has(appName) && coverage < 0.8) return -1;

  return score;
}

async function fetchExerciseGif(exName){
  if(GIF_CACHE[exName] !== undefined) return GIF_CACHE[exName];

  // 0 — Local exercise-videos/ folder takes priority (user-supplied videos)
  const local = await checkLocalVideo(exName);
  if(local){ GIF_CACHE[exName] = local; return local; }

  const db = await loadFreeExerciseIndex();
  if(db.length){
    const ranked = db
      .map(item => ({ item, score: scoreExerciseMatch(exName, item) }))
      .filter(x => x.score >= 45 && Array.isArray(x.item.images) && x.item.images.length)
      .sort((a,b) => b.score - a.score);

    const bestWrap = ranked[0];
    const secondWrap = ranked[1];
    const best = bestWrap?.item;

    if(best){
      const bestScore = bestWrap.score || 0;
      const secondScore = secondWrap?.score || 0;
      const ambiguous = secondScore > 0 && Math.abs(bestScore - secondScore) < 10 && STRICT_MEDIA_ONLY.has(exName);
      if(!ambiguous){
        const frame0 = FREE_DB_BASE + best.images[0];
        const frame1 = FREE_DB_BASE + (best.images[1] || best.images[0]);
        const ok = await Promise.race([
          tryLoadImg(frame0),
          new Promise(r => setTimeout(() => r(null), 5000))
        ]);
        if(ok){
          GIF_CACHE[exName] = {
            type: 'frames',
            frame0,
            frame1,
            isGif: false,
            source: 'free-exercise-db',
            matchedName: best.name
          };
          return GIF_CACHE[exName];
        }
      }
    }
  }

  GIF_CACHE[exName] = null;
  return null;
}

const PLAYER = {
  exercises:[],currentIdx:0,currentSet:1,isPaused:false,isResting:false,
  elapsedTimer:null,elapsedSeconds:0,
  repTimer:null,currentRep:0,repDuration:3, // seconds per rep
  restTimer:null,goToNextAfterRest:false,
  _frameTimer:null,_cdTimeout:null,_exerciseToken:0,
  completedExercises:[],totalCaloriesBurned:0,
  weights:{},reps:{},workoutName:'',
  speech: window.speechSynthesis||null
};

// ══════════════════════════════════════════════════════
// KINEMATIC FIGURE SYSTEM
// Clear circle-joint + line-limb skeleton, viewBox 0 0 130 210
// Female character: pink top, dark shorts, skin tone limbs
// ══════════════════════════════════════════════════════
const FIG={skin:'#F5C5A3',top:'#E91E63',short:'#37474F',hair:'#5D4037',jFill:'white',jStr:'#E91E63',shoe:'#E91E63'};

function kL(x1,y1,x2,y2,w,c){return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;}
function kC(cx,cy,r,f,s,sw){return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}"${s?` stroke="${s}" stroke-width="${sw||1}"`:''}/>`;}

// Draw full front-view body from joint positions
// joints: hd,nk,sL,sR,eL,eR,wL,wR,hpL,hpR,kL,kR,aL,aR
function kBody(j){
  const{hd,nk,sL,sR,eL,eR,wL,wR,hpL,hpR,kL,kR,aL,aR}=j;
  const F=FIG;
  const sCX=(sL[0]+sR[0])/2,sCY=(sL[1]+sR[1])/2;
  const hCX=(hpL[0]+hpR[0])/2,hCY=(hpL[1]+hpR[1])/2;
  return [
    // Torso bar (shoulder–shoulder, spine, hip bar)
    kL(sL[0],sL[1],sR[0],sR[1],8,F.top),
    kL(sCX,sCY,hCX,hCY,7,F.top),
    kL(hpL[0],hpL[1],hpR[0],hpR[1],9,F.short),
    // Arms (upper + forearm)
    kL(sL[0],sL[1],eL[0],eL[1],5,F.skin),kL(sR[0],sR[1],eR[0],eR[1],5,F.skin),
    kL(eL[0],eL[1],wL[0],wL[1],4,F.skin),kL(eR[0],eR[1],wR[0],wR[1],4,F.skin),
    // Legs (thigh + shin)
    kL(hpL[0],hpL[1],kL[0],kL[1],7,F.skin),kL(hpR[0],hpR[1],kR[0],kR[1],7,F.skin),
    kL(kL[0],kL[1],aL[0],aL[1],5,F.skin),kL(kR[0],kR[1],aR[0],aR[1],5,F.skin),
    // Shoes
    `<ellipse cx="${aL[0]-2}" cy="${aL[1]+5}" rx="10" ry="5" fill="${F.shoe}" transform="rotate(-8,${aL[0]-2},${aL[1]+5})"/>`,
    `<ellipse cx="${aR[0]+2}" cy="${aR[1]+5}" rx="10" ry="5" fill="${F.shoe}" transform="rotate(8,${aR[0]+2},${aR[1]+5})"/>`,
    // Joint dots
    ...[sL,sR,eL,eR,hpL,hpR,kL,kR].map(p=>kC(p[0],p[1],4.5,F.jFill,F.jStr,1.5)),
    // Neck + head
    kL(hd[0],hd[1]+13,nk[0],nk[1],5,F.skin),
    kC(hd[0]+9,hd[1]-9,8,F.hair,'none',0),         // hair bun
    kC(hd[0],hd[1],14,F.skin,F.hair,2),             // face
    kC(hd[0]-5,hd[1]-1,2.2,'#795548','none',0),     // L eye
    kC(hd[0]+5,hd[1]-1,2.2,'#795548','none',0),     // R eye
    `<path d="M${hd[0]-4} ${hd[1]+6} Q${hd[0]} ${hd[1]+10} ${hd[0]+4} ${hd[1]+6}" stroke="#795548" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
  ].join('');
}

// ── FRONT-VIEW POSES ──────────────────────────────────

// Upright standing — arms relaxed at sides
const POS_STAND={
  hd:[65,22],nk:[65,36],
  sL:[44,47],sR:[86,47],
  eL:[34,74],eR:[96,74],
  wL:[32,100],wR:[98,100],
  hpL:[51,110],hpR:[79,110],
  kL:[49,155],kR:[81,155],
  aL:[47,196],aR:[83,196]
};

// Deep squat — hips dropped, knees wide, arms out for balance
const POS_SQUAT={
  hd:[65,54],nk:[65,68],
  sL:[44,80],sR:[86,80],
  eL:[14,88],eR:[116,88],
  wL:[4,88],wR:[126,88],
  hpL:[40,132],hpR:[90,132],
  kL:[26,172],kR:[104,172],
  aL:[34,198],aR:[96,198]
};

// Bicep curl — arms hanging (start)
const POS_CURL_D={
  hd:[65,22],nk:[65,36],
  sL:[44,47],sR:[86,47],
  eL:[34,74],eR:[96,74],
  wL:[32,100],wR:[98,100],
  hpL:[51,110],hpR:[79,110],
  kL:[49,155],kR:[81,155],
  aL:[47,196],aR:[83,196]
};

// Bicep curl — forearms curled up (top)
const POS_CURL_U={
  hd:[65,22],nk:[65,36],
  sL:[44,47],sR:[86,47],
  eL:[34,74],eR:[96,74],    // elbows stay fixed
  wL:[34,50],wR:[96,50],    // wrists curl up to shoulder level
  hpL:[51,110],hpR:[79,110],
  kL:[49,155],kR:[81,155],
  aL:[47,196],aR:[83,196]
};

// Shoulder press — weights at ear height, elbows in W (start)
const POS_PRESS_D={
  hd:[65,22],nk:[65,36],
  sL:[44,47],sR:[86,47],
  eL:[22,52],eR:[108,52],   // elbows wide and up
  wL:[22,30],wR:[108,30],   // weights at ears
  hpL:[51,110],hpR:[79,110],
  kL:[49,155],kR:[81,155],
  aL:[47,196],aR:[83,196]
};

// Shoulder press — arms fully extended overhead (top)
const POS_PRESS_U={
  hd:[65,22],nk:[65,36],
  sL:[44,47],sR:[86,47],
  eL:[30,32],eR:[100,32],
  wL:[28,6],wR:[102,6],     // hands overhead
  hpL:[51,110],hpR:[79,110],
  kL:[49,155],kR:[81,155],
  aL:[47,196],aR:[83,196]
};

// Walk / run — stride A (left leg forward, right arm forward)
const POS_WALK_A={
  hd:[65,22],nk:[65,36],
  sL:[44,47],sR:[86,47],
  eL:[28,64],eR:[100,68],
  wL:[20,82],wR:[108,84],
  hpL:[51,110],hpR:[79,110],
  kL:[38,148],kR:[84,154],
  aL:[34,192],aR:[88,198]
};

// Walk / run — stride B (legs/arms swapped)
const POS_WALK_B={
  hd:[65,22],nk:[65,36],
  sL:[44,47],sR:[86,47],
  eL:[100,68],eR:[28,64],
  wL:[108,84],wR:[20,82],
  hpL:[51,110],hpR:[79,110],
  kL:[84,154],kR:[38,148],
  aL:[88,198],aR:[34,192]
};

// Romanian Deadlift / hinge — torso parallel to floor
// Torso tilts ~45° forward; arms hang straight down toward shins
const POS_PULLDOWN_D={
  hd:[65,22],nk:[65,36],
  sL:[44,47],sR:[86,47],
  eL:[28,58],eR:[102,58],
  wL:[20,18],wR:[110,18],
  hpL:[51,110],hpR:[79,110],
  kL:[49,155],kR:[81,155],
  aL:[47,196],aR:[83,196]
};

const POS_PULLDOWN_U={
  hd:[65,22],nk:[65,36],
  sL:[44,47],sR:[86,47],
  eL:[38,72],eR:[92,72],
  wL:[42,96],wR:[88,96],
  hpL:[51,110],hpR:[79,110],
  kL:[49,155],kR:[81,155],
  aL:[47,196],aR:[83,196]
};

const POS_HINGE_D={
  hd:[46,46],nk:[56,58],
  sL:[44,70],sR:[76,68],
  eL:[46,98],eR:[76,96],    // arms hang toward floor
  wL:[46,126],wR:[76,124],  // hands near shins
  hpL:[52,108],hpR:[78,108],
  kL:[50,154],kR:[80,154],
  aL:[47,196],aR:[83,196]
};

// ── SIDE-VIEW: PUSH-UP ────────────────────────────────
// Person facing right, horizontal body, arms going to floor
function drawPushUp(extended){
  const F=FIG;
  const bodyY = extended ? 78 : 98;   // body height off ground
  const armElbX = extended ? 84 : 76; // elbow x position
  const armElbY = extended ? 78 : 104; // elbow y position for bent arms
  const handY  = 140;                  // floor level for hands
  const floorY = 185;

  // Ground line
  const g = kL(10,floorY,120,floorY,2,'rgba(255,255,255,0.15)');

  // Head (right side)
  const head = [
    kC(108,bodyY-2,12,F.skin,F.hair,2),
    kC(113,bodyY-12,6,F.hair,'none',0),
    kC(113,bodyY-8,2,'#795548','none',0),
  ].join('');

  // Spine (horizontal)
  const spine = kL(96,bodyY,42,bodyY+4,7,F.top);

  // Hips
  const hip = kL(42,bodyY+4,30,bodyY+6,9,F.short);

  // Arms (two arms visible, slightly staggered)
  let arms;
  if(extended){
    // Arms straight down
    arms=[
      kL(86,78,86,105,5,F.skin), kL(86,105,84,135,4,F.skin),  // arm 1
      kL(72,78,72,105,5,F.skin), kL(72,105,70,135,4,F.skin),  // arm 2
      kC(86,78,4,F.jFill,F.jStr,1.5),kC(86,105,4,F.jFill,F.jStr,1.5),
      kC(72,78,4,F.jFill,F.jStr,1.5),kC(72,105,4,F.jFill,F.jStr,1.5),
      // Hands flat on floor
      kL(78,135,96,134,5,F.shoe),kL(64,135,82,134,5,F.shoe),
    ].join('');
  } else {
    // Arms bent (elbows out, body lower)
    arms=[
      kL(86,98,76,112,5,F.skin), kL(76,112,80,132,4,F.skin),  // arm 1
      kL(72,100,62,114,5,F.skin), kL(62,114,66,132,4,F.skin), // arm 2
      kC(86,98,4,F.jFill,F.jStr,1.5),kC(76,112,4,F.jFill,F.jStr,1.5),
      kC(72,100,4,F.jFill,F.jStr,1.5),kC(62,114,4,F.jFill,F.jStr,1.5),
      kL(74,132,92,131,5,F.shoe),kL(60,132,78,131,5,F.shoe),
    ].join('');
  }

  // Legs (straight back, one visible)
  const legs=[
    kL(30,bodyY+6,16,bodyY+8,7,F.skin),  // thigh
    kL(16,bodyY+8,12,floorY-10,5,F.skin), // shin
    `<ellipse cx="10" cy="${floorY-6}" rx="9" ry="5" fill="${F.shoe}" transform="rotate(-5,10,${floorY-6})"/>`,
    kC(30,bodyY+6,4,F.jFill,F.jStr,1.5),kC(16,bodyY+8,4,F.jFill,F.jStr,1.5),
  ].join('');

  return [g,arms,legs,hip,spine,head].join('');
}

// ── SIDE-VIEW: GLUTE BRIDGE ───────────────────────────
// Person lying on back (head left), feet flat, hips raised or down
function drawBridge(hipsUp){
  const F=FIG;
  const floorY=185;
  const g=kL(10,floorY,120,floorY,2,'rgba(255,255,255,0.15)');

  // Head at left, lying on back
  const head=[
    kC(18,148,12,F.skin,F.hair,2),
    kC(24,140,6,F.hair,'none',0),
    kC(24,144,2,'#795548','none',0),
  ].join('');

  // Upper back / shoulders on ground
  const upperBack = kL(30,152,52,156,4,F.skin);

  // Arms flat on ground (for stability in bridge)
  const arms=[
    kL(42,158,26,162,5,F.skin),kL(26,162,22,174,4,F.skin),
    `<ellipse cx="19" cy="176" rx="8" ry="4" fill="${F.shoe}" transform="rotate(-5,19,176)"/>`,
    kL(50,156,64,160,5,F.skin),kL(64,160,68,172,4,F.skin),
    `<ellipse cx="65" cy="174" rx="8" ry="4" fill="${F.shoe}"/>`,
  ].join('');

  // Torso from shoulders to hips
  let torso,thighs;
  if(hipsUp){
    // Hips raised high — torso goes diagonally up
    const hipX=80, hipY=102;
    torso=[
      kL(52,156,hipX,hipY,7,F.top),       // back/torso line
      kL(hipX-6,hipY,hipX+6,hipY,9,F.short), // hip bar
      kC(hipX,hipY,5,F.jFill,F.jStr,1.5),
    ].join('');
    // Thighs angle from high hip down to feet on floor
    thighs=[
      kL(hipX-4,hipY,84,152,6,F.skin),  // L thigh
      kL(hipX+4,hipY,92,150,6,F.skin),  // R thigh
      kL(84,152,84,floorY-2,5,F.skin),  kL(92,150,92,floorY-2,5,F.skin), // shins straight down
      kC(84,152,4,F.jFill,F.jStr,1.5),kC(92,150,4,F.jFill,F.jStr,1.5),
      `<ellipse cx="82" cy="${floorY+3}" rx="9" ry="5" fill="${F.shoe}"/>`,
      `<ellipse cx="94" cy="${floorY+3}" rx="9" ry="5" fill="${F.shoe}"/>`,
    ].join('');
  } else {
    // Hips flat on ground — body all at floor level
    const hipX=80, hipY=162;
    torso=[
      kL(52,156,hipX,hipY,7,F.top),
      kL(hipX-6,hipY,hipX+6,hipY,9,F.short),
      kC(hipX,hipY,5,F.jFill,F.jStr,1.5),
    ].join('');
    // Knees bent, feet flat
    thighs=[
      kL(hipX-4,hipY,76,140,6,F.skin),  // thigh angles up (knees raised)
      kL(hipX+4,hipY,84,138,6,F.skin),
      kL(76,140,76,floorY-2,5,F.skin),  kL(84,138,84,floorY-2,5,F.skin), // shins down
      kC(76,140,4,F.jFill,F.jStr,1.5),kC(84,138,4,F.jFill,F.jStr,1.5),
      `<ellipse cx="74" cy="${floorY+3}" rx="9" ry="5" fill="${F.shoe}"/>`,
      `<ellipse cx="86" cy="${floorY+3}" rx="9" ry="5" fill="${F.shoe}"/>`,
    ].join('');
  }

  return [g,arms,thighs,torso,upperBack,head].join('');
}

// (old HF_ constants removed — replaced by kinematic system above)
const ANIM_TYPE_MAP={
  'Goblet Squat':'squat','Barbell Squat':'squat','Back Squat':'squat','Bodyweight Squat':'squat',
  'Jump Squat':'squat','Leg Press':'squat','Dumbbell Lunges':'squat','Pistol Squat':'squat',
  'Side Lunge Curl':'squat',
  'Knee Push-up':'pushup','Full Push-up':'pushup','Wall Push-up':'pushup','Explosive Push-up':'pushup',
  'Bench Press':'pushup','Chest Press Machine':'pushup','Mountain Climber':'pushup',
  'Bicep Curl':'curl','Bent Over Row':'curl','Seated Row':'curl','Lat Pulldown':'pulldown',
  'Plank And Row':'curl',
  'Dumbbell Shoulder Press':'press','Overhead Press':'press','Standing Overhead Press':'press',
  'Glute Bridge':'bridge','Single-leg Glute Bridge':'bridge','Hip Thrust':'bridge',
  'Bird Dog':'bridge','Supta Baddha Konasana':'bridge','Legs Up the Wall':'bridge',
  'Brisk Walk':'walk','Light Jog':'walk','HIIT Sprints':'walk','Jump Rope':'walk',
  'Cycling':'walk','Zumba Basics':'walk','Bollywood Dance':'walk','Zumba Intermediate':'walk',
  'Romanian Deadlift':'hinge','Conventional Deadlift':'hinge','Triceps Kickback':'hinge',
};

function getAnimType(name){return ANIM_TYPE_MAP[name]||'squat';}

function buildHumanFigure(exName){
  const durS = PLAYER.repDuration||3;
  const type  = getAnimType(exName);
  const css = `.hf-a{animation:hf-posA ${durS}s ease-in-out infinite alternate}.hf-b{animation:hf-posB ${durS}s ease-in-out infinite alternate;opacity:0}`;
  let svgA, svgB;
  if(type==='pushup'){
    svgA = drawPushUp(true);
    svgB = drawPushUp(false);
  } else if(type==='bridge'){
    svgA = drawBridge(false);
    svgB = drawBridge(true);
  } else {
    let pA,pB;
    switch(type){
      case 'squat': pA=POS_STAND;   pB=POS_SQUAT;   break;
      case 'curl':  pA=POS_CURL_D;  pB=POS_CURL_U;  break;
      case 'press': pA=POS_PRESS_D; pB=POS_PRESS_U; break;
      case 'walk':  pA=POS_WALK_A;  pB=POS_WALK_B;  break;
      case 'hinge': pA=POS_STAND;   pB=POS_HINGE_D; break;
      case 'pulldown': pA=POS_PULLDOWN_D; pB=POS_PULLDOWN_U; break;
      default:      pA=POS_STAND;   pB=POS_SQUAT;
    }
    svgA = kBody(pA);
    svgB = kBody(pB);
  }
  return `<svg viewBox="0 0 130 210" xmlns="http://www.w3.org/2000/svg" style="height:200px;width:auto;overflow:visible">
    <defs><style>${css}</style></defs>
    <g class="hf-a">${svgA}</g>
    <g class="hf-b">${svgB}</g>
  </svg>`;
}

// Calories per minute by type — calibrated so 15 min gym ≈ 120–150 kcal
const KCAL_PER_MIN = {gym:8,home:7,yoga:3.5,cardio:11,dance:9};

// Returns effective kcal/min factoring in exercise weight (lbs)
function getEffectiveKcalPerMin(){
  const base = PLAYER.kcalPerMin || 6;
  const ex = PLAYER.exercises ? PLAYER.exercises[PLAYER.currentIdx] : null;
  if(!ex || ex.isStretch) return base;
  const wt = PLAYER.weights[ex.name] || 0; // exercise weight in lbs
  if(!wt) return base;
  const bodyWtLbs = parseFloat((APP.profile && APP.profile.weight) || 140);
  // Each lb of exercise weight vs body weight adds a small calorie bonus
  const relativeLoad = wt / Math.max(bodyWtLbs, 50);
  return base * (1 + relativeLoad * 0.5);
}

function speak(text){
  try{
    if(!PLAYER.speech || PLAYER.voiceDisabled) return;
    if(typeof SpeechSynthesisUtterance === 'undefined') return;
    PLAYER.speech.cancel();
    const utt = new SpeechSynthesisUtterance(String(text || ''));
    utt.rate = 0.9;
    utt.pitch = 1.05;
    utt.volume = 1;
    PLAYER.speech.speak(utt);
  }catch(e){
    PLAYER.voiceDisabled = true;
    console.warn('Voice guidance disabled:', e);
  }
}

function buildExerciseLoadingCard(exName){
  return `
    <div style="width:220px;height:230px;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:18px;background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,.02));box-shadow:0 10px 30px rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.08);padding:14px;gap:10px">
      <div style="font-size:11px;color:rgba(255,255,255,.6);text-transform:uppercase;letter-spacing:.1em">Exercise Demo</div>
      <div style="display:flex;align-items:center;justify-content:center;min-height:150px">${buildHumanFigure(exName)}</div>
      <div style="font-size:11px;color:rgba(255,255,255,.72);text-align:center;line-height:1.4">Guided animation is ready.<br>A matched demo will appear only when it is correct.</div>
    </div>`;
}

function watchExerciseDemo(){
  const ex = PLAYER.exercises[PLAYER.currentIdx];
  if(!ex) return;
  // Pause workout while watching
  if(!PLAYER.isPaused){ pauseResumeWorkout(); }
  const query = encodeURIComponent(ex.name + ' exercise tutorial proper form');
  window.open('https://www.youtube.com/results?search_query=' + query, '_blank');
}

function startWorkoutPlayer(keyOrArr){
  // Accept a WORKOUT_QUEUE key (string) or raw array
  let exercises;
  if(typeof keyOrArr==='string'){
    exercises = WORKOUT_QUEUE[keyOrArr];
    if(!exercises){ showToast('Workout data not found. Please try again.','error'); return; }
  } else {
    exercises = keyOrArr;
  }
  PLAYER.exercises = exercises;
  PLAYER.currentIdx = 0;
  PLAYER.currentSet = 1;
  PLAYER.isPaused = false;
  PLAYER.isResting = false;
  PLAYER.completedExercises = [];
  PLAYER.totalCaloriesBurned = 0;
  PLAYER.startTime = Date.now();
  PLAYER.elapsedSeconds = 0;
  PLAYER.weights = {};
  PLAYER.reps = {};
  exercises.forEach(ex=>{
    PLAYER.weights[ex.name] = 0;
    const repsNum = parseInt((ex.reps||'12').toString().match(/\d+/)?.[0])||12;
    PLAYER.reps[ex.name] = repsNum;
  });
  const type = WORKOUT_CTX.activeType||'gym';
  PLAYER.workoutName = (WORKOUT_CTX.activeCategory||'Workout')+' — '+(WORKOUT_CTX.activeDifficulty||'');
  PLAYER.kcalPerMin = KCAL_PER_MIN[type]||6;

  const overlay = document.getElementById('workout-player-overlay');
  overlay.style.display = 'flex';
  document.getElementById('wp-workout-name').textContent = PLAYER.workoutName;
  clearInterval(PLAYER.timerInterval);
  startElapsedTimer();
  // Pre-fetch GIFs for all exercises in background so they're cached before the user reaches them
  exercises.forEach(ex => resolveWorkoutMedia(ex).catch(()=>null));
  showExercise(0);
}

function startElapsedTimer(){
  clearInterval(PLAYER.timerInterval);
  const tick = ()=>{
    if(PLAYER.isPaused) return;
    PLAYER.elapsedSeconds++;
    const kcal = Math.round(getEffectiveKcalPerMin() * PLAYER.elapsedSeconds / 60);
    PLAYER.totalCaloriesBurned = kcal;
    document.getElementById('wp-calories-burned').textContent = kcal;
    const mins = Math.floor(PLAYER.elapsedSeconds / 60);
    const secs = PLAYER.elapsedSeconds % 60;
    const elapsedEl = document.getElementById('wp-elapsed-display');
    if(elapsedEl) elapsedEl.textContent = `${mins}:${String(secs).padStart(2,'0')}`;
  };
  const elapsedEl = document.getElementById('wp-elapsed-display');
  if(elapsedEl) elapsedEl.textContent = '0:00';
  PLAYER.timerInterval = setInterval(tick,1000);
}

function clearWorkoutStepTimers(){
  clearInterval(PLAYER.repTimer);
  clearInterval(PLAYER.restTimer);
  clearInterval(PLAYER._frameTimer);
  clearTimeout(PLAYER._cdTimeout);
}

function goToExercise(idx){
  clearWorkoutStepTimers();
  PLAYER.isResting = false;
  const overlay = document.getElementById('wp-countdown-overlay');
  if(overlay) overlay.style.display = 'none';
  showExercise(idx);
}

function showExercise(idx){
  clearWorkoutStepTimers();
  PLAYER.currentIdx = idx;
  PLAYER.currentSet = 1;
  PLAYER.currentRep = 0;
  PLAYER._exerciseToken = (PLAYER._exerciseToken || 0) + 1;
  const exerciseToken = PLAYER._exerciseToken;
  const ex = PLAYER.exercises[idx];
  if(!ex){ showWorkoutComplete(); return; }
  PLAYER.totalSetsForExercise = ex.sets||3;

  // Rep duration: cardio/dance = 1.5s/rep, everything else = 3s/rep
  const wType = WORKOUT_CTX.activeType||'gym';
  PLAYER.repDuration = (wType==='cardio'||wType==='dance') ? 1.5 : 3;

  document.getElementById('wp-rest-screen').style.display='none';
  document.getElementById('wp-exercise-screen').style.display='block';
  document.getElementById('wp-complete-screen').style.display='none';

  document.getElementById('wp-exercise-name').textContent = ex.name;
  document.getElementById('wp-muscle-group').textContent = ex.muscleGroup||'';
  document.getElementById('wp-instructions').textContent = ex.instructions||'';

  // Show built-in guided animation immediately
  const figEl = document.getElementById('wp-figure-container');
  figEl.innerHTML = buildExerciseLoadingCard(ex.name);

  // Some exercises are forced to use built-in animation only to avoid bad matches
  if(!BUILTIN_ANIMATION_ONLY.has(ex.name)){
    const _captureIdx = idx;
    fetchExerciseGif(ex.name).then(media => {
      if(PLAYER.currentIdx !== _captureIdx || PLAYER._exerciseToken !== exerciseToken) return;
      if(!media) return; // keep built-in fallback

    if(media.type === 'localvideo'){
      const isGif = media.ext === '.gif';
      const safeN = ex.name.replace(/'/g,"\\'");
      figEl.innerHTML = isGif
        ? `<div style="position:relative;width:220px;height:230px;flex-shrink:0;overflow:hidden;border-radius:18px;background:#111;box-shadow:0 10px 30px rgba(0,0,0,.45)">
             <img src="${media.url}" alt="${ex.name}" style="width:100%;height:100%;object-fit:cover"/>
           </div>`
        : `<div style="position:relative;width:220px;height:230px;flex-shrink:0;overflow:hidden;border-radius:18px;background:#111;box-shadow:0 10px 30px rgba(0,0,0,.45)">
             <video autoplay loop muted playsinline style="width:100%;height:100%;object-fit:cover"
                    onerror="document.getElementById('wp-figure-container').innerHTML=buildHumanFigure('${safeN}')">
               <source src="${media.url}" type="video/${media.ext.slice(1)}">
             </video>
           </div>`;
    } else if(media.type === 'frames'){
      const safeExName = ex.name.replace(/'/g,"\'");
      figEl.innerHTML = `
        <div style="position:relative;width:220px;height:230px;flex-shrink:0;overflow:hidden;border-radius:18px;background:#111;box-shadow:0 10px 30px rgba(0,0,0,.45)">
          <img id="wp-ex-f0" src="${media.frame0}" alt="${ex.name}"
               style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .45s ease-in-out, transform 1.4s ease-in-out;opacity:1;transform:scale(1.02)"
               onerror="document.getElementById('wp-figure-container').innerHTML=buildExerciseLoadingCard('${safeExName}')"/>
          <img id="wp-ex-f1" src="${media.frame1}" alt="${ex.name} frame 2"
               style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .45s ease-in-out, transform 1.4s ease-in-out;opacity:0;transform:scale(1.08)"/>
        </div>`;

      clearInterval(PLAYER._frameTimer);
      let showingF1 = false;
      const halfRep = Math.max(450, (PLAYER.repDuration * 1000) / 2);
      PLAYER._frameTimer = setInterval(() => {
        if(PLAYER.isPaused) return;
        showingF1 = !showingF1;
        const f0 = document.getElementById('wp-ex-f0');
        const f1 = document.getElementById('wp-ex-f1');
        if(f0){
          f0.style.opacity = showingF1 ? '0' : '1';
          f0.style.transform = showingF1 ? 'scale(1.08)' : 'scale(1.02)';
        }
        if(f1){
          f1.style.opacity = showingF1 ? '1' : '0';
          f1.style.transform = showingF1 ? 'scale(1.02)' : 'scale(1.08)';
        }
      }, halfRep);
    } else if(media.type === 'img'){
      figEl.innerHTML = `
        <div style="position:relative;width:220px;height:230px;overflow:hidden;border-radius:18px;background:#111;box-shadow:0 10px 30px rgba(0,0,0,.45)">
          <img src="${media.url}" alt="${ex.name}"
               style="width:100%;height:100%;object-fit:cover"
               onerror="document.getElementById('wp-figure-container').innerHTML=buildExerciseLoadingCard('${ex.name.replace(/'/g,"\'")}')"/>
        </div>`;
    }
  });

  }

  // Round badge
  const roundBadge = document.getElementById('wp-round-badge');
  if(roundBadge){
    if(ex.roundNum && ex.totalRounds){
      roundBadge.style.display = 'inline-block';
      roundBadge.textContent = `Round ${ex.roundNum}/${ex.totalRounds}`;
    } else if(ex.isStretch){
      roundBadge.style.display = 'inline-block';
      roundBadge.textContent = '🧘 Warm-Up';
    } else {
      roundBadge.style.display = 'none';
    }
  }

  // Weight & controls visibility: hide for stretches
  const weightControls = document.getElementById('wp-weight-controls');
  if(weightControls) weightControls.style.display = ex.isStretch ? 'none' : '';

  if(ex.isStretch){
    // Stretch mode: show hold countdown
    const holdSec = ex.dur || 30;
    document.getElementById('wp-rep-counter').textContent = `${holdSec}s`;
    document.getElementById('wp-rep-counter').nextElementSibling.textContent = 'HOLD';
    document.getElementById('wp-rep-bar').style.width = '100%';
    document.getElementById('wp-reps-val').textContent = `${holdSec}s`;
    document.getElementById('wp-weight-val').textContent = '—';
    document.getElementById('wp-current-set').textContent = '🧘';
    speak(`Stretch: ${ex.name}. Hold for ${holdSec} seconds. ${(ex.instructions||'').split('.')[0]}.`);
    startHoldCountdown(holdSec);
  } else {
    const repsVal = PLAYER.reps[ex.name]||12;
    const wt = PLAYER.weights[ex.name]||0;
    if(document.getElementById('wp-reps-display')) document.getElementById('wp-reps-display').textContent = repsVal;
    document.getElementById('wp-reps-val').textContent = repsVal;
    document.getElementById('wp-weight-val').textContent = wt?wt+' lbs':'BW';
    document.getElementById('wp-rep-counter').textContent = `0/${repsVal}`;
    document.getElementById('wp-rep-counter').nextElementSibling.textContent = 'REPS';
    document.getElementById('wp-rep-bar').style.width = '0%';
    updateSetDisplay();
    const totalSets = ex.sets||3;
    speak(`Next up: ${ex.name}. ${totalSets > 1 ? totalSets+' sets of ' : ''}${repsVal} reps. ${(ex.instructions||'').split('.')[0]}.`);
    startCountdown321(()=>startRepCounter());
  }

  updateProgress();
}

function startHoldCountdown(totalSec){
  clearInterval(PLAYER.repTimer);
  let remaining = totalSec;
  const counterEl = document.getElementById('wp-rep-counter');
  const barEl = document.getElementById('wp-rep-bar');
  if(counterEl) counterEl.textContent = `${remaining}s`;
  if(barEl) barEl.style.width = '100%';

  PLAYER.repTimer = setInterval(()=>{
    if(PLAYER.isPaused) return;
    remaining--;
    if(counterEl) counterEl.textContent = `${remaining}s`;
    if(barEl) barEl.style.width = `${(remaining/totalSec)*100}%`;
    if(remaining <= 0){
      clearInterval(PLAYER.repTimer);
      speak('Good. Moving on.');
      setTimeout(()=>completeSet(), 500);
    }
  }, 1000);
}

function startCountdown321(callback){
  clearInterval(PLAYER.repTimer);
  clearTimeout(PLAYER._cdTimeout);
  const overlay = document.getElementById('wp-countdown-overlay');
  const numEl   = document.getElementById('wp-countdown-num');
  if(!overlay||!numEl){
    callback();
    return;
  }

  overlay.style.display = 'flex';
  let count = 3;
  numEl.textContent = count;
  speak(String(count));

  function tick(){
    if(PLAYER.isPaused){
      PLAYER._cdTimeout = setTimeout(tick, 200);
      return;
    }
    count -= 1;
    if(count > 0){
      numEl.textContent = count;
      speak(String(count));
      PLAYER._cdTimeout = setTimeout(tick, 1000);
      return;
    }

    numEl.textContent = 'Go!';
    speak('Go!');
    PLAYER._cdTimeout = setTimeout(()=>{
      overlay.style.display = 'none';
      try{
        callback();
      }catch(e){
        console.error('Rep counter failed to start:', e);
      }
    }, 700);
  }

  PLAYER._cdTimeout = setTimeout(tick, 1000);
}

function startRepCounter(){
  clearInterval(PLAYER.repTimer);
  const ex = PLAYER.exercises[PLAYER.currentIdx];
  if(!ex) return;

  const targetReps = Math.max(1, PLAYER.reps[ex.name]||12);
  PLAYER.currentRep = 0;

  const counterEl = document.getElementById('wp-rep-counter');
  const barEl = document.getElementById('wp-rep-bar');
  if(counterEl) counterEl.textContent = `0/${targetReps}`;
  if(barEl) barEl.style.width = '0%';

  PLAYER.repTimer = setInterval(()=>{
    if(PLAYER.isPaused) return;
    PLAYER.currentRep += 1;
    const pct = Math.round((PLAYER.currentRep/targetReps)*100);
    if(counterEl) counterEl.textContent = `${PLAYER.currentRep}/${targetReps}`;
    if(barEl) barEl.style.width = pct+'%';
    speak(String(PLAYER.currentRep));

    if(PLAYER.currentRep >= targetReps){
      clearInterval(PLAYER.repTimer);
      setTimeout(()=>completeSet(), 400);
    }
  }, Math.max(700, Math.round((PLAYER.repDuration||3)*1000)));
}

function markSetDoneEarly(){
  clearWorkoutStepTimers();
  const overlay = document.getElementById('wp-countdown-overlay');
  if(overlay) overlay.style.display = 'none';
  completeSet();
}

function updateSetDisplay(){
  const ex = PLAYER.exercises[PLAYER.currentIdx];
  const totalSets = ex?.sets||3;
  document.getElementById('wp-current-set').textContent = PLAYER.currentSet+'/'+totalSets;
}

function updateProgress(){
  const total = PLAYER.exercises.length;
  const pct = Math.round((PLAYER.currentIdx/total)*100);
  document.getElementById('wp-progress-bar').style.width = pct+'%';
  document.getElementById('wp-progress-text').textContent = `Exercise ${PLAYER.currentIdx+1} of ${total}`;
}

function completeSet(){
  clearInterval(PLAYER.repTimer);
  const ex = PLAYER.exercises[PLAYER.currentIdx];
  if(!ex) return;
  const totalSets = ex.sets||3;
  const repsVal   = PLAYER.reps[ex.name]||12;

  if(PLAYER.currentSet < totalSets){
    // More sets remaining — rest, then repeat same exercise
    speak(`Set ${PLAYER.currentSet} done! Rest for ${ex.restTime||'60 seconds'}.`);
    PLAYER.currentSet++;
    updateSetDisplay();
    showRestScreen(ex, false, null);
  } else {
    // All sets done — log it, then rest before next exercise (or finish)
    PLAYER.completedExercises.push({
      name:ex.name, weight:PLAYER.weights[ex.name]||0,
      reps:repsVal, setsDone:totalSets, totalSets
    });
    speak(`${ex.name} complete! Well done!`);
    const nextEx = PLAYER.exercises[PLAYER.currentIdx+1];
    if(nextEx){
      showRestScreen(ex, true, nextEx.name);
    } else {
      setTimeout(()=>showWorkoutComplete(), 800);
    }
  }
}

function showRestScreen(currentEx, goToNext, nextExName){
  PLAYER.goToNextAfterRest = goToNext;
  document.getElementById('wp-rest-screen').style.display='block';
  document.getElementById('wp-exercise-screen').style.display='none';
  document.getElementById('wp-next-exercise-name').textContent =
    nextExName || (goToNext ? 'Next Exercise' : 'Next Set');
  PLAYER.isResting = true;
  let restSecs = parseRestSeconds(currentEx?.restTime)||60;
  document.getElementById('wp-rest-timer-display').textContent = restSecs;
  clearInterval(PLAYER.restTimer);
  PLAYER.restTimer = setInterval(()=>{
    if(PLAYER.isPaused) return;
    restSecs--;
    document.getElementById('wp-rest-timer-display').textContent = restSecs;
    if(restSecs<=3 && restSecs>0) speak(String(restSecs));
    if(restSecs<=0){
      clearInterval(PLAYER.restTimer);
      PLAYER.isResting = false;
      if(PLAYER.goToNextAfterRest){
        goToExercise(PLAYER.currentIdx+1);
      } else {
        goToExercise(PLAYER.currentIdx);
      }
    }
  },1000);
}

function skipRest(){
  clearInterval(PLAYER.restTimer);
  PLAYER.isResting = false;
  if(PLAYER.goToNextAfterRest){
    goToExercise(PLAYER.currentIdx+1);
  } else {
    goToExercise(PLAYER.currentIdx);
  }
}

function skipExercise(){
  clearWorkoutStepTimers();
  const overlay = document.getElementById('wp-countdown-overlay');
  if(overlay) overlay.style.display = 'none';
  PLAYER.isResting = false;
  const ex = PLAYER.exercises[PLAYER.currentIdx];
  if(ex && PLAYER.currentSet>1){
    PLAYER.completedExercises.push({
      name:ex.name, weight:PLAYER.weights[ex.name]||0,
      reps:PLAYER.reps[ex.name]||12,
      setsDone:PLAYER.currentSet-1, totalSets:ex.sets||3
    });
  }
  goToExercise(PLAYER.currentIdx+1);
}

function pauseResumeWorkout(){
  PLAYER.isPaused = !PLAYER.isPaused;
  const btn = document.getElementById('wp-pause-btn');
  if(btn) btn.textContent = PLAYER.isPaused?'▶ Resume':'⏸ Pause';
  if(PLAYER.isPaused){ speak('Workout paused.'); } else { speak('Resuming!'); }
}

function adjustWeight(delta){
  const ex = PLAYER.exercises[PLAYER.currentIdx];
  if(!ex) return;
  let w = (PLAYER.weights[ex.name]||0)+delta;
  if(w<0) w=0;
  PLAYER.weights[ex.name] = w;
  document.getElementById('wp-weight-val').textContent = w?w+' lbs':'BW';
}

function adjustReps(delta){
  const ex = PLAYER.exercises[PLAYER.currentIdx];
  if(!ex) return;
  let r = (PLAYER.reps[ex.name]||12)+delta;
  if(r<1) r=1;
  PLAYER.reps[ex.name] = r;
  document.getElementById('wp-reps-val').textContent = r;
  const repsDisplayEl = document.getElementById('wp-reps-display');
  if(repsDisplayEl) repsDisplayEl.textContent = r;
  document.getElementById('wp-rep-counter').textContent = `${Math.min(PLAYER.currentRep||0, r)}/${r}`;
  document.getElementById('wp-rep-bar').style.width = `${Math.round((Math.min(PLAYER.currentRep||0, r)/r)*100)}%`;
}

async function endWorkoutEarly(){
  clearInterval(PLAYER.timerInterval);
  clearInterval(PLAYER.repTimer);
  clearTimeout(PLAYER._cdTimeout);
  clearInterval(PLAYER.restTimer);
  const overlay = document.getElementById('wp-countdown-overlay');
  if(overlay) overlay.style.display = 'none';
  if(PLAYER.speech) PLAYER.speech.cancel();
  await saveWorkoutLog(false);
  closePlayerOverlay();
}

async function showWorkoutComplete(){
  clearInterval(PLAYER.repTimer);
  clearTimeout(PLAYER._cdTimeout);
  clearInterval(PLAYER.restTimer);
  document.getElementById('wp-rest-screen').style.display='none';
  document.getElementById('wp-exercise-screen').style.display='none';
  document.getElementById('wp-complete-screen').style.display='block';

  const minElapsed = Math.round(PLAYER.elapsedSeconds/60);
  const finalKcal = PLAYER.totalCaloriesBurned;
  document.getElementById('wp-final-kcal').textContent = finalKcal;
  document.getElementById('wp-final-exercises').textContent = PLAYER.completedExercises.length;
  document.getElementById('wp-final-time').textContent = minElapsed;
  document.getElementById('wp-progress-bar').style.width = '100%';
  speak(`Workout complete! You burned approximately ${finalKcal} calories in ${minElapsed} minutes. Amazing job!`);
}

async function saveAndClosePlayer(){
  clearInterval(PLAYER.timerInterval);
  await saveWorkoutLog(true);
  closePlayerOverlay();
  showToast('🎉 Workout saved!','success');
  refreshWorkouts();
}

async function saveWorkoutLog(completed){
  const today = APP.today;
  // Accumulate across multiple workouts on same day
  const existing = await fsGet('workout_logs',today)||{exercises:[],caloriesBurned:0,durationMinutes:0};
  const log = {
    exercises: [...(existing.exercises||[]), ...PLAYER.completedExercises],
    completed: completed || existing.completed || false,
    completedAt: new Date().toISOString(),
    type: WORKOUT_CTX.activeType||existing.type||'mixed',
    category: WORKOUT_CTX.activeCategory||existing.category||'',
    difficulty: WORKOUT_CTX.activeDifficulty||existing.difficulty||'',
    caloriesBurned: (existing.caloriesBurned||0) + PLAYER.totalCaloriesBurned,
    durationMinutes: (existing.durationMinutes||0) + Math.round(PLAYER.elapsedSeconds/60)
  };
  await fsSet('workout_logs',today,log);
  // Update dashboard calorie tracking
  const nutrition = await fsGet('nutrition_logs',today)||{calories:0};
  nutrition.caloriesBurned = log.caloriesBurned;
  await fsSet('nutrition_logs',today,nutrition);
}

function closePlayerOverlay(){
  const overlay = document.getElementById('workout-player-overlay');
  overlay.style.display = 'none';
  clearInterval(PLAYER.timerInterval);
  clearInterval(PLAYER.repTimer);
  clearTimeout(PLAYER._cdTimeout);
  clearInterval(PLAYER.restTimer);
  clearInterval(PLAYER._frameTimer);
  const cdOverlay = document.getElementById('wp-countdown-overlay');
  if(cdOverlay) cdOverlay.style.display = 'none';
  if(PLAYER.speech) PLAYER.speech.cancel();
  PLAYER.isPaused = false;
}