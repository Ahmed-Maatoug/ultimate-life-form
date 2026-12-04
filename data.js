const PLAYER_CONFIG = {
  name: 'Ahmed',
  startWeight: 114,
  height: 184,
  startDate: '2026-07-30',
  targetWeight: 85,
  dailyCalories: { min: 2200, max: 2400, target: 2300 },
  macros: { protein: 180, carbs: 200, fat: 65 },
  water: { min: 3.5, max: 4.5, target: 4 },  // liters
  creatine: 5,  // grams
  sleepHours: { min: 7.5, max: 9, target: 8 },
  dailySteps: { min: 8000, target: 10000 }
};

const PHASES = [
  {
    id: 'awakening',
    name: 'Phase I: Awakening',
    emoji: '🟢',
    weeks: '1-4',
    description: 'Learning the fundamentals. Building habits. Adapting to training.',
    weightRange: '114-108 kg',
    focus: 'Build consistency, learn proper form, establish nutrition habits',
    unlockLevel: 1
  },
  {
    id: 'adaptation',
    name: 'Phase II: Adaptation',
    emoji: '🔵',
    weeks: '5-12',
    description: 'Body adapting to stimulus. Strength gains accelerating.',
    weightRange: '108-98 kg',
    focus: 'Progressive overload, increase volume, refine diet',
    unlockLevel: 10
  },
  {
    id: 'evolution',
    name: 'Phase III: Evolution',
    emoji: '🟣',
    weeks: '13-24',
    description: 'Major transformation. Visible muscle, significant fat loss.',
    weightRange: '98-88 kg',
    focus: 'Advanced progressions, HIIT integration, body recomposition',
    unlockLevel: 25
  },
  {
    id: 'ascension',
    name: 'Phase IV: Ascension',
    emoji: '🔴',
    weeks: '25+',
    description: 'The ultimate form. Peak performance and aesthetics.',
    weightRange: '88-85 kg',
    focus: 'Muscle-ups, advanced skills, peak conditioning',
    unlockLevel: 50
  }
];

const LEVEL_THRESHOLDS = [];
for (let i = 1; i <= 100; i++) {
  LEVEL_THRESHOLDS.push(Math.floor(100 * (i - 1) * i / 2 + 100 * (i - 1)));
}

const RANKS = [
  { minLevel: 1, maxLevel: 5, title: 'E-Rank Hunter', color: '#8b949e' },
  { minLevel: 6, maxLevel: 10, title: 'D-Rank Hunter', color: '#00ff88' },
  { minLevel: 11, maxLevel: 20, title: 'C-Rank Hunter', color: '#00d4ff' },
  { minLevel: 21, maxLevel: 35, title: 'B-Rank Hunter', color: '#7b2ff7' },
  { minLevel: 36, maxLevel: 50, title: 'A-Rank Hunter', color: '#ff6b35' },
  { minLevel: 51, maxLevel: 75, title: 'S-Rank Hunter', color: '#ff3366' },
  { minLevel: 76, maxLevel: 99, title: 'National Level Hunter', color: '#ffd700' },
  { minLevel: 100, maxLevel: 100, title: 'Shadow Monarch', color: '#ffd700' }
];

const DAILY_QUESTS = [
  { id: 'workout', name: 'Complete Workout', desc: 'Finish today\'s training session', xp: 50, icon: '💪', stat: 'str' },
  { id: 'protein', name: 'Hit Protein Goal', desc: 'Consume 180g+ protein', xp: 30, icon: '🥩', stat: 'vit' },
  { id: 'calories', name: 'Stay in Calorie Range', desc: '2200-2400 kcal', xp: 30, icon: '🔥', stat: 'vit' },
  { id: 'water', name: 'Hydration Complete', desc: 'Drink 4L+ water', xp: 20, icon: '💧', stat: 'vit' },
  { id: 'creatine', name: 'Take Creatine', desc: '5g creatine monohydrate', xp: 10, icon: '💊', stat: 'str' },
  { id: 'steps', name: 'Walk 8000+ Steps', desc: 'Stay active throughout the day', xp: 20, icon: '🚶', stat: 'end' },
  { id: 'sleep', name: 'Quality Sleep', desc: '7.5-9 hours last night', xp: 20, icon: '😴', stat: 'end' },
  { id: 'clean', name: 'Clean Eating', desc: 'No junk food, soda, or excess sugar', xp: 15, icon: '🥗', stat: 'wil' }
];

const BONUS_QUEST = { id: 'perfect_day', name: 'Perfect Day', desc: 'Complete ALL daily quests', xp: 50, icon: '⭐' };

const WORKOUTS = [
  // MONDAY - Push + Core
  {
    day: 0, // Monday = 0
    name: 'Monday',
    title: 'PUSH DAY — Chest, Shoulders & Triceps',
    focus: 'Upper Body Push',
    emoji: '🔴',
    duration: '45-55 min',
    exercises: [
      {
        name: 'Warm-Up: Arm Circles & Shoulder Rotations',
        sets: 2,
        reps: '15 each direction',
        rest: '30s',
        muscles: 'Shoulders, Rotator Cuff',
        difficulty: 1,
        tips: 'Start with small circles, gradually increase. Warm up the joints before pushing.',
        progression: 'Add band pull-aparts once you have resistance bands.',
        isWarmup: true
      },
      {
        name: 'Incline Push-Ups',
        sets: 3,
        reps: '15-20',
        rest: '60s',
        muscles: 'Lower Chest, Shoulders, Triceps',
        difficulty: 1,
        tips: 'Hands on a bench or elevated surface. Keep core tight. Full range of motion. At 114kg this is a great starting point.',
        progression: 'Move to regular push-ups once you can do 3x20 with perfect form.'
      },
      {
        name: 'Regular Push-Ups',
        sets: 4,
        reps: '8-15',
        rest: '90s',
        muscles: 'Chest, Shoulders, Triceps, Core',
        difficulty: 2,
        tips: 'Hands slightly wider than shoulders. Lower chest to ground. Squeeze chest at top. Don\'t flare elbows past 45°.',
        progression: 'Work toward 4x20, then advance to decline push-ups or archer push-ups.'
      },
      {
        name: 'Pike Push-Ups',
        sets: 3,
        reps: '6-10',
        rest: '90s',
        muscles: 'Shoulders (Anterior Deltoid), Triceps',
        difficulty: 3,
        tips: 'Hips high, form an inverted V. Lower forehead toward ground. This builds overhead pressing strength for future handstand push-ups.',
        progression: 'Elevate feet on bench for decline pike push-ups. Long-term: wall handstand push-ups.'
      },
      {
        name: 'Chair/Parallel Bar Dips',
        sets: 3,
        reps: '6-12',
        rest: '90s',
        muscles: 'Chest (Lower), Triceps, Shoulders',
        difficulty: 3,
        tips: 'Use parallel bars at the park. Lean slightly forward for chest emphasis. Go as deep as shoulder mobility allows. Control the negative.',
        progression: 'Work toward 3x15, then add a backpack with books for weighted dips.'
      },
      {
        name: 'Diamond Push-Ups',
        sets: 3,
        reps: '6-10',
        rest: '90s',
        muscles: 'Triceps, Inner Chest',
        difficulty: 3,
        tips: 'Hands together forming a diamond. Elbows close to body. This is the king of tricep bodyweight exercises.',
        progression: 'Work to 3x15. Then try decline diamond push-ups.'
      },
      {
        name: 'Plank Hold',
        sets: 3,
        reps: '30-60s',
        rest: '45s',
        muscles: 'Core, Abs, Lower Back',
        difficulty: 2,
        tips: 'Forearms on ground, body straight as a board. Squeeze glutes and abs. Don\'t let hips sag or pike up.',
        progression: 'Add 5-10 seconds each week. Goal: 3x90s. Then try plank variations.'
      },
      {
        name: 'Mountain Climbers',
        sets: 3,
        reps: '20 each leg',
        rest: '45s',
        muscles: 'Core, Hip Flexors, Shoulders, Cardio',
        difficulty: 2,
        tips: 'Push-up position, drive knees to chest alternating. Keep hips level. Control the movement, don\'t just flail.',
        progression: 'Increase speed for more cardio. Add cross-body mountain climbers for obliques.'
      }
    ]
  },
  // TUESDAY - Legs + Core
  {
    day: 1,
    name: 'Tuesday',
    title: 'LEG DAY — Quads, Hamstrings & Glutes',
    focus: 'Lower Body Strength',
    emoji: '🟠',
    duration: '45-55 min',
    exercises: [
      {
        name: 'Warm-Up: Bodyweight Squats (Slow Tempo)',
        sets: 2,
        reps: '15',
        rest: '30s',
        muscles: 'Quads, Glutes, Hamstrings',
        difficulty: 1,
        tips: '3 second down, 1 second pause at bottom, 2 seconds up. Focus on warming up knees and hips.',
        progression: 'N/A - warmup',
        isWarmup: true
      },
      {
        name: 'Bodyweight Squats',
        sets: 4,
        reps: '15-20',
        rest: '60s',
        muscles: 'Quads, Glutes, Hamstrings, Core',
        difficulty: 2,
        tips: 'Feet shoulder-width, toes slightly out. Sit back and down. Thighs parallel or below. Drive through whole foot. At 114kg, your body IS the weight.',
        progression: 'Work to 4x25, then try jump squats or Bulgarian split squats.'
      },
      {
        name: 'Bulgarian Split Squats',
        sets: 3,
        reps: '8-12 each leg',
        rest: '90s',
        muscles: 'Quads, Glutes, Hamstrings, Balance',
        difficulty: 3,
        tips: 'Rear foot on a bench. Lower until front thigh is parallel. Keep torso upright. This is one of the best single-leg exercises that exists.',
        progression: 'Add backpack weight. Work toward 3x15 each leg.'
      },
      {
        name: 'Walking Lunges',
        sets: 3,
        reps: '12 each leg',
        rest: '90s',
        muscles: 'Quads, Glutes, Hamstrings, Balance',
        difficulty: 2,
        tips: 'Long steps. Knee tracks over toe. Don\'t let front knee cave inward. Keep chest up.',
        progression: 'Add backpack. Try reverse lunges for variation.'
      },
      {
        name: 'Glute Bridges',
        sets: 4,
        reps: '15-20',
        rest: '60s',
        muscles: 'Glutes, Hamstrings, Lower Back',
        difficulty: 1,
        tips: 'Lie on back, feet flat, drive hips up. Squeeze glutes hard at top for 2 seconds. This builds the posterior chain.',
        progression: 'Single-leg glute bridges. Then add weight (backpack on hips).'
      },
      {
        name: 'Calf Raises (on Step)',
        sets: 4,
        reps: '20-25',
        rest: '45s',
        muscles: 'Calves (Gastrocnemius, Soleus)',
        difficulty: 1,
        tips: 'Stand on edge of a step. Full range of motion - stretch at bottom, squeeze at top. 2 second hold at top.',
        progression: 'Single-leg calf raises. Add backpack.'
      },
      {
        name: 'Wall Sit',
        sets: 3,
        reps: '30-45s',
        rest: '60s',
        muscles: 'Quads (Isometric), Glutes',
        difficulty: 2,
        tips: 'Back against wall, thighs parallel. Don\'t push hands on knees. This builds isometric quad endurance.',
        progression: 'Increase to 60s, then 90s. Then try single-leg wall sits.'
      },
      {
        name: 'Lying Leg Raises',
        sets: 3,
        reps: '12-15',
        rest: '45s',
        muscles: 'Lower Abs, Hip Flexors',
        difficulty: 2,
        tips: 'Lie flat, hands under hips. Raise legs to 90°, lower slowly. Press lower back into ground. Don\'t arch.',
        progression: 'Hanging leg raises at the park once grip strength allows.'
      }
    ]
  },
  // WEDNESDAY - Pull
  {
    day: 2,
    name: 'Wednesday',
    title: 'PULL DAY — Back & Biceps',
    focus: 'Upper Body Pull',
    emoji: '🔵',
    duration: '45-55 min',
    exercises: [
      {
        name: 'Warm-Up: Dead Hangs',
        sets: 2,
        reps: '15-20s',
        rest: '30s',
        muscles: 'Grip, Shoulders, Lats (stretch)',
        difficulty: 1,
        tips: 'Hang from pull-up bar with straight arms. Engage shoulders slightly (don\'t just dead hang on joints). This builds grip strength crucial for pull-ups.',
        progression: 'Increase hang time to 30s, 45s, 60s.',
        isWarmup: true
      },
      {
        name: 'Australian/Inverted Rows',
        sets: 4,
        reps: '8-12',
        rest: '90s',
        muscles: 'Upper Back, Rear Delts, Biceps, Core',
        difficulty: 2,
        tips: 'Use a low bar at the park. Body straight, pull chest to bar. Squeeze shoulder blades together. The lower the bar, the harder it is.',
        progression: 'Lower the bar angle. Then elevate feet on a bench for harder rows.'
      },
      {
        name: 'Negative Pull-Ups',
        sets: 4,
        reps: '3-5',
        rest: '120s',
        muscles: 'Lats, Biceps, Forearms, Core',
        difficulty: 4,
        tips: 'Jump or step to the top position (chin over bar). Lower yourself as slowly as possible (5-8 seconds). This is the #1 way to build pull-up strength.',
        progression: 'When you can do 4x5 with 8-second negatives, attempt full pull-ups.'
      },
      {
        name: 'Pull-Ups (or Band-Assisted)',
        sets: 3,
        reps: 'Max (even if 1-2)',
        rest: '120s',
        muscles: 'Lats, Biceps, Forearms, Rear Delts',
        difficulty: 5,
        tips: 'At 114kg, pull-ups are extremely hard. Start with negatives and Australian rows. Every single rep you do is a massive achievement at this weight. Dead hang → negative → half pull-up → full pull-up.',
        progression: 'The day you hit 10 clean pull-ups at a lighter bodyweight will be a legendary achievement. This is a long-term goal.'
      },
      {
        name: 'Chin-Ups (or Negative Chin-Ups)',
        sets: 3,
        reps: 'Max (even if 0, do negatives)',
        rest: '120s',
        muscles: 'Biceps, Lats',
        difficulty: 5,
        tips: 'Underhand grip, shoulder-width. Chin-ups typically feel slightly easier than pull-ups. Use the same negative approach if you can\'t do full reps yet.',
        progression: 'Progress from negatives → 1 rep → 3 reps → 5 reps → 10 reps.'
      },
      {
        name: 'Backpack Bent-Over Rows',
        sets: 3,
        reps: '12-15',
        rest: '60s',
        muscles: 'Middle Back, Lats, Rear Delts, Biceps',
        difficulty: 2,
        tips: 'Fill a backpack with books. Bend at hips 45°, pull backpack to lower chest. Squeeze shoulder blades. Keep back flat.',
        progression: 'Increase backpack weight progressively. Try single-arm rows.'
      },
      {
        name: 'Backpack Bicep Curls',
        sets: 3,
        reps: '12-15',
        rest: '60s',
        muscles: 'Biceps, Forearms',
        difficulty: 1,
        tips: 'Hold loaded backpack by the top handle. Curl with control. Squeeze at top. No swinging.',
        progression: 'Increase weight. Try slower tempo (3 seconds up, 3 seconds down).'
      },
      {
        name: 'Superman Hold',
        sets: 3,
        reps: '10-12 (3s hold)',
        rest: '45s',
        muscles: 'Lower Back, Glutes, Rear Delts',
        difficulty: 1,
        tips: 'Lie face down. Lift arms and legs simultaneously. Hold 3 seconds at top. Strengthens the posterior chain.',
        progression: 'Increase hold time. Add superman swimmers.'
      }
    ]
  },
  // THURSDAY - Active Recovery + Cardio
  {
    day: 3,
    name: 'Thursday',
    title: 'ACTIVE RECOVERY — Cardio & Mobility',
    focus: 'Recovery & Fat Burn',
    emoji: '🟡',
    duration: '45-60 min',
    exercises: [
      {
        name: 'Brisk Walking',
        sets: 1,
        reps: '30-45 min',
        rest: 'N/A',
        muscles: 'Cardiovascular System, Legs',
        difficulty: 1,
        tips: 'Walk at a pace where you can talk but are slightly out of breath. This is Zone 2 cardio — the best zone for fat oxidation. Heart rate ~120-140 BPM.',
        progression: 'Increase duration. Add inclines or hills.'
      },
      {
        name: 'Hip Flexor Stretch',
        sets: 2,
        reps: '30s each side',
        rest: '15s',
        muscles: 'Hip Flexors, Quads',
        difficulty: 1,
        tips: 'Kneeling lunge position. Push hips forward gently. You should feel a deep stretch in the front of your hip. These are often tight from sitting.',
        progression: 'Add a twist for deeper stretch.'
      },
      {
        name: 'Hamstring Stretch',
        sets: 2,
        reps: '30s each side',
        rest: '15s',
        muscles: 'Hamstrings',
        difficulty: 1,
        tips: 'Stand and place heel on low surface. Lean forward from hips keeping back straight. Feel the stretch behind your thigh.',
        progression: 'Increase range progressively over weeks.'
      },
      {
        name: 'Shoulder Dislocates (with stick/towel)',
        sets: 2,
        reps: '10',
        rest: '30s',
        muscles: 'Shoulders, Chest (mobility)',
        difficulty: 1,
        tips: 'Hold a stick or towel wide. Pass it over and behind your head in a full circle. This dramatically improves shoulder mobility for pull-ups and dips.',
        progression: 'Narrow your grip as flexibility improves.'
      },
      {
        name: 'Cat-Cow Stretch',
        sets: 2,
        reps: '10',
        rest: '15s',
        muscles: 'Spine, Core',
        difficulty: 1,
        tips: 'On all fours. Arch back up (cat), then drop belly down (cow). Breathe deeply. This mobilizes the entire spine.',
        progression: 'Add thoracic rotations.'
      },
      {
        name: 'Deep Squat Hold',
        sets: 3,
        reps: '30-45s',
        rest: '30s',
        muscles: 'Hips, Ankles, Knees (mobility)',
        difficulty: 2,
        tips: 'Sit in the bottom of a squat. Heels flat, chest up. Hold onto something if needed. This is fundamental human mobility that most people have lost.',
        progression: 'Work toward 2 minutes. Then add gentle rocking side to side.'
      },
      {
        name: 'Light Core Work: Dead Bugs',
        sets: 3,
        reps: '8 each side',
        rest: '30s',
        muscles: 'Deep Core, Hip Flexors',
        difficulty: 1,
        tips: 'Lie on back, arms up, knees at 90°. Extend opposite arm and leg simultaneously. Keep lower back pressed into floor. This is the best core stability exercise.',
        progression: 'Add holds at the extended position.'
      }
    ]
  },
  // FRIDAY - Full Body Circuit
  {
    day: 4,
    name: 'Friday',
    title: 'FULL BODY CIRCUIT — Strength Endurance',
    focus: 'Full Body Power',
    emoji: '🟣',
    duration: '40-50 min',
    exercises: [
      {
        name: 'Circuit Warm-Up: Jumping Jacks',
        sets: 2,
        reps: '30',
        rest: '30s',
        muscles: 'Full Body, Cardiovascular',
        difficulty: 1,
        tips: 'Get the blood pumping. Full range of motion on arms and legs.',
        progression: 'N/A - warmup',
        isWarmup: true
      },
      {
        name: 'CIRCUIT: Push-Ups',
        sets: '4-6 rounds',
        reps: '10-15',
        rest: '15s between exercises, 90s between rounds',
        muscles: 'Chest, Shoulders, Triceps',
        difficulty: 2,
        tips: 'This is a circuit — move from one exercise to the next with minimal rest (15s). Rest 90s after completing all exercises in the round. Quality over speed.',
        progression: 'Add 1 round per week. Increase reps.'
      },
      {
        name: 'CIRCUIT: Bodyweight Squats',
        sets: '4-6 rounds',
        reps: '15-20',
        rest: '15s',
        muscles: 'Quads, Glutes, Hamstrings',
        difficulty: 2,
        tips: 'Full depth. Explosive up, controlled down.',
        progression: 'Progress to jump squats in later phases.'
      },
      {
        name: 'CIRCUIT: Australian Rows',
        sets: '4-6 rounds',
        reps: '8-12',
        rest: '15s',
        muscles: 'Back, Biceps, Rear Delts',
        difficulty: 2,
        tips: 'Use a low bar at the park. Full range of motion.',
        progression: 'Lower bar angle for more difficulty.'
      },
      {
        name: 'CIRCUIT: Walking Lunges',
        sets: '4-6 rounds',
        reps: '10 each leg',
        rest: '15s',
        muscles: 'Quads, Glutes, Balance',
        difficulty: 2,
        tips: 'Keep torso upright. Full range of motion.',
        progression: 'Add backpack weight.'
      },
      {
        name: 'CIRCUIT: Plank Hold',
        sets: '4-6 rounds',
        reps: '30-45s',
        rest: '90s (end of round)',
        muscles: 'Core, Shoulders',
        difficulty: 2,
        tips: 'This finishes each round. Hold with perfect form. If your form breaks, stop the round.',
        progression: 'Increase to 60s per round.'
      },
      {
        name: 'Finisher: Burpees',
        sets: 3,
        reps: '5-8',
        rest: '60s',
        muscles: 'Full Body, Cardiovascular',
        difficulty: 3,
        tips: 'Full burpees: squat down, kick feet back, push-up, jump feet forward, jump up. This is brutal at high bodyweight — modify by stepping instead of jumping if needed.',
        progression: 'Increase to 10 reps per set. Add a tuck jump at the top.'
      }
    ]
  },
  // SATURDAY - HIIT + Abs
  {
    day: 5,
    name: 'Saturday',
    title: 'HIIT COMBAT — High Intensity Interval Training',
    focus: 'Fat Burning & Conditioning',
    emoji: '⚫',
    duration: '25-35 min',
    exercises: [
      {
        name: 'Warm-Up: Light Jog in Place',
        sets: 1,
        reps: '2 min',
        rest: '30s',
        muscles: 'Cardiovascular',
        difficulty: 1,
        tips: 'Easy pace. Get the heart rate up gradually before HIIT.',
        progression: 'N/A - warmup',
        isWarmup: true
      },
      {
        name: 'HIIT Round 1: Mountain Climbers',
        sets: 4,
        reps: '30s work / 30s rest',
        rest: '30s',
        muscles: 'Core, Shoulders, Cardio',
        difficulty: 3,
        tips: '30 seconds ALL OUT effort, then 30 seconds complete rest. This is the work:rest ratio for all HIIT exercises. 4 rounds of each exercise.',
        progression: 'Increase to 40s work / 20s rest.'
      },
      {
        name: 'HIIT Round 2: Jump Squats (or Fast Squats)',
        sets: 4,
        reps: '30s work / 30s rest',
        rest: '30s',
        muscles: 'Quads, Glutes, Calves, Cardio',
        difficulty: 3,
        tips: 'If jump squats are too hard on knees at your weight, do fast bodyweight squats instead. Explosive movement. Power through the legs.',
        progression: 'Full jump squats with soft landing.'
      },
      {
        name: 'HIIT Round 3: High Knees',
        sets: 4,
        reps: '30s work / 30s rest',
        rest: '30s',
        muscles: 'Hip Flexors, Calves, Cardio',
        difficulty: 3,
        tips: 'Drive knees as high as possible. Pump arms. Stay on balls of feet. Maximum effort for 30 seconds.',
        progression: 'Increase speed. Try alternating between high knees and butt kicks.'
      },
      {
        name: 'HIIT Round 4: Burpee Variations',
        sets: 4,
        reps: '30s work / 30s rest',
        rest: '30s',
        muscles: 'Full Body, Cardio',
        difficulty: 4,
        tips: 'If full burpees are too intense, do squat thrusts (no push-up, no jump). Build up over time. This is the hardest HIIT exercise.',
        progression: 'Full burpees with push-up and jump.'
      },
      {
        name: 'Cooldown: Slow Walking',
        sets: 1,
        reps: '5 min',
        rest: 'N/A',
        muscles: 'Recovery',
        difficulty: 1,
        tips: 'Walk slowly. Let heart rate come down gradually. Deep breaths. Don\'t just stop and sit immediately after HIIT.',
        progression: 'Add light stretching during cooldown.'
      },
      {
        name: 'Ab Finisher: Bicycle Crunches',
        sets: 3,
        reps: '15 each side',
        rest: '45s',
        muscles: 'Abs, Obliques',
        difficulty: 2,
        tips: 'Opposite elbow to knee. Don\'t pull on neck. Focus on the rotation from your core, not your arms.',
        progression: 'Increase to 20 each side. Add weighted crunches.'
      },
      {
        name: 'Ab Finisher: Reverse Crunches',
        sets: 3,
        reps: '12-15',
        rest: '45s',
        muscles: 'Lower Abs',
        difficulty: 2,
        tips: 'Lie on back. Bring knees toward chest, lifting hips off ground. Control the movement. Don\'t use momentum.',
        progression: 'Try hanging knee raises at the park.'
      }
    ]
  },
  // SUNDAY - Rest & Recovery
  {
    day: 6,
    name: 'Sunday',
    title: 'REST DAY — Recovery & Regeneration',
    focus: 'Recovery',
    emoji: '⚪',
    duration: '30-45 min (light)',
    exercises: [
      {
        name: 'Light Walking',
        sets: 1,
        reps: '20-30 min',
        rest: 'N/A',
        muscles: 'Active Recovery, Cardiovascular',
        difficulty: 1,
        tips: 'Easy walking. This is NOT a workout. The goal is to stay lightly active and promote blood flow for recovery. Don\'t skip this.',
        progression: 'Walk in nature if possible. Listen to podcasts or music.'
      },
      {
        name: 'Full Body Stretch Routine',
        sets: 1,
        reps: '15-20 min',
        rest: 'N/A',
        muscles: 'Full Body Flexibility',
        difficulty: 1,
        tips: 'Hold each stretch 30-45 seconds. Hamstrings, quads, hip flexors, chest, shoulders, back, calves. Breathe deeply into each stretch.',
        progression: 'Add yoga flows once flexibility improves.'
      },
      {
        name: 'Foam Rolling (if available) or Self-Massage',
        sets: 1,
        reps: '10 min',
        rest: 'N/A',
        muscles: 'Myofascial Release',
        difficulty: 1,
        tips: 'Use a tennis ball or water bottle to roll out sore muscles. Focus on quads, glutes, upper back, and calves. Spend extra time on tender spots.',
        progression: 'Get a foam roller when budget allows. Game changer for recovery.'
      },
      {
        name: 'Deep Breathing / Meditation',
        sets: 1,
        reps: '5-10 min',
        rest: 'N/A',
        muscles: 'Nervous System, Mental Recovery',
        difficulty: 1,
        tips: 'Box breathing: 4 seconds inhale, 4 seconds hold, 4 seconds exhale, 4 seconds hold. This activates the parasympathetic nervous system and accelerates recovery.',
        progression: 'Increase to 15-20 minutes. Try guided meditation apps.'
      }
    ]
  }
];

const MEAL_PLANS = {
  standard: [
    {
      name: '🌅 Breakfast',
      time: '7:00 - 8:00 AM',
      items: [
        '4 whole eggs (scrambled or boiled)',
        '80g oats with water or low-fat milk',
        '1 banana',
        'Black coffee (optional)'
      ],
      macros: { protein: 32, carbs: 75, fat: 22, calories: 620 }
    },
    {
      name: '🥜 Mid-Morning Snack',
      time: '10:00 AM',
      items: [
        'Greek yogurt (200g, low-fat)',
        '1 apple or handful of berries',
        '10 almonds'
      ],
      macros: { protein: 22, carbs: 25, fat: 8, calories: 260 }
    },
    {
      name: '🍗 Lunch',
      time: '12:30 - 1:30 PM',
      items: [
        '200g chicken breast (grilled)',
        '150g white rice or couscous',
        'Large mixed salad with olive oil',
        'Vegetables (broccoli, peppers, or zucchini)'
      ],
      macros: { protein: 52, carbs: 55, fat: 12, calories: 540 }
    },
    {
      name: '🍌 Pre-Workout Snack',
      time: '4:00 PM (30-60 min before training)',
      items: [
        '1 banana',
        '1 slice whole wheat bread with honey',
        'Coffee (optional - natural pre-workout)'
      ],
      macros: { protein: 4, carbs: 50, fat: 2, calories: 230 }
    },
    {
      name: '🥩 Dinner',
      time: '7:30 - 8:30 PM',
      items: [
        '200g tuna (canned in water) or chicken thighs',
        '1 medium sweet potato or 150g rice',
        'Large vegetable salad',
        '1 tbsp olive oil dressing'
      ],
      macros: { protein: 48, carbs: 45, fat: 14, calories: 500 }
    },
    {
      name: '🌙 Before Bed',
      time: '9:30 - 10:00 PM',
      items: [
        '200g cottage cheese or Greek yogurt',
        'Handful of walnuts (15g)',
        '5g creatine monohydrate with water'
      ],
      macros: { protein: 24, carbs: 8, fat: 10, calories: 220 }
    }
  ],
  totals: { protein: 182, carbs: 258, fat: 68, calories: 2370 }
};

const ALTERNATIVE_MEALS = {
  breakfast: [
    { name: 'Protein Oat Bowl', items: ['60g oats', '1 scoop whey or 200ml milk', '1 tbsp peanut butter', 'Berries'], macros: { protein: 28, carbs: 55, fat: 16, calories: 470 } },
    { name: 'Egg & Toast Power', items: ['3 eggs + 2 whites', '2 slices whole wheat toast', 'Tomato slices', 'Coffee'], macros: { protein: 30, carbs: 40, fat: 15, calories: 415 } },
    { name: 'Tunisian Lablabi', items: ['200g chickpeas', '1 egg', 'Harissa', 'Bread', 'Olive oil drizzle'], macros: { protein: 22, carbs: 60, fat: 14, calories: 450 } }
  ],
  lunch: [
    { name: 'Tuna Rice Bowl', items: ['2 cans tuna in water', '150g rice', 'Corn', 'Cucumber', 'Lemon dressing'], macros: { protein: 50, carbs: 55, fat: 4, calories: 460 } },
    { name: 'Lentil Power Bowl', items: ['200g cooked lentils', '100g rice', 'Grilled vegetables', 'Olive oil'], macros: { protein: 24, carbs: 65, fat: 10, calories: 450 } },
    { name: 'Chicken Couscous', items: ['200g chicken breast', '150g couscous', 'Chickpeas', 'Vegetables', 'Harissa'], macros: { protein: 55, carbs: 65, fat: 10, calories: 570 } }
  ],
  dinner: [
    { name: 'Sardine Plate', items: ['2 cans sardines', 'Large salad', '1 sweet potato', 'Lemon'], macros: { protein: 40, carbs: 35, fat: 18, calories: 460 } },
    { name: 'Turkey & Vegetables', items: ['200g ground turkey', 'Mixed vegetables', '100g rice', 'Spices'], macros: { protein: 45, carbs: 40, fat: 12, calories: 450 } },
    { name: 'Egg Shakshuka', items: ['4 eggs', 'Tomato sauce', 'Peppers', 'Onion', 'Bread'], macros: { protein: 30, carbs: 35, fat: 20, calories: 440 } }
  ],
  snacks: [
    { name: 'Protein Yogurt Bowl', items: ['200g Greek yogurt', 'Honey drizzle', 'Nuts'], macros: { protein: 20, carbs: 15, fat: 8, calories: 210 } },
    { name: 'Boiled Eggs', items: ['3 boiled eggs', 'Pinch of salt & pepper'], macros: { protein: 18, carbs: 0, fat: 15, calories: 210 } },
    { name: 'Banana & Peanut Butter', items: ['1 banana', '1 tbsp peanut butter'], macros: { protein: 5, carbs: 30, fat: 8, calories: 200 } },
    { name: 'Tuna Crackers', items: ['1 can tuna', '4 whole wheat crackers'], macros: { protein: 25, carbs: 15, fat: 2, calories: 180 } }
  ]
};

const GROCERY_LIST = {
  proteins: [
    { name: 'Eggs (tray of 30)', priority: 'essential', note: 'Cheapest complete protein' },
    { name: 'Chicken breast (bulk)', priority: 'essential', note: 'Lean, versatile, high protein' },
    { name: 'Chicken thighs', priority: 'essential', note: 'Cheaper than breast, slightly higher fat' },
    { name: 'Canned tuna (bulk)', priority: 'essential', note: 'Stock up when on sale' },
    { name: 'Canned sardines', priority: 'recommended', note: 'Omega-3, calcium, cheap' },
    { name: 'Greek yogurt', priority: 'essential', note: 'High protein, great for snacks' },
    { name: 'Cottage cheese', priority: 'recommended', note: 'Casein protein, great before bed' },
    { name: 'Ground turkey', priority: 'recommended', note: 'Lean, versatile' },
    { name: 'Lentils (dried)', priority: 'essential', note: 'Incredibly cheap protein + fiber' },
    { name: 'Chickpeas (dried or canned)', priority: 'essential', note: 'Protein, fiber, versatile' }
  ],
  carbs: [
    { name: 'White rice (bulk)', priority: 'essential', note: 'Calorie-dense, cheap' },
    { name: 'Oats (bulk)', priority: 'essential', note: 'Complex carbs, fiber, cheap' },
    { name: 'Sweet potatoes', priority: 'essential', note: 'Micronutrients, complex carbs' },
    { name: 'Whole wheat bread', priority: 'recommended', note: 'Fiber, convenient' },
    { name: 'Couscous', priority: 'recommended', note: 'Quick, versatile' },
    { name: 'Bananas', priority: 'essential', note: 'Pre-workout, potassium, cheap' },
    { name: 'Pasta (whole wheat)', priority: 'optional', note: 'Quick meal option' }
  ],
  vegetables: [
    { name: 'Broccoli', priority: 'essential', note: 'Micronutrients, fiber, anti-inflammatory' },
    { name: 'Spinach', priority: 'essential', note: 'Iron, vitamins, low calorie' },
    { name: 'Tomatoes', priority: 'essential', note: 'Versatile, lycopene' },
    { name: 'Onions', priority: 'essential', note: 'Flavor base' },
    { name: 'Peppers', priority: 'recommended', note: 'Vitamin C, flavor' },
    { name: 'Cucumber', priority: 'recommended', note: 'Hydrating, salads' },
    { name: 'Zucchini', priority: 'recommended', note: 'Low calorie, versatile' },
    { name: 'Carrots', priority: 'recommended', note: 'Vitamin A, snacking' }
  ],
  fats: [
    { name: 'Olive oil', priority: 'essential', note: 'Healthy fats, cooking & dressing' },
    { name: 'Almonds/Walnuts', priority: 'recommended', note: 'Healthy fats, portable snack' },
    { name: 'Peanut butter (natural)', priority: 'recommended', note: 'Protein + fat, tasty' }
  ],
  other: [
    { name: 'Creatine monohydrate', priority: 'essential', note: '5g/day — you already have this' },
    { name: 'Salt', priority: 'essential', note: 'Electrolytes, especially with high water intake' },
    { name: 'Garlic', priority: 'recommended', note: 'Health benefits, flavor' },
    { name: 'Spices (cumin, paprika, turmeric)', priority: 'recommended', note: 'Make meals delicious without calories' },
    { name: 'Harissa', priority: 'recommended', note: 'Tunisian spice, adds flavor to everything' },
    { name: 'Coffee', priority: 'optional', note: 'Natural pre-workout. Black = 0 calories' },
    { name: 'Green tea', priority: 'optional', note: 'Antioxidants, mild caffeine' },
    { name: 'Honey', priority: 'optional', note: 'Natural sweetener, small amounts' },
    { name: 'Lemon', priority: 'recommended', note: 'Flavor, vitamin C, great on fish and salads' }
  ]
};

const ACHIEVEMENTS = [
  // Training
  { id: 'first_workout', name: 'First Steps', desc: 'Complete your first workout', icon: '👟', category: 'training', condition: 'workouts >= 1' },
  { id: 'week_warrior', name: 'Week Warrior', desc: 'Complete 7 workouts', icon: '⚔️', category: 'training', condition: 'workouts >= 7' },
  { id: 'iron_will', name: 'Iron Will', desc: 'Complete 30 workouts', icon: '🔱', category: 'training', condition: 'workouts >= 30' },
  { id: 'centurion', name: 'Centurion', desc: 'Complete 100 workouts', icon: '🏛️', category: 'training', condition: 'workouts >= 100' },
  { id: 'first_pullup', name: 'Defying Gravity', desc: 'Complete your first pull-up', icon: '🦅', category: 'training', condition: 'manual' },
  { id: 'ten_pullups', name: 'Pull-Up King', desc: 'Do 10 pull-ups in one set', icon: '👑', category: 'training', condition: 'manual' },
  
  // Consistency
  { id: 'streak_3', name: 'Getting Started', desc: '3-day quest streak', icon: '🔥', category: 'consistency', condition: 'streak >= 3' },
  { id: 'streak_7', name: 'One Week Strong', desc: '7-day quest streak', icon: '💫', category: 'consistency', condition: 'streak >= 7' },
  { id: 'streak_14', name: 'Unstoppable', desc: '14-day quest streak', icon: '⚡', category: 'consistency', condition: 'streak >= 14' },
  { id: 'streak_30', name: 'Legendary Discipline', desc: '30-day quest streak', icon: '🌟', category: 'consistency', condition: 'streak >= 30' },
  { id: 'streak_100', name: 'Shadow Monarch\'s Will', desc: '100-day quest streak', icon: '👁️', category: 'consistency', condition: 'streak >= 100' },
  { id: 'perfect_week', name: 'Perfect Week', desc: 'Complete ALL quests for 7 days straight', icon: '💎', category: 'consistency', condition: 'perfect_week' },
  
  // Weight Milestones
  { id: 'weight_110', name: 'First Gate', desc: 'Reach 110 kg', icon: '🚪', category: 'milestone', condition: 'weight <= 110' },
  { id: 'weight_105', name: 'Breaking Through', desc: 'Reach 105 kg', icon: '💥', category: 'milestone', condition: 'weight <= 105' },
  { id: 'weight_100', name: 'Century Breaker', desc: 'Break 100 kg', icon: '🏆', category: 'milestone', condition: 'weight <= 100' },
  { id: 'weight_95', name: 'Transformation', desc: 'Reach 95 kg', icon: '🦋', category: 'milestone', condition: 'weight <= 95' },
  { id: 'weight_90', name: 'New Form', desc: 'Reach 90 kg', icon: '🧬', category: 'milestone', condition: 'weight <= 90' },
  { id: 'weight_85', name: 'Ultimate Life Form', desc: 'Reach 85 kg — Goal achieved!', icon: '🌌', category: 'milestone', condition: 'weight <= 85' },
  
  // Level Milestones
  { id: 'level_5', name: 'D-Rank Promotion', desc: 'Reach Level 5', icon: '📗', category: 'rank', condition: 'level >= 5' },
  { id: 'level_10', name: 'C-Rank Promotion', desc: 'Reach Level 10', icon: '📘', category: 'rank', condition: 'level >= 10' },
  { id: 'level_20', name: 'B-Rank Promotion', desc: 'Reach Level 20', icon: '📙', category: 'rank', condition: 'level >= 20' },
  { id: 'level_35', name: 'A-Rank Promotion', desc: 'Reach Level 35', icon: '📕', category: 'rank', condition: 'level >= 35' },
  { id: 'level_50', name: 'S-Rank Promotion', desc: 'Reach Level 50', icon: '⭐', category: 'rank', condition: 'level >= 50' },
  { id: 'level_75', name: 'National Level', desc: 'Reach Level 75', icon: '🌍', category: 'rank', condition: 'level >= 75' },
  { id: 'level_100', name: 'Shadow Monarch', desc: 'Reach Level 100', icon: '👁️🗨️', category: 'rank', condition: 'level >= 100' },
  
  // Nutrition
  { id: 'protein_king', name: 'Protein King', desc: 'Hit protein goal 30 days', icon: '🥩', category: 'nutrition', condition: 'protein_days >= 30' },
  { id: 'hydration_master', name: 'Hydration Master', desc: 'Hit water goal 30 days', icon: '🌊', category: 'nutrition', condition: 'water_days >= 30' },
  { id: 'creatine_loaded', name: 'Creatine Loaded', desc: 'Take creatine 28 days straight', icon: '💊', category: 'nutrition', condition: 'creatine_days >= 28' }
];

const SYSTEM_MESSAGES = [
  // Motivational
  'You have been chosen. Rise, hunter.',
  'The weak version of you is dying. Let him go.',
  'Every rep is a step toward your ultimate form.',
  'Pain is temporary. The body you\'re building is forever.',
  'The system has detected your potential. Don\'t waste it.',
  'You are not the same person who stopped training 1.5 years ago. You are stronger.',
  'The dungeon awaits. Will you enter?',
  'Your enemies are comfort, excuses, and doubt. Defeat them daily.',
  'A shadow monarch doesn\'t skip quests.',
  'The strongest hunter is the one who shows up every day.',
  'Your body is the weapon. Sharpen it.',
  'At 114kg, every push-up is a feat of strength. Respect the grind.',
  'The gap between who you are and who you want to be is called discipline.',
  'Arise. Complete your daily quests.',
  'The system never rewards the idle.',
  'The only workout you regret is the one you didn\'t do.',
  'Hunger for greatness, not for junk food.',
  'Sleep is not laziness. Sleep is where you evolve.',
  'The pull-up bar is your final boss. You will conquer it.',
  'Today\'s pain is tomorrow\'s strength. Keep pushing.'
];

const NUTRITION_GUIDE = {
  principles: [
    { title: 'Calorie Deficit', text: 'You need to eat 2200-2400 kcal/day. Your maintenance is ~3000-3300. This creates a 700-1000 calorie deficit, which should result in approximately 0.7-1.0 kg of fat loss per week initially.' },
    { title: 'Protein is King', text: 'At 180g/day, protein preserves muscle while you lose fat. Without adequate protein, you\'ll lose muscle mass along with fat, which ruins your metabolism and physique.' },
    { title: 'Creatine Monohydrate', text: '5g daily, every single day. No loading phase needed. Creatine increases strength, improves workout performance, and helps preserve muscle during a calorie deficit. It may cause 1-2kg of water weight gain initially — this is water stored IN your muscles and is a good thing.' },
    { title: 'Meal Timing', text: 'Eat your largest carb meal 1-2 hours before training for energy. Have protein within 2 hours after training. Eat casein-rich food (cottage cheese, Greek yogurt) before bed for overnight muscle repair.' },
    { title: 'Water Intake', text: '3.5-4.5L daily. Water supports muscle function, fat metabolism, digestion, and creatine absorption. Drink throughout the day, not all at once.' },
    { title: 'Cheat Meals', text: 'One cheat MEAL (not day) per week is acceptable. This can help psychological sustainability. Don\'t turn it into a binge. Track it mentally. Stay within ~3000 calories on that day maximum.' },
    { title: 'What About the Detox Tea?', text: 'If it acts as a laxative, it reduces water weight temporarily but does NOT increase fat loss. Your liver and kidneys handle detoxification. The tea is fine for digestion comfort but should not be relied upon as a fat loss tool.' }
  ],
  proteinRanking: [
    { food: 'Chicken Breast (200g)', protein: 62, calories: 330, ratio: 'Best' },
    { food: 'Tuna in water (1 can, 160g)', protein: 40, calories: 180, ratio: 'Best' },
    { food: 'Greek Yogurt (200g)', protein: 20, calories: 130, ratio: 'Excellent' },
    { food: 'Eggs (4 whole)', protein: 24, calories: 280, ratio: 'Good' },
    { food: 'Cottage Cheese (200g)', protein: 22, calories: 160, ratio: 'Excellent' },
    { food: 'Lentils cooked (200g)', protein: 18, calories: 230, ratio: 'Good' },
    { food: 'Sardines (1 can)', protein: 23, calories: 200, ratio: 'Good' },
    { food: 'Chickpeas cooked (200g)', protein: 14, calories: 260, ratio: 'Moderate' }
  ],
  foodsToAvoid: [
    'Soda and sugary drinks (liquid calories are the #1 enemy)',
    'Fruit juice (eat whole fruit instead — fiber slows sugar absorption)',
    'Candy and chocolate (except 85%+ dark chocolate occasionally)',
    'Fast food (calorie bombs with minimal protein)',
    'Fried food (massive hidden calories from oil)',
    'Pastries and baked goods (sugar + fat = maximum calorie density)',
    'Alcohol (empty calories + impairs recovery + increases fat storage)',
    'White bread in excess (low fiber, high glycemic)',
    'Processed meats in excess (hot dogs, cheap sausages — low quality protein)'
  ]
};

const COMMON_FOODS = [
  { name: 'Chicken Breast (200g)', protein: 62, carbs: 0, fat: 7, calories: 330 },
  { name: 'Chicken Thigh (200g)', protein: 40, carbs: 0, fat: 18, calories: 330 },
  { name: 'Tuna Can (160g)', protein: 40, carbs: 0, fat: 2, calories: 180 },
  { name: 'Sardine Can (125g)', protein: 23, carbs: 0, fat: 11, calories: 200 },
  { name: 'Eggs (1 whole)', protein: 6, carbs: 0, fat: 5, calories: 70 },
  { name: 'Egg Whites (1)', protein: 4, carbs: 0, fat: 0, calories: 17 },
  { name: 'Greek Yogurt (200g)', protein: 20, carbs: 8, fat: 4, calories: 130 },
  { name: 'Cottage Cheese (200g)', protein: 22, carbs: 6, fat: 4, calories: 160 },
  { name: 'White Rice (150g cooked)', protein: 4, carbs: 42, fat: 0, calories: 195 },
  { name: 'Oats (80g dry)', protein: 10, carbs: 54, fat: 6, calories: 300 },
  { name: 'Sweet Potato (200g)', protein: 3, carbs: 40, fat: 0, calories: 180 },
  { name: 'Banana (1 medium)', protein: 1, carbs: 27, fat: 0, calories: 105 },
  { name: 'Apple (1 medium)', protein: 0, carbs: 25, fat: 0, calories: 95 },
  { name: 'Whole Wheat Bread (1 slice)', protein: 4, carbs: 12, fat: 1, calories: 70 },
  { name: 'Couscous (150g cooked)', protein: 6, carbs: 36, fat: 0, calories: 175 },
  { name: 'Lentils (200g cooked)', protein: 18, carbs: 40, fat: 1, calories: 230 },
  { name: 'Chickpeas (200g cooked)', protein: 14, carbs: 45, fat: 4, calories: 260 },
  { name: 'Olive Oil (1 tbsp)', protein: 0, carbs: 0, fat: 14, calories: 120 },
  { name: 'Peanut Butter (1 tbsp)', protein: 4, carbs: 3, fat: 8, calories: 95 },
  { name: 'Almonds (30g)', protein: 6, carbs: 6, fat: 15, calories: 170 },
  { name: 'Walnuts (15g)', protein: 2, carbs: 1, fat: 10, calories: 100 },
  { name: 'Honey (1 tbsp)', protein: 0, carbs: 17, fat: 0, calories: 64 },
  { name: 'Mixed Vegetables (200g)', protein: 4, carbs: 14, fat: 0, calories: 70 },
  { name: 'Broccoli (200g)', protein: 6, carbs: 14, fat: 0, calories: 70 },
  { name: 'Tomato (1 medium)', protein: 1, carbs: 5, fat: 0, calories: 22 },
  { name: 'Milk (250ml)', protein: 8, carbs: 12, fat: 8, calories: 150 },
  { name: 'Ground Turkey (200g)', protein: 40, carbs: 0, fat: 16, calories: 310 },
  { name: 'Harissa (1 tbsp)', protein: 0, carbs: 2, fat: 1, calories: 15 },
  { name: 'Coffee (black)', protein: 0, carbs: 0, fat: 0, calories: 2 },
  { name: 'Creatine (5g)', protein: 0, carbs: 0, fat: 0, calories: 0 }
];

// === HUNTER'S BOUNTY REWARD SYSTEM ===

const FOOD_LOOT_POOLS = {
  common: {
    rarity: 'Common',
    color: '#8b949e',
    emoji: '⚪',
    streakRequired: 3,
    title: 'Quick Bite',
    calorieCap: '+200 kcal',
    items: [
      { name: 'Chocolate Bar', emoji: '🍫' },
      { name: 'Pack of Cookies', emoji: '🍪' },
      { name: 'Soda Can', emoji: '🥤' },
      { name: 'Fresh Juice', emoji: '🧃' },
      { name: 'Candy Bag', emoji: '🍬' },
      { name: '1 Donut', emoji: '🍩' },
      { name: '1 Cupcake', emoji: '🧁' },
      { name: '1 Ice Cream Scoop', emoji: '🍦' }
    ]
  },
  uncommon: {
    rarity: 'Uncommon',
    color: '#00ff88',
    emoji: '🟢',
    streakRequired: 7,
    title: 'Street Feast',
    calorieCap: '+400 kcal',
    items: [
      { name: 'Shawarma Wrap', emoji: '🌯' },
      { name: 'Nutella Crêpe', emoji: '🥞' },
      { name: 'Waffle with Toppings', emoji: '🧇' },
      { name: 'Pastry + Mint Tea', emoji: '🥐' },
      { name: 'Slice of Cake', emoji: '🍰' },
      { name: 'Makloub Wrap', emoji: '🫓' },
      { name: 'Ice Cream Sundae', emoji: '🍨' },
      { name: 'Kebab Plate', emoji: '🥙' }
    ]
  },
  rare: {
    rarity: 'Rare',
    color: '#00d4ff',
    emoji: '🔵',
    streakRequired: 14,
    title: "Hunter's Feast",
    calorieCap: '+600 kcal',
    items: [
      { name: '2 Pizza Slices + Drink', emoji: '🍕' },
      { name: 'Burger + Fries Combo', emoji: '🍔' },
      { name: 'Full Pasta Dish', emoji: '🍝' },
      { name: 'Tacos / Street Food Platter', emoji: '🌮' },
      { name: 'Full Takeout Meal', emoji: '🍱' },
      { name: 'Couscous Feast + Extra Bread', emoji: '🥘' }
    ]
  },
  epic: {
    rarity: 'Epic',
    color: '#7b2ff7',
    emoji: '🟣',
    streakRequired: 21,
    title: "King's Banquet",
    calorieCap: '+800 kcal',
    items: [
      { name: 'Full Pizza (Any Toppings)', emoji: '🍕' },
      { name: 'Double Burger + Loaded Fries + Milkshake', emoji: '🍔' },
      { name: 'Restaurant Pasta + Dessert', emoji: '🍝' },
      { name: 'Full Traditional Feast (Couscous + Brik)', emoji: '🥘' },
      { name: 'Full Sushi / Restaurant Meal', emoji: '🍣' },
      { name: 'Cake Slice + Any 2 Rare Items', emoji: '🎂' }
    ]
  },
  legendary: {
    rarity: 'Legendary',
    color: '#ff6b35',
    emoji: '🟠',
    streakRequired: 30,
    title: "Shadow Monarch's Table",
    calorieCap: 'No Limit',
    items: [
      { name: "Monarch's Choice — Anything, One Full Meal", emoji: '👑' },
      { name: 'Double Drop — Pick ANY 2 Epic Items', emoji: '🍕🍔' },
      { name: 'Restaurant Pass — Full 3-Course Dinner', emoji: '🎊' },
      { name: 'Wildcard — Re-roll for 2 Rewards', emoji: '🎰' }
    ]
  }
};

const LEVEL_REWARDS = [
  { level: 5,   emoji: '🎵', name: 'First Blood',           desc: 'Binge an entire anime/series season guilt-free' },
  { level: 10,  emoji: '💈', name: 'New Identity',           desc: 'Treat yourself to a fresh haircut or grooming product' },
  { level: 15,  emoji: '🎮', name: 'Rest Day Royale',        desc: 'Full day of gaming or entertainment — zero guilt' },
  { level: 20,  emoji: '👕', name: 'Wardrobe Upgrade',       desc: 'Buy 1 new clothing item (you\'ll need smaller sizes soon)' },
  { level: 25,  emoji: '📸', name: 'Transformation Photo',   desc: 'Take your first official progress photo — you WILL see changes' },
  { level: 30,  emoji: '🎧', name: 'Battle Soundtrack',      desc: 'Buy new earbuds or headphones for your workouts' },
  { level: 40,  emoji: '👟', name: "Hunter's Gear",          desc: 'New training shoes or workout gloves — proper equipment earned' },
  { level: 50,  emoji: '🏖️', name: 'Day Off Protocol',       desc: 'Full rest day — sleep in, beach, park, do absolutely nothing' },
  { level: 75,  emoji: '🎒', name: 'Weighted Warrior Kit',   desc: 'Buy a weighted vest or resistance bands — body is ready' },
  { level: 100, emoji: '👑', name: "Shadow Monarch's Crown", desc: 'Join a real gym. You proved you don\'t need one — imagine what you\'ll do WITH one' }
];

const WEIGHT_REWARDS = [
  { weight: 110, emoji: '🎉', name: 'First Steps',          desc: 'Take a selfie — you\'re already changing' },
  { weight: 105, emoji: '🛍️', name: 'Treat Yourself',       desc: 'Buy 1 item you\'ve been wanting' },
  { weight: 100, emoji: '🎊', name: 'CENTURY BREAKER',      desc: 'Go out with friends to celebrate — you deserve a social night' },
  { weight: 95,  emoji: '👔', name: 'New Wardrobe',          desc: 'New outfit — your old clothes are getting loose' },
  { weight: 90,  emoji: '📱', name: 'New You',               desc: 'Update all social media profile photos' },
  { weight: 85,  emoji: '🏆', name: 'ULTIMATE LIFE FORM',    desc: 'Full spa day / beach day — whatever makes you happiest' }
];

const STREAK_LIFE_REWARDS = [
  { streak: 7,  emoji: '😴', name: 'Sleep-In Pass',    desc: 'Wake up 1 hour later on your next rest day' },
  { streak: 14, emoji: '📺', name: 'Movie Night',      desc: 'Rent or watch any movie you want guilt-free' },
  { streak: 30, emoji: '🎮', name: 'Full Gaming Day',  desc: 'You earned 30 days of discipline — game all day' },
  { streak: 60, emoji: '💆', name: 'Self-Care Day',    desc: 'Long shower, skincare, grooming, full relaxation' },
  { streak: 90, emoji: '🌟', name: 'Top 1% Human',     desc: 'You are in the top 1% of people who start fitness. Celebrate however you want.' }
];

const DAILY_ROUTINE_SCHEDULE = [
  { time: '07:00 AM', title: 'Awakening & Hydration Protocol', icon: '🌅', action: 'Drink 500ml water + take 5g Creatine Monohydrate immediately upon waking.' },
  { time: '07:30 AM', title: 'Anabolic Fuel (Breakfast)', icon: '🍳', action: '4 Eggs + Oats. High protein kicks off your metabolic engine and muscle protein synthesis.' },
  { time: '10:30 AM', title: 'NEAT Activation (Walk & Hydrate)', icon: '🚶', action: 'Walk 1,000 steps + drink 750ml water. Break long sitting sessions.' },
  { time: '01:00 PM', title: 'Midday Re-Fuel (Lunch)', icon: '🍗', action: 'Chicken breast + Rice/Couscous + Vegetables. Fuel for your upcoming workout session.' },
  { time: '05:00 PM', title: 'Combat Training (Street Workout)', icon: '💪', action: 'Park workout session. Execute today\'s Push/Pull/Legs protocol with total intensity.' },
  { time: '07:30 PM', title: 'Post-Workout Recovery (Dinner)', icon: '🥗', action: 'Lean protein + vegetables. Rebuild muscle fibers and restore glycogen reserves.' },
  { time: '09:30 PM', title: 'Wind-Down Directive', icon: '📱', action: 'Dim screens, turn off bright lights, stop heavy eating. Prepare your body for growth hormone release.' },
  { time: '10:30 PM', title: 'Sleep Protocol (HGH Release)', icon: '😴', action: 'Sleep target: 7.5 - 9 hours. 80% of muscle growth and fat-burning hormone release happens during deep sleep.' }
];

const HUNTER_DIRECTIVES = [
  {
    category: '😴 Sleep & HGH Protocol',
    icon: '🌙',
    title: 'The Sleep Secret to Fat Loss & Muscle Building',
    tips: [
      'Growth Hormone (HGH) peaks during deep sleep stage 3-4 (between 11 PM and 3 AM).',
      'Sleeping less than 7 hours raises Cortisol (stress hormone) by 37%, causing your body to store belly fat.',
      'Lack of sleep spikes Ghrelin (hunger hormone), making you crave junk food the next day.',
      'Aim for a dark, cool room (18-20°C) for maximum sleep quality.'
    ]
  },
  {
    category: '💧 Hydration & Creatine Directive',
    icon: '💊',
    title: 'Creatine & Scale Weight Truth',
    tips: [
      'Creatine pulls water INTO muscle cells (intracellular hydration). This is NOT fat gain!',
      'Your weight on the scale might jump +1-2 kg in week 1 of creatine — this makes muscles look fuller and gives you +15% strength.',
      'Drink at least 4 Liters of water daily so your kidneys and muscles stay fully saturated.',
      'Take 5g of creatine EVERY single day at the same time (morning or post-workout).'
    ]
  },
  {
    category: '🔥 Fat Loss & Metabolism Hacks',
    icon: '⚡',
    title: 'How Ahmed Beats 114kg Body Weight',
    tips: [
      'Drink 500ml of cold water 15 minutes before every meal — it fills your stomach and boosts metabolism by 24%.',
      'Hit your 180g protein goal daily — protein takes 30% of its own calories just to digest (Thermic Effect of Food).',
      'Walking 10,000 steps burns ~400 extra calories without exhausting your muscles for street workouts.',
      'Never skip your daily rest day — muscles grow when resting, NOT during the workout!'
    ]
  },
  {
    category: '🤸 Street Workout Form & Safety',
    icon: '🧱',
    title: 'Protecting Joints at High Body Weight',
    tips: [
      'At 114 kg, your joints carry heavy load. Always warm up wrist and shoulder joints before push-ups or dips.',
      'Depress and retract your shoulder blades (pull shoulders down and back) during push-ups to prevent shoulder impingement.',
      'If regular dips or pull-ups feel too heavy, use negative reps (slow 5-second descent) or feet-assisted variations.',
      'Squeeze your glutes and brace your core like getting punched during every push-up to protect lower back.'
    ]
  }
];
