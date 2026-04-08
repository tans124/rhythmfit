// ══════════════════════════════════════════════════════
// SEED DUMMY DATA — fills past 7 days with realistic logs
// ══════════════════════════════════════════════════════
async function seedDummyData(){
  const today = APP.today;

  // Clear today's data so any previously-seeded "today" entries are wiped,
  // leaving today clean for real logging
  await fsDel('food_logs',    today);
  await fsDel('workout_logs', today);
  await fsDel('sleep_logs',   today);
  await fsDel('mood_logs',    today);
  await fsDel('water_logs',   today);


  // Food data templates per day (rotating menu)
  const menuRotation = [
    { // Day 1
      breakfast:[
        {name:'Greek Yoghurt with Berries',calories:220,protein:18,carbs:24,fat:5,serving:'1 cup'},
        {name:'Black Coffee',calories:5,protein:0,carbs:1,fat:0,serving:'1 mug'}
      ],
      lunch:[
        {name:'Grilled Chicken Salad',calories:420,protein:38,carbs:22,fat:18,serving:'1 bowl'},
        {name:'Whole Grain Bread',calories:140,protein:5,carbs:26,fat:2,serving:'2 slices'}
      ],
      dinner:[
        {name:'Salmon with Roasted Veggies',calories:510,protein:42,carbs:28,fat:22,serving:'1 plate'},
        {name:'Quinoa',calories:120,protein:4,carbs:22,fat:2,serving:'½ cup'}
      ],
      snacks:[
        {name:'Almonds',calories:160,protein:6,carbs:6,fat:14,serving:'28g'},
        {name:'Apple',calories:80,protein:0,carbs:21,fat:0,serving:'1 medium'}
      ]
    },
    { // Day 2
      breakfast:[
        {name:'Overnight Oats',calories:310,protein:12,carbs:48,fat:8,serving:'1 jar'},
        {name:'Banana',calories:90,protein:1,carbs:23,fat:0,serving:'1 medium'}
      ],
      lunch:[
        {name:'Lentil Soup',calories:320,protein:18,carbs:42,fat:6,serving:'1 bowl'},
        {name:'Pita Bread',calories:165,protein:5,carbs:32,fat:2,serving:'1 pita'}
      ],
      dinner:[
        {name:'Stir-Fried Tofu & Vegetables',calories:380,protein:24,carbs:30,fat:16,serving:'1 plate'},
        {name:'Brown Rice',calories:215,protein:5,carbs:45,fat:2,serving:'1 cup'}
      ],
      snacks:[
        {name:'Hummus with Carrots',calories:130,protein:5,carbs:14,fat:7,serving:'1 serving'},
        {name:'Green Tea',calories:0,protein:0,carbs:0,fat:0,serving:'1 mug'}
      ]
    },
    { // Day 3
      breakfast:[
        {name:'Avocado Toast',calories:320,protein:8,carbs:34,fat:18,serving:'2 slices'},
        {name:'Poached Eggs x2',calories:140,protein:12,carbs:2,fat:9,serving:'2 eggs'}
      ],
      lunch:[
        {name:'Tuna Wrap',calories:440,protein:34,carbs:38,fat:14,serving:'1 wrap'},
        {name:'Mixed Green Salad',calories:60,protein:2,carbs:8,fat:3,serving:'1 side'}
      ],
      dinner:[
        {name:'Turkey Meatballs with Zucchini Noodles',calories:460,protein:36,carbs:18,fat:22,serving:'1 plate'}
      ],
      snacks:[
        {name:'Protein Bar',calories:200,protein:20,carbs:24,fat:6,serving:'1 bar'},
        {name:'Blueberries',calories:85,protein:1,carbs:21,fat:0,serving:'1 cup'}
      ]
    },
    { // Day 4
      breakfast:[
        {name:'Smoothie Bowl',calories:340,protein:14,carbs:52,fat:10,serving:'1 bowl'},
      ],
      lunch:[
        {name:'Quinoa Power Bowl',calories:480,protein:22,carbs:58,fat:16,serving:'1 bowl'}
      ],
      dinner:[
        {name:'Baked Cod with Sweet Potato',calories:420,protein:38,carbs:36,fat:10,serving:'1 plate'},
        {name:'Steamed Broccoli',calories:55,protein:4,carbs:10,fat:1,serving:'1 cup'}
      ],
      snacks:[
        {name:'Cottage Cheese',calories:110,protein:12,carbs:4,fat:5,serving:'½ cup'},
        {name:'Walnuts',calories:185,protein:4,carbs:4,fat:18,serving:'28g'}
      ]
    },
    { // Day 5
      breakfast:[
        {name:'Scrambled Eggs & Spinach',calories:260,protein:20,carbs:6,fat:16,serving:'3 eggs'},
        {name:'Whole Grain Toast',calories:140,protein:5,carbs:26,fat:2,serving:'2 slices'}
      ],
      lunch:[
        {name:'Chicken Caesar Salad',calories:410,protein:32,carbs:18,fat:22,serving:'1 bowl'}
      ],
      dinner:[
        {name:'Beef & Vegetable Stew',calories:520,protein:40,carbs:34,fat:18,serving:'1 bowl'},
        {name:'Sourdough Roll',calories:130,protein:4,carbs:26,fat:2,serving:'1 roll'}
      ],
      snacks:[
        {name:'Greek Yoghurt',calories:130,protein:12,carbs:10,fat:5,serving:'½ cup'},
        {name:'Strawberries',calories:50,protein:1,carbs:12,fat:0,serving:'1 cup'}
      ]
    },
    { // Day 6
      breakfast:[
        {name:'Chia Pudding',calories:280,protein:10,carbs:30,fat:14,serving:'1 jar'},
        {name:'Mixed Berries',calories:70,protein:1,carbs:17,fat:0,serving:'¾ cup'}
      ],
      lunch:[
        {name:'Shrimp Stir-Fry',calories:390,protein:30,carbs:32,fat:12,serving:'1 plate'},
        {name:'Jasmine Rice',calories:200,protein:4,carbs:44,fat:0,serving:'1 cup'}
      ],
      dinner:[
        {name:'Baked Chicken Breast',calories:280,protein:42,carbs:0,fat:10,serving:'180g'},
        {name:'Roasted Sweet Potato',calories:130,protein:2,carbs:30,fat:0,serving:'1 medium'},
        {name:'Green Beans',calories:40,protein:2,carbs:8,fat:0,serving:'1 cup'}
      ],
      snacks:[
        {name:'Rice Cakes with Almond Butter',calories:175,protein:5,carbs:22,fat:8,serving:'2 rice cakes'}
      ]
    },
    { // Day 7
      breakfast:[
        {name:'Protein Pancakes',calories:380,protein:28,carbs:42,fat:10,serving:'3 pancakes'},
        {name:'Maple Syrup & Blueberries',calories:80,protein:0,carbs:20,fat:0,serving:'drizzle'}
      ],
      lunch:[
        {name:'Mediterranean Bowl',calories:460,protein:20,carbs:52,fat:18,serving:'1 bowl'}
      ],
      dinner:[
        {name:'Grilled Salmon',calories:360,protein:40,carbs:0,fat:20,serving:'170g'},
        {name:'Asparagus',calories:40,protein:4,carbs:6,fat:0,serving:'8 spears'},
        {name:'Mashed Cauliflower',calories:110,protein:4,carbs:14,fat:5,serving:'1 cup'}
      ],
      snacks:[
        {name:'Dark Chocolate (85%)',calories:170,protein:3,carbs:12,fat:14,serving:'30g'},
        {name:'Orange',calories:65,protein:1,carbs:16,fat:0,serving:'1 medium'}
      ]
    }
  ];

  const workoutDays = [
    {caloriesBurned:310, durationMinutes:42, focus:'upper', level:'intermediate', completed:true,
     exercises:[{name:'Push-Ups',sets:3,reps:12},{name:'Dumbbell Row',sets:3,reps:10},{name:'Shoulder Press',sets:3,reps:10}]},
    {caloriesBurned:0,   durationMinutes:0,  focus:null,    level:null,           completed:false, exercises:[]}, // rest day
    {caloriesBurned:380, durationMinutes:48, focus:'lower', level:'intermediate', completed:true,
     exercises:[{name:'Squats',sets:3,reps:15},{name:'Lunges',sets:3,reps:12},{name:'Hip Thrusts',sets:3,reps:12}]},
    {caloriesBurned:260, durationMinutes:38, focus:'core',  level:'intermediate', completed:true,
     exercises:[{name:'Plank',sets:3,reps:45},{name:'Dead Bug',sets:3,reps:10},{name:'Russian Twist',sets:3,reps:20}]},
    {caloriesBurned:0,   durationMinutes:0,  focus:null,    level:null,           completed:false, exercises:[]}, // rest day
    {caloriesBurned:420, durationMinutes:52, focus:'full',  level:'intermediate', completed:true,
     exercises:[{name:'Burpees',sets:3,reps:10},{name:'Jump Squats',sets:3,reps:12},{name:'Mountain Climbers',sets:3,reps:20}]},
    {caloriesBurned:290, durationMinutes:40, focus:'upper', level:'intermediate', completed:true,
     exercises:[{name:'Dumbbell Curl',sets:3,reps:12},{name:'Tricep Dip',sets:3,reps:12},{name:'Lateral Raise',sets:3,reps:15}]},
  ];

  const sleepData = [
    {bedtime:'22:30',wakeTime:'06:30',hours:8.0,quality:4},
    {bedtime:'23:00',wakeTime:'06:45',hours:7.8,quality:3},
    {bedtime:'22:00',wakeTime:'06:00',hours:8.0,quality:5},
    {bedtime:'23:30',wakeTime:'07:00',hours:7.5,quality:3},
    {bedtime:'00:00',wakeTime:'07:30',hours:7.5,quality:2},
    {bedtime:'22:15',wakeTime:'06:15',hours:8.0,quality:4},
    {bedtime:'22:45',wakeTime:'06:45',hours:8.0,quality:4},
  ];

  const moodData = [
    {mood:'happy',energy:4},
    {mood:'calm',energy:3},
    {mood:'energetic',energy:5},
    {mood:'tired',energy:2},
    {mood:'anxious',energy:3},
    {mood:'happy',energy:4},
    {mood:'calm',energy:4},
  ];

  const waterData = [6, 7, 8, 5, 6, 8, 7];

  const weightData = [143, 142.8, 142.5, 142.7, 142.4, 142.2, 142.0];

  // i=6 (6 days ago) down to i=1 (yesterday) — never touch today (i=0)
  for(let i=6; i>=1; i--){
    const d = addDays(today, -i);
    const idx = 6 - i; // 0 = oldest (6 days ago), 5 = yesterday
    const menuIdx = idx % menuRotation.length;

    // Food logs
    await fsSet('food_logs', d, menuRotation[menuIdx]);

    // Workout logs
    const wo = workoutDays[idx];
    if(wo.completed){
      await fsSet('workout_logs', d, {
        completed: true,
        date: d,
        focus: wo.focus,
        level: wo.level,
        durationMinutes: wo.durationMinutes,
        caloriesBurned: wo.caloriesBurned,
        exercises: wo.exercises
      });
    }

    // Sleep logs
    const sl = sleepData[idx];
    await fsSet('sleep_logs', d, {bedtime:sl.bedtime, wakeTime:sl.wakeTime, hours:sl.hours, quality:sl.quality, date:d, loggedAt:new Date().toISOString()});

    // Mood logs
    const md = moodData[idx];
    await fsSet('mood_logs', d, {mood:md.mood, energy:md.energy, notes:'', date:d, loggedAt:new Date().toISOString()});

    // Water logs
    await fsSet('water_logs', d, {glasses:waterData[idx]});

    // Weight logs (stored in weight_logs collection keyed by date)
    await fsSet('weight_logs', d, {weight:weightData[idx], date:d, loggedAt:new Date().toISOString()});
  }

  showToast('Demo data seeded for the past 6 days (today kept clean). Refreshing…', 'success');

  // Refresh whichever page is currently visible
  setTimeout(async ()=>{
    if(typeof refreshDashboard==='function') await refreshDashboard();
    if(typeof refreshNutrition==='function') await refreshNutrition();
    if(typeof refreshProgress==='function') await refreshProgress();
    if(typeof refreshWellbeing==='function') await refreshWellbeing();
    if(typeof renderWorkoutHistory==='function') await renderWorkoutHistory();
    if(typeof drawWorkoutCaloriesChart==='function') await drawWorkoutCaloriesChart();
  }, 300);
}
