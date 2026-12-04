import { DEFAULT_EXERCISES, defaultExerciseId, exerciseNameKey as nameKey, type Exercise } from './db';

/** Reference information shown when you open an exercise on the Exercises tab. */
export interface ExerciseGuide {
  /** What the exercise is, in a sentence or two. */
  summary: string;
  equipment: string;
  /** Muscles doing most of the work. */
  primary: string[];
  /** Muscles that assist or stabilise. */
  secondary: string[];
  /** How to do one rep, in order. */
  steps: string[];
  /** Common mistakes and cues. */
  tips: string[];
  /** A static hold (plank, wall sit…) rather than reps through a range: tagged and filterable as Isometric. */
  isometric?: boolean;
  /** A stretch held for time: tagged and filterable as Stretch, still listed under the muscle group it stretches. */
  stretch?: boolean;
}

/** Guides for the built-in exercises, keyed by their name in DEFAULT_EXERCISES. */
export const GUIDES: Record<string, ExerciseGuide> = {
  'Bench Press': {
    summary: 'A flat barbell press lying on a bench. The main upper-body pushing lift for chest strength and size.',
    equipment: 'Barbell, flat bench, rack',
    primary: ['Chest (pectoralis major)'],
    secondary: ['Front shoulders (anterior deltoids)', 'Triceps'],
    steps: [
      'Lie on the bench with your eyes under the bar and feet flat on the floor.',
      'Grip the bar slightly wider than shoulder width. Squeeze your shoulder blades together and down.',
      'Unrack the bar and hold it over your shoulders with straight arms.',
      'Lower it under control to your mid-chest, elbows about 45° from your body.',
      'Press back up to straight arms, keeping your back and feet set.',
    ],
    tips: [
      "Keep your bum on the bench and don't bounce the bar off your chest.",
      'Keep your wrists stacked over your elbows.',
      'Use a spotter or safety pins when going heavy.',
    ],
  },
  Squat: {
    summary: 'A barbell back squat: the main lower-body strength lift.',
    equipment: 'Barbell, squat rack',
    primary: ['Quadriceps', 'Glutes'],
    secondary: ['Adductors', 'Hamstrings', 'Lower back (erectors)', 'Core'],
    steps: [
      'Set the bar on your upper back (not your neck) and grip it just outside your shoulders.',
      'Unrack it and step back. Feet about shoulder width apart, toes turned out slightly.',
      'Brace your core with a deep breath.',
      'Sit down and back, pushing your knees out in line with your toes, until your hips are at least level with your knees.',
      'Drive up through your whole foot to standing, keeping your chest up.',
    ],
    tips: [
      "Don't let your knees cave inwards.",
      'Keep your heels down throughout.',
      'Set safety bars just below the bottom of your squat.',
    ],
  },
  Deadlift: {
    summary: 'Lifting a loaded barbell from the floor to standing. Works the whole back of the body.',
    equipment: 'Barbell, plates',
    primary: ['Glutes', 'Hamstrings', 'Lower back (erectors)'],
    secondary: ['Quadriceps', 'Upper back and traps', 'Forearms (grip)', 'Core'],
    steps: [
      'Stand with your mid-foot under the bar, feet about hip width apart.',
      'Hinge down and grip the bar just outside your legs.',
      'Bend your knees until your shins touch the bar. Lift your chest and flatten your back.',
      'Brace, then push the floor away, keeping the bar against your legs.',
      'Stand tall with your hips and knees locked out, then lower the bar the same way.',
    ],
    tips: [
      "Keep your back flat. Don't round it to reach the bar.",
      "Don't lean back at the top.",
      'Keep the bar close to your body all the way up and down.',
    ],
  },
  'Overhead Press': {
    summary: 'A standing barbell press from the shoulders to overhead.',
    equipment: 'Barbell, rack',
    primary: ['Shoulders (deltoids, mainly front)'],
    secondary: ['Triceps', 'Upper chest', 'Upper back and traps', 'Core'],
    steps: [
      'Hold the bar at your collarbones with hands just outside your shoulders, elbows slightly in front of the bar.',
      'Stand with feet hip width apart. Squeeze your glutes and brace your core.',
      'Press the bar straight up, moving your head back slightly to let it pass.',
      'Lock out overhead with the bar over your mid-foot, head through your arms.',
      'Lower under control to your collarbones.',
    ],
    tips: [
      "Don't lean back or arch your lower back to push the weight up.",
      'Keep your forearms vertical.',
    ],
  },
  'Barbell Row': {
    summary: 'A bent-over row pulling a barbell to your lower chest. Builds a thick, strong upper back.',
    equipment: 'Barbell',
    primary: ['Lats', 'Upper back (rhomboids, middle traps)'],
    secondary: ['Rear shoulders', 'Biceps', 'Lower back (holding position)'],
    steps: [
      'Hold the bar with an overhand grip, hands just wider than shoulder width.',
      'Hinge at the hips until your torso is roughly 30–45° above horizontal, knees slightly bent, back flat.',
      'Let the bar hang at arm’s length.',
      'Pull it to your lower chest or upper stomach, driving your elbows back.',
      'Lower under control without standing up.',
    ],
    tips: [
      "Don't jerk the weight up with your hips.",
      'Squeeze your shoulder blades together at the top.',
    ],
  },
  'Pull-up': {
    summary: 'Hanging from a bar with an overhand grip and pulling your chin over it.',
    equipment: 'Pull-up bar (add weight with a belt if needed)',
    primary: ['Lats'],
    secondary: ['Biceps', 'Upper back (rhomboids, traps)', 'Rear shoulders', 'Forearms (grip)', 'Core'],
    steps: [
      'Hang from the bar with palms facing away, hands a bit wider than shoulder width.',
      'Pull your shoulders down and back to start.',
      'Pull yourself up, driving your elbows down towards your ribs, until your chin clears the bar.',
      'Lower to straight arms under control.',
    ],
    tips: [
      "Avoid swinging or kicking. Each rep should be strict.",
      'Use a band or the assisted machine if you can’t do the reps yet.',
      'For this app, log any added weight (or 0 for bodyweight).',
    ],
  },
  'Lat Pulldown': {
    summary: 'A seated cable pull from overhead to your upper chest. Works the same muscles as a pull-up, with adjustable weight.',
    equipment: 'Lat pulldown machine',
    primary: ['Lats'],
    secondary: ['Biceps', 'Upper back (rhomboids, traps)', 'Rear shoulders'],
    steps: [
      'Set the thigh pad so your legs are locked in.',
      'Grip the bar a bit wider than shoulder width, palms facing away.',
      'Lean back slightly and pull the bar to your upper chest, driving your elbows down.',
      'Pause, then let it rise until your arms are straight.',
    ],
    tips: ["Don't pull behind your neck.", "Don't use your body weight to yank it down."],
  },
  'Bicep Curl': {
    summary: 'Curling a barbell or dumbbells from your thighs to your shoulders.',
    equipment: 'Barbell, EZ bar or dumbbells',
    primary: ['Biceps'],
    secondary: ['Forearms (brachialis, brachioradialis)'],
    steps: [
      'Stand tall holding the weight with palms facing forward, arms straight.',
      'Keep your elbows pinned to your sides.',
      'Curl the weight up until your forearms are vertical.',
      'Squeeze, then lower slowly to straight arms.',
    ],
    tips: ["Don't swing your body or let your elbows drift forward.", 'Control the lowering. It does as much work as the lift.'],
  },
  'Tricep Pushdown': {
    summary: 'Pushing a cable attachment down from chest height to straight arms.',
    equipment: 'Cable machine with a rope or straight bar',
    primary: ['Triceps'],
    secondary: [],
    steps: [
      'Stand facing a high pulley and grip the attachment, elbows at your sides.',
      'Keeping your upper arms still, push down until your arms are straight.',
      'Squeeze, then let your forearms rise to just above parallel.',
    ],
    tips: ["Don't let your elbows flare or move forward.", "Stand tall rather than leaning over the weight."],
  },
  'Leg Press': {
    summary: 'A machine press with your feet on a sled. Heavy leg work without a bar on your back.',
    equipment: 'Leg press machine',
    primary: ['Quadriceps', 'Glutes'],
    secondary: ['Hamstrings', 'Adductors'],
    steps: [
      'Sit with your back and hips flat against the pad.',
      'Place your feet shoulder width apart in the middle of the platform.',
      'Release the safeties and lower the sled until your knees are at about 90°.',
      'Press back up without locking your knees hard.',
    ],
    tips: [
      "Don't let your lower back lift off the pad at the bottom.",
      'Keep your knees in line with your toes.',
    ],
  },
  'Incline Bench Press': {
    summary: 'A barbell press on a bench set to about 30°. Puts more work on the upper chest and shoulders.',
    equipment: 'Barbell, incline bench, rack',
    primary: ['Upper chest (clavicular pectoralis)'],
    secondary: ['Front shoulders', 'Triceps'],
    steps: [
      'Set the bench to about 30° and lie back with your eyes under the bar.',
      'Grip slightly wider than shoulder width and set your shoulder blades back and down.',
      'Unrack and lower the bar to your upper chest, just below your collarbones.',
      'Press back up over your shoulders.',
    ],
    tips: ['A steeper bench turns it into a shoulder press. 30° is plenty.', 'Keep your feet planted and bum on the bench.'],
  },
  'Dumbbell Bench Press': {
    summary: 'A flat bench press with a dumbbell in each hand. Gives a longer range of motion and works each side on its own.',
    equipment: 'Dumbbells, flat bench',
    primary: ['Chest'],
    secondary: ['Front shoulders', 'Triceps'],
    steps: [
      'Sit with the dumbbells on your thighs, then lie back and bring them to your chest.',
      'Press them up over your chest, palms facing forward or slightly in.',
      'Lower until the dumbbells are beside your chest, elbows about 45° from your body.',
      'Press back up, bringing them together over your chest.',
    ],
    tips: ['Log the weight of one dumbbell.', 'Control the bottom. Don’t let them drop past a comfortable stretch.'],
  },
  'Chest Fly': {
    summary: 'Opening your arms wide and bringing them together in a hugging motion. Isolates the chest.',
    equipment: 'Dumbbells and bench, cable machine, or pec-deck machine',
    primary: ['Chest'],
    secondary: ['Front shoulders'],
    steps: [
      'Hold the handles or dumbbells over your chest with a slight bend in your elbows.',
      'Open your arms out to the sides in a wide arc until you feel a stretch across your chest.',
      'Bring them back together over your chest, keeping the same elbow bend.',
    ],
    tips: ["Don't turn it into a press by bending your elbows more.", 'Use a lighter weight than for presses.'],
  },
  Dips: {
    summary: 'Lowering and pressing your body between parallel bars.',
    equipment: 'Dip bars (add weight with a belt if needed)',
    primary: ['Triceps', 'Lower chest'],
    secondary: ['Front shoulders'],
    steps: [
      'Support yourself on the bars with straight arms.',
      'Lower by bending your elbows until your upper arms are about parallel to the floor.',
      'Press back up to straight arms.',
    ],
    tips: [
      'Lean forward slightly for more chest, stay upright for more triceps.',
      "Don't drop lower than your shoulders comfortably allow.",
      'Log any added weight (or 0 for bodyweight).',
    ],
  },
  'Dumbbell Shoulder Press': {
    summary: 'Pressing a dumbbell in each hand from your shoulders to overhead, seated or standing.',
    equipment: 'Dumbbells, bench with back support (optional)',
    primary: ['Shoulders (deltoids)'],
    secondary: ['Triceps', 'Upper chest', 'Traps'],
    steps: [
      'Hold the dumbbells at shoulder height, palms facing forward.',
      'Brace your core and press them overhead until your arms are straight.',
      'Lower back to shoulder height under control.',
    ],
    tips: ['Log the weight of one dumbbell.', "Don't arch your lower back. Use the back support if seated."],
  },
  'Lateral Raise': {
    summary: 'Raising dumbbells out to your sides. Isolates the side of the shoulders.',
    equipment: 'Dumbbells or cable',
    primary: ['Side shoulders (lateral deltoids)'],
    secondary: ['Traps'],
    steps: [
      'Stand holding dumbbells at your sides with a slight bend in your elbows.',
      'Raise them out to the sides until your arms are about level with your shoulders.',
      'Pause, then lower slowly.',
    ],
    tips: ['Lead with your elbows, not your hands.', "Use a light weight. Swinging takes the work off the shoulders.", 'Log the weight of one dumbbell.'],
  },
  'Face Pull': {
    summary: 'Pulling a rope attachment towards your face with elbows high. Good for the rear shoulders and shoulder health.',
    equipment: 'Cable machine with a rope',
    primary: ['Rear shoulders (posterior deltoids)', 'Upper back (rhomboids, middle traps)'],
    secondary: ['Rotator cuff'],
    steps: [
      'Set the pulley at about face height and grip the rope with palms facing down or in.',
      'Step back until your arms are straight.',
      'Pull the rope towards your face, separating the ends and driving your elbows out and back.',
      'Finish with your hands beside your ears, then return under control.',
    ],
    tips: ['Keep your elbows high, at or above shoulder level.', 'Use a light weight and squeeze at the end.'],
  },
  Shrugs: {
    summary: 'Lifting your shoulders straight up towards your ears while holding a weight.',
    equipment: 'Barbell or dumbbells',
    primary: ['Upper traps'],
    secondary: ['Forearms (grip)'],
    steps: [
      'Stand holding the weight at arm’s length.',
      'Lift your shoulders straight up as high as you can.',
      'Pause at the top, then lower slowly.',
    ],
    tips: ["Don't roll your shoulders. Straight up and down is enough.", "Keep your arms straight. Don't curl the weight."],
  },
  'Front Squat': {
    summary: 'A squat with the bar resting on the front of your shoulders. Keeps you more upright and puts more work on the quads.',
    equipment: 'Barbell, squat rack',
    primary: ['Quadriceps'],
    secondary: ['Glutes', 'Upper back', 'Core'],
    steps: [
      'Rest the bar on the front of your shoulders, close to your neck. Use a front-rack grip with fingertips under the bar, or cross your arms.',
      'Lift your elbows high so your upper arms are near parallel to the floor.',
      'Brace and squat straight down, keeping your torso upright and elbows up.',
      'Drive back up to standing.',
    ],
    tips: ['If your elbows drop, the bar will roll forward.', 'Wrist flexibility helps. Straps on the bar can stand in for the front-rack grip.'],
  },
  'Romanian Deadlift': {
    summary: 'A hip hinge with only a small knee bend, lowering the bar down your legs. Targets the hamstrings.',
    equipment: 'Barbell or dumbbells',
    primary: ['Hamstrings', 'Glutes'],
    secondary: ['Lower back (erectors)', 'Forearms (grip)'],
    steps: [
      'Stand holding the bar at your hips with a shoulder-width grip.',
      'Soften your knees slightly and keep them there.',
      'Push your hips back and lower the bar down your thighs, keeping your back flat.',
      'Stop when you feel a strong stretch in your hamstrings, usually around mid-shin.',
      'Drive your hips forward to stand back up.',
    ],
    tips: ['Keep the bar touching your legs.', "It's a hinge, not a squat. Your knees barely bend."],
  },
  Lunges: {
    summary: 'Stepping into a split stance and lowering your back knee towards the floor, one leg at a time.',
    equipment: 'Bodyweight, dumbbells or barbell',
    primary: ['Quadriceps', 'Glutes'],
    secondary: ['Hamstrings', 'Adductors', 'Calves', 'Core (balance)'],
    steps: [
      'Stand tall, holding weights if using them.',
      'Step forward with one leg.',
      'Lower until both knees are at about 90° and your back knee is just above the floor.',
      'Push through your front foot to step back, then switch legs.',
    ],
    tips: ['Keep your front knee over your foot, not caving in.', 'Take a long enough step that your front heel stays down.'],
  },
  'Hip Thrust': {
    summary: 'Driving your hips up with your upper back on a bench and a weight across your hips. The most direct glute builder.',
    equipment: 'Barbell with a pad, bench (or machine)',
    primary: ['Glutes'],
    secondary: ['Hamstrings', 'Quadriceps', 'Adductors'],
    steps: [
      'Sit on the floor with your upper back against the edge of a bench and the padded bar over your hips.',
      'Plant your feet about hip width apart, knees bent.',
      'Drive through your heels to lift your hips until your body is straight from shoulders to knees.',
      'Squeeze your glutes at the top, then lower under control.',
    ],
    tips: ['Tuck your chin and keep your ribs down so you don’t arch your lower back.', 'At the top your shins should be about vertical.'],
  },
  'Leg Extension': {
    summary: 'A seated machine movement straightening your knees against a pad. Isolates the quads.',
    equipment: 'Leg extension machine',
    primary: ['Quadriceps'],
    secondary: [],
    steps: [
      'Sit with your back against the pad and the roller on your lower shins.',
      'Line your knees up with the machine’s pivot.',
      'Straighten your legs until they’re fully extended.',
      'Squeeze, then lower under control.',
    ],
    tips: ["Don't kick the weight up with momentum.", 'Hold the handles to keep your hips down.'],
  },
  'Leg Curl': {
    summary: 'A machine movement bending your knees against a pad, lying or seated. Isolates the hamstrings.',
    equipment: 'Lying or seated leg curl machine',
    primary: ['Hamstrings'],
    secondary: ['Calves'],
    steps: [
      'Set up with the pad just above your heels and your knees lined up with the pivot.',
      'Curl your heels towards your bum as far as you can.',
      'Squeeze, then lower slowly to almost straight.',
    ],
    tips: ["Keep your hips down. Don't lift them to help the weight.", 'Control the lowering.'],
  },
  'Calf Raise': {
    summary: 'Rising up onto your toes. Works the calves.',
    equipment: 'Calf raise machine, step with dumbbells, or leg press',
    primary: ['Calves (gastrocnemius, soleus)'],
    secondary: [],
    steps: [
      'Stand with the balls of your feet on a step or platform, heels hanging off.',
      'Lower your heels until you feel a full stretch.',
      'Rise up onto your toes as high as you can.',
      'Pause at the top, then lower slowly.',
    ],
    tips: ["Don't bounce at the bottom.", 'Seated calf raises (bent knee) put more work on the soleus.'],
  },
  'Seated Cable Row': {
    summary: 'A seated cable pull to your stomach. Works the middle back with steady tension.',
    equipment: 'Cable row machine, close-grip handle',
    primary: ['Lats', 'Upper back (rhomboids, middle traps)'],
    secondary: ['Biceps', 'Rear shoulders'],
    steps: [
      'Sit with your feet on the platform and knees slightly bent.',
      'Grip the handle and sit tall with your arms straight.',
      'Pull the handle to your stomach, driving your elbows back and squeezing your shoulder blades together.',
      'Return until your arms are straight, letting your shoulders reach forward slightly.',
    ],
    tips: ["Don't rock your torso back and forth to move the weight.", 'Keep your chest up.'],
  },
  'Dumbbell Row': {
    summary: 'A one-arm row with one hand and knee braced on a bench.',
    equipment: 'Dumbbell, flat bench',
    primary: ['Lats', 'Upper back'],
    secondary: ['Biceps', 'Rear shoulders'],
    steps: [
      'Put one knee and the same-side hand on a bench, back flat and roughly parallel to the floor.',
      'Hold the dumbbell in your other hand at arm’s length.',
      'Row it up towards your hip, keeping your elbow close to your body.',
      'Lower to a full stretch and repeat, then switch sides.',
    ],
    tips: ["Don't twist your torso to lift the weight.", 'Think about pulling with your elbow, not your hand.'],
  },
  'Chin-up': {
    summary: 'A pull-up with palms facing you. Puts more work on the biceps.',
    equipment: 'Pull-up bar (add weight with a belt if needed)',
    primary: ['Lats', 'Biceps'],
    secondary: ['Upper back', 'Forearms (grip)', 'Core'],
    steps: [
      'Hang from the bar with palms facing you, hands about shoulder width apart.',
      'Pull your shoulders down and back.',
      'Pull up until your chin clears the bar.',
      'Lower to straight arms under control.',
    ],
    tips: ['Avoid swinging.', 'Log any added weight (or 0 for bodyweight).'],
  },
  'Hammer Curl': {
    summary: 'A dumbbell curl with palms facing each other. Works the outer arm and forearms.',
    equipment: 'Dumbbells',
    primary: ['Brachialis', 'Brachioradialis (forearm)'],
    secondary: ['Biceps'],
    steps: [
      'Stand holding dumbbells at your sides, palms facing in.',
      'Keep your elbows at your sides and curl the dumbbells up, palms still facing in.',
      'Squeeze at the top, then lower slowly.',
    ],
    tips: ["Don't swing.", 'Log the weight of one dumbbell.'],
  },
  'Skull Crusher': {
    summary: 'Lying on a bench and lowering a bar towards your forehead by bending only at the elbows.',
    equipment: 'EZ bar or dumbbells, flat bench',
    primary: ['Triceps'],
    secondary: [],
    steps: [
      'Lie on a bench holding the bar over your chest with a narrow grip, arms straight.',
      'Tilt your arms back slightly towards your head.',
      'Bend only at the elbows to lower the bar to just above your forehead or behind your head.',
      'Straighten your arms to lift it back up.',
    ],
    tips: ['Keep your elbows pointing up, not flaring out.', 'Start light. The elbows don’t like heavy, fast reps.'],
  },
  // Added 2026-11-29: 20 more built-ins, spread across the focus areas.

  // Legs
  'Goblet Squat': {
    summary: 'A squat holding one dumbbell or kettlebell at your chest. The front load keeps you upright, so it is a great way to learn a deep squat or add leg volume.',
    equipment: 'One dumbbell or kettlebell',
    primary: ['Quadriceps', 'Glutes'],
    secondary: ['Adductors', 'Core', 'Upper back (holding the weight)'],
    steps: [
      'Hold the weight vertically against your chest, both hands cupping the top end, elbows pointing down.',
      'Stand with feet a little wider than shoulder width, toes turned out slightly.',
      'Brace your core and sit straight down between your heels, keeping your chest up.',
      'Go as deep as you can with a flat back, letting your elbows track inside your knees.',
      'Drive through your whole foot to stand back up.',
    ],
    tips: [
      'Keep the weight touching your chest the whole time.',
      'Push your knees out in line with your toes.',
      "Don't let your heels lift. Slightly raised heels (a small plate) help if your ankles are stiff.",
    ],
  },
  'Hack Squat': {
    summary: 'A machine squat on an angled sled with your back supported. Lets you load the quads hard without balancing a bar.',
    equipment: 'Hack squat machine',
    primary: ['Quadriceps'],
    secondary: ['Glutes', 'Adductors', 'Hamstrings'],
    steps: [
      'Stand on the platform with your back and shoulders flat against the pads, feet about shoulder width apart and mid-platform.',
      'Straighten your legs and release the safety handles.',
      'Bend your knees and lower under control until your thighs are at least parallel to the platform.',
      'Push through your whole foot to straighten your legs, stopping just short of locking your knees.',
      'Re-engage the safety handles after your last rep.',
    ],
    tips: [
      'Feet lower on the platform work the quads more; higher brings in more glutes.',
      "Keep your lower back on the pad. Don't let your hips roll off at the bottom.",
      'Log the weight added to the sled.',
    ],
  },
  'Step-up': {
    summary: 'Stepping up onto a box or bench with one leg, holding dumbbells. Builds single-leg strength and balance.',
    equipment: 'Box or flat bench, dumbbells',
    primary: ['Quadriceps', 'Glutes'],
    secondary: ['Hamstrings', 'Calves', 'Core (balance)'],
    steps: [
      'Stand facing a box or bench about knee height, holding a dumbbell in each hand at your sides.',
      'Place one whole foot on the box.',
      'Drive through that heel to step up until the leg is straight, bringing the other foot up beside it.',
      'Step down with the trailing leg first, under control.',
      'Do all reps on one leg, then switch.',
    ],
    tips: [
      "Push with the top leg. Don't spring off the bottom foot.",
      'Keep your knee in line with your toes and your chest up.',
      'Log the weight of one dumbbell.',
    ],
  },
  'Sumo Deadlift': {
    summary: 'A deadlift with a very wide stance and hands inside the knees. A more upright back and shorter pull than a conventional deadlift, with more work for the hips and inner thighs.',
    equipment: 'Barbell, plates',
    primary: ['Glutes', 'Quadriceps', 'Adductors'],
    secondary: ['Hamstrings', 'Lower back (erectors)', 'Upper back and traps', 'Forearms (grip)'],
    steps: [
      'Stand with feet wide (about twice shoulder width), toes turned out, shins close to the bar.',
      'Bend down and grip the bar with straight arms between your legs, hands about shoulder width apart.',
      'Push your knees out over your toes, drop your hips and lift your chest so your back is flat.',
      'Brace, then push the floor apart with your feet and stand up, keeping the bar close.',
      'Lock out your hips and knees together, then lower the bar the same way.',
    ],
    tips: [
      "Keep your knees pushed out. Don't let them cave in as the bar leaves the floor.",
      'Pull the slack out of the bar before you lift.',
      'Find a stance width where your shins are close to vertical at the start.',
    ],
  },

  // Chest
  'Push-up': {
    summary: 'The classic bodyweight press from the floor. Trains the chest, shoulders and triceps while your core holds a plank.',
    equipment: 'Bodyweight (a weight plate on your back for extra load)',
    primary: ['Chest (pectoralis major)', 'Triceps'],
    secondary: ['Front shoulders (anterior deltoids)', 'Core', 'Serratus anterior'],
    steps: [
      'Start in a high plank with hands slightly wider than your shoulders, body straight from head to heels.',
      'Brace your core and squeeze your glutes.',
      'Bend your elbows to lower your chest to just above the floor, elbows about 45° from your body.',
      'Push the floor away to straighten your arms, keeping your body in one line.',
    ],
    tips: [
      "Don't let your hips sag or pike up.",
      'Too hard? Put your hands on a bench. Too easy? Raise your feet or add a plate.',
      'Log any added weight, or 0 for bodyweight.',
    ],
  },
  'Incline Dumbbell Press': {
    summary: 'A dumbbell press on a bench set to about 30°. Targets the upper chest, with a freer range of motion than a barbell.',
    equipment: 'Dumbbells, adjustable bench',
    primary: ['Upper chest (clavicular pectoralis)'],
    secondary: ['Front shoulders (anterior deltoids)', 'Triceps'],
    steps: [
      'Set the bench to about 30–45°. Sit with a dumbbell on each thigh.',
      'Lie back, kicking the dumbbells up to your shoulders, palms facing forward.',
      'Squeeze your shoulder blades together and plant your feet.',
      'Press the dumbbells up and slightly together until your arms are straight above your upper chest.',
      'Lower them slowly to the sides of your upper chest and repeat.',
    ],
    tips: [
      'A lower incline (around 30°) keeps it a chest exercise; steeper turns it into a shoulder press.',
      "Don't clank the dumbbells together at the top.",
      'Log the weight of one dumbbell.',
    ],
  },
  'Cable Crossover': {
    summary: 'Bringing two cable handles together in front of your body in a hugging arc. Keeps tension on the chest through the whole movement.',
    equipment: 'Cable crossover station (two high pulleys)',
    primary: ['Chest (pectoralis major)'],
    secondary: ['Front shoulders (anterior deltoids)'],
    steps: [
      'Set both pulleys high and hold a handle in each hand. Step forward into a staggered stance.',
      'Lean forward slightly with a soft bend in your elbows, arms out wide.',
      'Bring your hands down and together in a wide arc until they meet in front of your hips or chest.',
      'Squeeze your chest for a moment.',
      'Let your arms open back out slowly until you feel a stretch across your chest.',
    ],
    tips: [
      'Keep the same elbow bend throughout. Bending more turns it into a press.',
      'High pulleys hit the lower chest; low pulleys pulling upwards hit the upper chest.',
      'Log the weight on one stack.',
    ],
  },

  // Shoulders
  'Arnold Press': {
    summary: 'A seated dumbbell press that starts with palms facing you and rotates to palms forward as you press. Works all three heads of the shoulder.',
    equipment: 'Dumbbells, bench with back support',
    primary: ['Shoulders (deltoids, mainly front)'],
    secondary: ['Triceps', 'Upper chest', 'Upper traps'],
    steps: [
      'Sit upright holding dumbbells in front of your shoulders, palms facing you, elbows tucked in front.',
      'Press the dumbbells up while rotating your palms to face forward.',
      'Finish with arms straight overhead and palms facing forward.',
      'Reverse the rotation as you lower back to the start.',
    ],
    tips: [
      'Keep the movement smooth, rotating and pressing at the same time.',
      "Don't arch your lower back. Keep it against the bench.",
      'Log the weight of one dumbbell.',
    ],
  },
  'Upright Row': {
    summary: 'Pulling a barbell straight up the front of your body to chest height, elbows leading. Builds the side shoulders and upper traps.',
    equipment: 'Barbell, EZ bar, dumbbells or cable',
    primary: ['Side shoulders (lateral deltoids)', 'Upper traps'],
    secondary: ['Front shoulders', 'Biceps', 'Forearms (grip)'],
    steps: [
      'Stand holding the bar against your thighs with an overhand grip, hands about shoulder width apart.',
      'Lift the bar straight up close to your body, leading with your elbows.',
      'Stop when your elbows are about level with your shoulders and the bar is at mid-chest.',
      'Lower slowly to the start.',
    ],
    tips: [
      'A grip at shoulder width or wider is kinder to the shoulders than a narrow grip.',
      "Don't pull higher than shoulder level if it pinches your shoulders.",
      "Keep your body still. Don't use your hips to swing the bar.",
    ],
  },
  'Reverse Fly': {
    summary: 'Bent over, raising dumbbells out to your sides. Isolates the rear shoulders and upper back, which balances all the pressing.',
    equipment: 'Dumbbells (or a rear-delt machine or cables)',
    primary: ['Rear shoulders (posterior deltoids)'],
    secondary: ['Upper back (rhomboids, middle traps)', 'Rotator cuff'],
    steps: [
      'Hold light dumbbells and hinge forward until your chest is nearly parallel to the floor (or lie chest down on an incline bench).',
      'Let the dumbbells hang under your shoulders, palms facing each other, elbows slightly bent.',
      'Raise your arms out to the sides in a wide arc until they are level with your body.',
      'Pause and squeeze, then lower slowly.',
    ],
    tips: [
      'Use a light weight. Heavy weights make you swing and use your back.',
      'Think about moving your arms out wide, not squeezing your shoulder blades.',
      'Log the weight of one dumbbell.',
    ],
  },

  // Biceps
  'Preacher Curl': {
    summary: 'A curl with your upper arms resting on an angled pad. The pad stops you swinging, so the biceps do all the work, especially at the bottom.',
    equipment: 'Preacher bench, EZ bar or barbell (or dumbbells)',
    primary: ['Biceps (more short head)'],
    secondary: ['Brachialis', 'Forearms (brachioradialis)'],
    steps: [
      'Sit at the preacher bench with the backs of your upper arms flat on the pad, armpits snug against the top.',
      'Hold the bar with an underhand grip, about shoulder width apart, arms nearly straight.',
      'Curl the bar up towards your shoulders, keeping your upper arms on the pad.',
      'Squeeze at the top, then lower slowly until your arms are almost straight.',
    ],
    tips: [
      "Don't drop into the bottom. Control the last part where the stretch is biggest.",
      "Don't lift your elbows or shoulders off the pad.",
      'Start lighter than a standing curl.',
    ],
  },
  'Concentration Curl': {
    summary: 'A seated one-arm dumbbell curl with your elbow braced against your inner thigh. Strict isolation for the biceps peak.',
    equipment: 'Dumbbell, bench',
    primary: ['Biceps'],
    secondary: ['Brachialis', 'Forearms (brachioradialis)'],
    steps: [
      'Sit on the end of a bench, feet wide, holding a dumbbell in one hand.',
      'Lean forward and rest the back of that upper arm against your inner thigh, arm hanging straight.',
      'Curl the dumbbell up towards your shoulder, turning your little finger slightly up.',
      'Squeeze at the top, then lower slowly to a straight arm.',
      'Do all reps on one arm, then switch.',
    ],
    tips: ["Keep your upper arm still against your thigh. Don't use your shoulder to lift.", 'Lower slowly, taking 2–3 seconds.'],
  },
  'Incline Dumbbell Curl': {
    summary: 'Curling dumbbells while lying back on an incline bench. Your arms hang behind your body, stretching the long head of the biceps.',
    equipment: 'Dumbbells, adjustable bench',
    primary: ['Biceps (more long head)'],
    secondary: ['Brachialis', 'Forearms (brachioradialis)'],
    steps: [
      'Set the bench to about 45–60° and lie back with a dumbbell in each hand.',
      'Let your arms hang straight down, palms facing forward.',
      'Curl both dumbbells up, keeping your upper arms pointing at the floor.',
      'Squeeze at the top, then lower slowly back to a full stretch.',
    ],
    tips: [
      "Keep your head and shoulders back on the bench. Don't let your elbows drift forward.",
      'Use less weight than a standing curl.',
      'Log the weight of one dumbbell.',
    ],
  },

  // Triceps
  'Close-Grip Bench Press': {
    summary: 'A bench press with hands about shoulder width apart. Shifts more of the work onto the triceps while still letting you lift heavy.',
    equipment: 'Barbell, flat bench, rack',
    primary: ['Triceps', 'Chest (pectoralis major)'],
    secondary: ['Front shoulders (anterior deltoids)'],
    steps: [
      'Lie on the bench with your eyes under the bar and feet flat.',
      'Grip the bar with hands about shoulder width apart (not touching).',
      'Unrack it and hold it over your shoulders with straight arms.',
      'Lower it to your lower chest, keeping your elbows tucked close to your sides.',
      'Press back up to straight arms.',
    ],
    tips: [
      'Very narrow grips strain the wrists. Shoulder width is enough.',
      'Keep your wrists straight and stacked over your elbows.',
      'Use a spotter or safety pins when going heavy.',
    ],
  },
  'Overhead Tricep Extension': {
    summary: 'Lowering a dumbbell behind your head and straightening your arms overhead. Puts the long head of the triceps under a big stretch.',
    equipment: 'One dumbbell (or EZ bar or cable rope)',
    primary: ['Triceps (more long head)'],
    secondary: ['Core'],
    steps: [
      'Stand or sit upright holding one dumbbell with both hands, cupping the top end.',
      'Press it straight up overhead with your arms straight.',
      'Keeping your upper arms still and close to your head, bend your elbows to lower the dumbbell behind your head.',
      'Go down until you feel a stretch, then straighten your arms to lift it back up.',
    ],
    tips: [
      'Keep your elbows pointing forward, not flaring out.',
      'Brace your core so your lower back does not arch.',
      'Start light. The stretched position is hard on the elbows.',
    ],
  },
  'Tricep Kickback': {
    summary: 'Bent over with your upper arm tucked to your side, straightening your arm backwards. A light isolation move for the triceps.',
    equipment: 'Dumbbell, bench (or a cable)',
    primary: ['Triceps'],
    secondary: ['Rear shoulders'],
    steps: [
      'Put one knee and hand on a bench, back flat, holding a dumbbell in the other hand.',
      'Lift that upper arm so it is parallel to the floor and tight against your side, elbow bent at 90°.',
      'Straighten your arm backwards until it is fully extended.',
      'Squeeze for a moment, then bend the elbow back to 90°.',
      'Do all reps on one arm, then switch.',
    ],
    tips: [
      'Only your forearm should move. Keep your upper arm still.',
      "Use a light weight. Swinging it back means it's too heavy.",
    ],
  },

  // Back
  'T-Bar Row': {
    summary: 'Rowing one end of a barbell (anchored in a corner or landmine) with a close handle. A heavy, stable row for the middle back and lats.',
    equipment: 'Barbell in a landmine or corner, V-handle (or T-bar row machine)',
    primary: ['Lats', 'Upper back (rhomboids, middle traps)'],
    secondary: ['Rear shoulders', 'Biceps', 'Lower back (holding position)', 'Forearms (grip)'],
    steps: [
      'Stand astride the bar facing the loaded end. Hook a V-handle under the bar just behind the plates.',
      'Hinge at the hips with a flat back until your torso is about 45° to the floor, knees slightly bent.',
      'Pull the plates up towards your chest, driving your elbows back.',
      'Squeeze your shoulder blades together at the top.',
      'Lower under control to straight arms.',
    ],
    tips: [
      "Keep your back flat and your chest up. Don't round to reach the handle.",
      "Don't stand up as you pull. Keep the same torso angle.",
      'Log the weight of the plates you added.',
    ],
  },
  'Straight-Arm Pulldown': {
    summary: 'Pushing a cable bar down to your thighs with straight arms. Isolates the lats without the biceps taking over.',
    equipment: 'Cable machine with a straight bar or rope',
    primary: ['Lats'],
    secondary: ['Triceps (long head)', 'Rear shoulders', 'Core'],
    steps: [
      'Set the pulley high and hold the bar with an overhand grip, about shoulder width apart.',
      'Step back and hinge slightly forward, arms straight out in front at about head height.',
      'Keeping your arms straight, sweep the bar down in an arc to your thighs.',
      'Squeeze your lats at the bottom, then let the bar rise slowly back up.',
    ],
    tips: [
      'Keep a slight bend in the elbows, but keep it fixed.',
      "Don't lean further forward to move more weight.",
      'Think about pulling with your armpits, not your hands.',
    ],
  },
  'Back Extension': {
    summary: 'Hinging forward and back up on a hyperextension bench. Strengthens the lower back, glutes and hamstrings.',
    equipment: 'Back extension (hyperextension) bench, optional plate or dumbbell',
    primary: ['Lower back (erectors)', 'Glutes'],
    secondary: ['Hamstrings'],
    steps: [
      'Set the pad just below your hip bones so you can bend freely at the hips. Hook your heels under the foot pads.',
      'Cross your arms over your chest (or hold a plate) with your body in a straight line.',
      'Bend at the hips to lower your upper body towards the floor, keeping your back flat.',
      'Lift back up until your body is straight again, squeezing your glutes.',
    ],
    tips: [
      "Stop at a straight line. Don't arch backwards at the top.",
      'Move slowly. Avoid swinging up with momentum.',
      'Log any added weight, or 0 for bodyweight.',
    ],
  },
  'Inverted Row': {
    summary: 'Hanging under a bar set at waist height and pulling your chest up to it. A bodyweight row that is easy to scale.',
    equipment: 'Bar in a squat rack or Smith machine (or rings / TRX)',
    primary: ['Upper back (rhomboids, middle traps)', 'Lats'],
    secondary: ['Rear shoulders', 'Biceps', 'Core'],
    steps: [
      'Set a bar at about waist height. Lie under it and grip it a little wider than shoulder width.',
      'Hang with straight arms, heels on the floor and your body in a straight line.',
      'Pull your chest up to the bar, driving your elbows back and squeezing your shoulder blades.',
      'Lower under control to straight arms.',
    ],
    tips: [
      'Keep your hips up. Your body should move as one plank.',
      'Bend your knees to make it easier; raise your feet to make it harder.',
      'Log any added weight, or 0 for bodyweight.',
    ],
  },
  // Added 2026-11-29: kettlebell exercises.
  'Kettlebell Swing': {
    summary: 'Swinging a kettlebell from between your legs to chest height with a powerful hip snap. The signature kettlebell move for the glutes, hamstrings and conditioning.',
    equipment: 'One kettlebell (one or two hands)',
    primary: ['Glutes', 'Hamstrings'],
    secondary: ['Lower back (erectors)', 'Core', 'Forearms (grip)', 'Front shoulders'],
    steps: [
      'Stand with feet a little wider than your hips, the kettlebell on the floor about a foot in front of you.',
      'Hinge at the hips with a flat back and grab the handle. Tip the bell back towards you.',
      'Hike it back between your legs, high up near your groin, forearms against your inner thighs.',
      'Snap your hips forward and squeeze your glutes to stand tall, letting the bell float up to about chest height.',
      'Let it fall back between your legs, hinging at the hips at the last moment, and go straight into the next rep.',
    ],
    tips: [
      "It's a hip hinge, not a squat. Your knees bend only a little.",
      "Your arms just hold on. Don't lift the bell with your shoulders.",
      'Stand fully upright at the top, without leaning back.',
    ],
  },
  'Kettlebell Clean': {
    summary: 'Swinging a kettlebell from between your legs into the rack position at your shoulder in one move. Builds hip power and sets up presses and squats.',
    equipment: 'One kettlebell',
    primary: ['Glutes', 'Hamstrings'],
    secondary: ['Upper traps', 'Forearms (grip)', 'Biceps', 'Core'],
    steps: [
      'Stand over the kettlebell, hinge and grab the handle with one hand.',
      'Hike it back between your legs.',
      'Drive your hips forward and pull your elbow back close to your body, keeping the bell close.',
      'As it rises, rotate your hand around the handle so the bell lands softly on the back of your forearm, at your shoulder.',
      'Finish standing tall with your wrist straight, elbow tucked against your ribs. Drop it back between your legs for the next rep.',
    ],
    tips: [
      "Keep the bell close. If it bangs your forearm, it's swinging too wide.",
      "Punch your hand through at the top rather than letting the bell flip over.",
      'Log the weight of the kettlebell.',
    ],
  },
  'Kettlebell Press': {
    summary: 'Pressing two kettlebells from the rack position at your shoulders to overhead. The offset weight of the bells makes your shoulders and core work hard to stabilise.',
    equipment: 'Two kettlebells (or one, one arm at a time)',
    primary: ['Shoulders (deltoids, mainly front)'],
    secondary: ['Triceps', 'Upper chest', 'Upper traps', 'Core'],
    steps: [
      'Clean the kettlebells to the rack position: bells on the backs of your forearms, wrists straight, elbows in.',
      'Stand tall, squeeze your glutes and brace your core.',
      'Press the bells straight up, turning your palms forward as they pass your head.',
      'Lock your arms out overhead, biceps beside your ears.',
      'Lower them under control back to the rack.',
    ],
    tips: ["Don't lean back to finish the press.", 'Keep your wrists straight, not bent back.', 'Log the weight of one kettlebell.'],
  },
  'Kettlebell Row': {
    summary: 'A one-arm row with a kettlebell in a split stance. Works the lats and middle back one side at a time.',
    equipment: 'One kettlebell',
    primary: ['Lats', 'Upper back (rhomboids, middle traps)'],
    secondary: ['Rear shoulders', 'Biceps', 'Forearms (grip)', 'Core'],
    steps: [
      'Stand in a staggered stance and hinge forward with a flat back, one hand resting on your front thigh.',
      'Hold the kettlebell in the other hand, arm hanging straight below your shoulder.',
      'Pull it up towards your hip, driving your elbow back close to your body.',
      'Squeeze your shoulder blade at the top, then lower it slowly to a full stretch.',
      'Do all reps on one side, then switch.',
    ],
    tips: ["Don't twist your torso to lift the weight.", 'Pull towards your hip, not your chest.', 'Log the weight of the kettlebell.'],
  },
  'Kettlebell Floor Press': {
    summary: 'A one-arm press lying on the floor. The floor stops your elbow at the bottom, so it is easy on the shoulders and hard on the triceps.',
    equipment: 'One kettlebell, floor',
    primary: ['Chest (pectoralis major)', 'Triceps'],
    secondary: ['Front shoulders (anterior deltoids)', 'Core'],
    steps: [
      'Lie on your back, knees bent, and roll to one side to grab the kettlebell with both hands. Roll back with it at your chest.',
      'Hold it in one hand, the bell resting on the back of your forearm, upper arm on the floor at about 45° from your body.',
      'Press it straight up until your arm is locked out over your shoulder.',
      'Lower it slowly until your upper arm touches the floor, pause, and press again.',
      'Do all reps on one side, then switch.',
    ],
    tips: [
      'Keep your wrist straight and stacked over your elbow.',
      "Pause at the bottom. Don't bounce your elbow off the floor.",
      'Roll to the side to put the bell down safely.',
    ],
  },
  'Turkish Get-Up': {
    summary: 'Getting up from lying to standing (and back down) while holding a kettlebell locked out overhead. A slow, full-body move for shoulder stability, core strength and control.',
    equipment: 'One kettlebell',
    primary: ['Shoulders (deltoids)', 'Core and obliques'],
    secondary: ['Glutes', 'Quadriceps', 'Triceps', 'Rotator cuff'],
    steps: [
      'Lie on your back holding the kettlebell straight up in your right hand. Bend your right knee, foot flat; left arm and leg out at 45°.',
      'Keeping your eyes on the bell, roll onto your left elbow, then push up onto your left hand.',
      'Lift your hips into a bridge, then sweep your left leg back under you to kneel on your left knee.',
      'Bring your torso upright into a half-kneeling lunge, then stand up.',
      'Reverse every step to return to the floor. Then switch sides.',
    ],
    tips: [
      'Keep the arm with the bell locked and vertical the whole time.',
      'Move slowly. Learn it with a shoe or a light bell balanced on your fist first.',
      'Log the weight of the kettlebell and count each get-up as one rep.',
    ],
  },
  'Kettlebell Front Squat': {
    summary: 'A squat holding two kettlebells in the rack position at your shoulders. The front load keeps you upright and works your core hard.',
    equipment: 'Two kettlebells',
    primary: ['Quadriceps', 'Glutes'],
    secondary: ['Adductors', 'Core', 'Upper back (holding the weight)'],
    steps: [
      'Clean two kettlebells to the rack position: bells on the backs of your forearms, elbows tucked in.',
      'Stand with feet about shoulder width apart, toes turned out slightly.',
      'Brace and sit down between your heels, keeping your chest up and elbows in.',
      'Go as deep as you can with a flat back.',
      'Drive through your whole foot to stand back up.',
    ],
    tips: ["Don't let the bells pull your chest forward.", 'Push your knees out in line with your toes.', 'Log the weight of one kettlebell.'],
  },
  'Kettlebell Thruster': {
    summary: 'A front squat that flows straight into an overhead press, using the drive from your legs. A tough full-body move for strength and conditioning.',
    equipment: 'Two kettlebells (or one)',
    primary: ['Quadriceps', 'Glutes', 'Shoulders (deltoids, mainly front)'],
    secondary: ['Triceps', 'Upper traps', 'Core'],
    steps: [
      'Hold two kettlebells in the rack position at your shoulders, feet about shoulder width apart.',
      'Squat down, keeping your chest up and elbows in.',
      'Drive up hard out of the squat.',
      'Use that momentum to press the bells straight overhead as you stand, finishing with locked arms.',
      'Lower the bells back to the rack and go straight into the next squat.',
    ],
    tips: [
      'Make it one smooth movement: the press starts as your legs finish.',
      "Don't arch your back at the top. Keep your ribs down.",
      'Log the weight of one kettlebell.',
    ],
  },
  'Kettlebell Sumo High Pull': {
    summary: 'From a wide sumo stance, pulling a kettlebell from the floor up to your chin with your elbows high. Combines a deadlift with an upright row.',
    equipment: 'One kettlebell',
    primary: ['Upper traps', 'Glutes'],
    secondary: ['Side shoulders', 'Hamstrings', 'Quadriceps', 'Upper back'],
    steps: [
      'Stand with feet wide and toes turned out, the kettlebell on the floor between your feet.',
      'Squat down with a flat back and grab the handle with both hands, arms straight.',
      'Drive up through your legs to stand, and as your hips finish, pull the bell up to your chin, elbows leading high and wide.',
      'Lower it back to arm’s length, then to the floor (or just above it) for the next rep.',
    ],
    tips: [
      'Let your legs start it; your arms only finish the pull.',
      "Keep the bell close to your body and don't pull higher than your chin.",
      'Log the weight of the kettlebell.',
    ],
  },
  'Kettlebell Windmill': {
    summary: 'Holding a kettlebell overhead and hinging sideways down to touch the floor. Builds shoulder stability, oblique strength and hip mobility.',
    equipment: 'One kettlebell',
    primary: ['Core and obliques', 'Shoulders (deltoids)'],
    secondary: ['Glutes', 'Hamstrings', 'Rotator cuff'],
    steps: [
      'Press or clean the kettlebell overhead in your right hand. Turn both feet about 45° to the left.',
      'Look up at the bell and keep that arm locked.',
      'Push your right hip out to the side and hinge down, sliding your left hand down the inside of your left leg towards the floor.',
      'Go as low as you can with a flat back, then reverse the movement to stand up.',
      'Do all reps on one side, then switch.',
    ],
    tips: [
      'Keep the overhead arm vertical. Your torso moves under it.',
      "Hinge at the hips, don't just bend sideways at the waist.",
      'Start light; control matters more than weight.',
    ],
  },
  'Decline Bench Press': {
    summary: 'A barbell bench press on a bench tilted head-down. Shifts the work towards the lower chest and usually lets you press a little more than flat.',
    equipment: 'Barbell, decline bench with leg holds, rack',
    primary: ['Lower chest (pectoralis major, sternal head)'],
    secondary: ['Triceps', 'Front shoulders (anterior deltoids)'],
    steps: [
      'Hook your legs under the pads and lie back with your eyes under the bar.',
      'Grip the bar slightly wider than shoulder width and squeeze your shoulder blades together.',
      'Unrack the bar (a spotter helps here) and hold it over your lower chest with straight arms.',
      'Lower it under control to your lower chest, elbows about 45° from your body.',
      'Press back up to straight arms, then re-rack carefully before sitting up.',
    ],
    tips: [
      'Use a spotter or a rack with safeties: getting out from under a stuck bar is harder head-down.',
      'Touch lower on the chest than a flat bench, near the bottom of the breastbone.',
      "Don't let the bar drift towards your neck.",
    ],
  },
  'Machine Chest Press': {
    summary: 'A seated pressing machine for the chest. A fixed path makes it easy to learn and safe to push hard without a spotter.',
    equipment: 'Chest press machine',
    primary: ['Chest (pectoralis major)'],
    secondary: ['Front shoulders (anterior deltoids)', 'Triceps'],
    steps: [
      'Set the seat so the handles line up with the middle of your chest.',
      'Sit with your back flat against the pad, feet planted, and grip the handles.',
      'Squeeze your shoulder blades back and down.',
      'Press the handles forward until your arms are straight but not locked.',
      'Return slowly until you feel a stretch across your chest, then press again.',
    ],
    tips: [
      "Keep your shoulders down and back; don't let them roll forward at the end.",
      'Control the way back, rather than letting the stack drop.',
      'Log the weight shown on the stack.',
    ],
  },
  'Pec Deck': {
    summary: 'A seated machine fly: bringing the arms together in front of you against resistance. Isolates the chest without the triceps doing the work.',
    equipment: 'Pec deck (butterfly) machine',
    primary: ['Chest (pectoralis major)'],
    secondary: ['Front shoulders (anterior deltoids)'],
    steps: [
      'Set the seat so the handles are at chest height, and the start position gives a stretch without straining.',
      'Sit tall with your back against the pad and hold the handles (or put your forearms on the pads).',
      'With a slight bend in your elbows, bring the handles together in front of your chest.',
      'Squeeze your chest for a moment when they meet.',
      'Open your arms slowly back to the start, stopping before your shoulders feel strained.',
    ],
    tips: [
      'Keep the elbow bend the same throughout; it is a hug, not a press.',
      "Don't let your shoulders shrug up or roll forward.",
      'Use a weight you can control on the way back.',
    ],
  },
  'Kettlebell Squat': {
    summary: 'A wide-stance (sumo) squat holding one kettlebell by the handle between your legs. Works the quads, glutes and inner thighs; the bell hangs low, so it is easy to load heavier than a goblet squat.',
    equipment: 'One kettlebell (a dumbbell held by one end works too, as in the photos)',
    primary: ['Quadriceps', 'Glutes'],
    secondary: ['Adductors', 'Hamstrings', 'Core'],
    steps: [
      'Stand with your feet wider than shoulder width, toes turned out a little.',
      'Hold the kettlebell by the handle with both hands, arms straight, letting it hang between your legs.',
      'Brace your core and sit down between your heels, keeping your chest up and knees out over your toes.',
      'Go as low as you can with a flat back; the bell can almost touch the floor.',
      'Drive through your whole foot to stand back up, squeezing your glutes at the top.',
    ],
    tips: [
      'Your arms only hold the bell; the legs do the lifting.',
      "Don't let your knees cave in.",
      'Standing on two low boxes lets you go deeper without the bell hitting the floor.',
      'Log the weight of the kettlebell.',
    ],
  },
  'Good Morning': {
    summary: 'A hip hinge with a barbell on your back: bending forward at the hips with a flat back and standing up again. Strengthens the hamstrings, glutes and lower back.',
    equipment: 'Barbell, squat rack',
    primary: ['Hamstrings', 'Glutes', 'Lower back (erectors)'],
    secondary: ['Core', 'Upper back'],
    steps: [
      'Set the bar on your upper back as for a squat and step out with feet hip width apart.',
      'Soften your knees slightly and brace your core.',
      'Push your hips back and lower your chest forward, keeping your back flat.',
      'Stop when you feel a strong stretch in your hamstrings, around parallel to the floor or before your back starts to round.',
      'Drive your hips forward to stand back up.',
    ],
    tips: [
      'Start much lighter than your squat; this is a stretch-loaded hinge, not a max lift.',
      "Keep the knee bend small and fixed; it isn't a squat.",
      'Stop the moment your lower back starts to round.',
    ],
  },
  'Seated Calf Raise': {
    summary: 'Raising your heels against a padded lever while seated. With the knees bent it targets the soleus, the deeper calf muscle that standing raises miss.',
    equipment: 'Seated calf raise machine',
    primary: ['Calves (mainly soleus)'],
    secondary: ['Ankle stabilisers'],
    steps: [
      'Sit at the machine with the balls of your feet on the platform and the pad snug on your lower thighs.',
      'Lift your heels slightly and release the safety lever.',
      'Lower your heels as far as they go for a full stretch.',
      'Push up onto your toes as high as you can and hold for a moment.',
      'Lower slowly and repeat. Put the safety back on when finished.',
    ],
    tips: [
      "Use a full range; half reps don't do much for calves.",
      "Pause at the top and bottom instead of bouncing.",
      'Keep your feet straight, pressing through the big toe.',
    ],
  },
  'Push Press': {
    summary: 'An overhead press started with a short dip and drive of the legs. Lets you move more weight overhead than a strict press and builds power.',
    equipment: 'Barbell, squat rack',
    primary: ['Shoulders (deltoids, mainly front)'],
    secondary: ['Triceps', 'Upper back and traps', 'Quadriceps', 'Core'],
    steps: [
      'Take the bar from the rack at shoulder height, hands just outside shoulder width, elbows slightly in front of the bar.',
      'Stand with feet hip width apart and brace your core and glutes.',
      'Dip a few centimetres by bending your knees, keeping your torso upright.',
      'Drive hard up through your legs and use that momentum to press the bar straight overhead.',
      'Lock out with the bar over your mid-foot, then lower it under control back to your shoulders.',
    ],
    tips: [
      "The dip is short and straight down; don't lean forward or sit back.",
      'Move your head back out of the way, then through once the bar passes.',
      'Lower the bar with control, bending your knees a little to absorb it.',
    ],
  },
  'Machine Shoulder Press': {
    summary: 'A seated overhead press on a machine. The fixed path takes balance out of it, so you can focus on the shoulders.',
    equipment: 'Shoulder press machine',
    primary: ['Shoulders (deltoids, mainly front)'],
    secondary: ['Triceps', 'Upper back and traps'],
    steps: [
      'Set the seat so the handles start at about shoulder height.',
      'Sit with your back against the pad and feet flat, and grip the handles.',
      'Press the handles straight up until your arms are almost straight.',
      'Lower them slowly back to shoulder height.',
    ],
    tips: [
      "Keep your back against the pad; don't arch to push more weight.",
      "Don't lock your elbows hard at the top.",
      'Log the weight shown on the stack.',
    ],
  },
  'Cable Curl': {
    summary: 'A standing biceps curl with a bar on a low cable. The cable keeps tension on the biceps through the whole rep, including the top.',
    equipment: 'Cable machine, straight or EZ bar attachment',
    primary: ['Biceps'],
    secondary: ['Brachialis', 'Forearms'],
    steps: [
      'Attach a bar to the low pulley and grip it palms up, hands shoulder width apart.',
      'Stand close to the machine, tall, with your elbows at your sides.',
      'Curl the bar up towards your shoulders, keeping your elbows still.',
      'Squeeze your biceps at the top.',
      'Lower slowly until your arms are straight.',
    ],
    tips: [
      "Don't lean back or swing to get the bar up.",
      'Keep your elbows pinned; if they drift forward, the shoulders take over.',
      'Log the weight shown on the stack.',
    ],
  },
  'Spider Curl': {
    summary: 'A curl lying chest-down on an incline bench with your arms hanging straight down. Removes all swinging and gives a hard squeeze at the top.',
    equipment: 'Incline bench, EZ bar or dumbbells',
    primary: ['Biceps'],
    secondary: ['Brachialis', 'Forearms'],
    steps: [
      'Set an incline bench to about 45° and lie face down on it with your chest at the top.',
      'Let your arms hang straight down, holding the bar or dumbbells palms up.',
      'Curl the weight up towards your shoulders, keeping your upper arms vertical.',
      'Squeeze hard at the top for a moment.',
      'Lower slowly back to straight arms.',
    ],
    tips: [
      "Keep your upper arms still; don't let your elbows swing forward.",
      'Use less weight than a standing curl.',
      'Keep your chest on the bench throughout.',
    ],
  },
  'Bicep Bent Barbell Curl': {
    summary: 'A standing curl with a bent (EZ) bar. The angled grip turns your hands slightly in, which is easier on the wrists and elbows than a straight bar.',
    equipment: 'EZ curl bar (bent barbell)',
    primary: ['Biceps'],
    secondary: ['Brachialis', 'Forearms (brachioradialis)'],
    steps: [
      'Stand tall holding the EZ bar on the inner or outer bends with an underhand grip, arms straight.',
      'Keep your elbows by your sides and your shoulders back.',
      'Curl the bar up towards your shoulders without moving your elbows forward.',
      'Squeeze the biceps at the top, then lower slowly to straight arms.',
    ],
    tips: [
      'The outer grip works more of the inner (short) head, the inner grip more of the outer (long) head.',
      "Don't lean back or swing the bar up with your hips.",
      'Take about 2 seconds to lower each rep.',
    ],
  },
  'Bench Dip': {
    summary: 'A dip with your hands on a bench behind you and your feet in front. A simple triceps exercise that needs no dip station.',
    equipment: 'Bench or box (plates on your lap for extra load)',
    primary: ['Triceps'],
    secondary: ['Front shoulders (anterior deltoids)', 'Chest'],
    steps: [
      'Sit on the edge of a bench with your hands next to your hips, fingers forward.',
      'Slide your bum off the bench with your feet out in front, knees bent (or legs straight for harder).',
      'Bend your elbows straight back to lower yourself until your upper arms are about parallel to the floor.',
      'Press through your palms to straighten your arms.',
    ],
    tips: [
      "Keep your back close to the bench and don't go deeper than your shoulders like.",
      'Point your elbows back, not out to the sides.',
      "Log any weight you hold on your lap (0 if none).",
    ],
  },
  'Diamond Push-up': {
    summary: 'A push-up with your hands close together under your chest, thumbs and index fingers touching in a diamond. Moves the work onto the triceps.',
    equipment: 'Bodyweight',
    primary: ['Triceps'],
    secondary: ['Chest (pectoralis major)', 'Front shoulders (anterior deltoids)', 'Core'],
    steps: [
      'Start in a push-up position with your hands together under your chest, thumbs and index fingers forming a diamond.',
      'Keep your body in a straight line from head to heels.',
      'Lower your chest towards your hands, keeping your elbows close to your sides.',
      'Push back up to straight arms.',
    ],
    tips: [
      'Do them from your knees until you can manage full ones.',
      "Don't let your hips sag or stick up.",
      'If your wrists complain, set your hands a little further apart.',
    ],
  },
  'Rack Pull': {
    summary: 'A deadlift from a raised start, with the bar on rack pins or blocks around knee height. Builds the top of the pull, the upper back and grip with heavy weights.',
    equipment: 'Barbell, power rack with pins (or blocks)',
    primary: ['Lower back (erectors)', 'Upper back and traps', 'Glutes'],
    secondary: ['Hamstrings', 'Lats', 'Forearms (grip)'],
    steps: [
      'Set the pins so the bar sits just below or just above your knees.',
      'Stand close to the bar, feet hip width apart, and grip it just outside your legs.',
      'Push your hips back, flatten your back and pull the slack out of the bar.',
      'Drive your hips forward and stand up tall, squeezing your glutes and shoulder blades at the top.',
      'Lower the bar back to the pins under control.',
    ],
    tips: [
      "Keep your back flat; don't lean back at the top.",
      'Keep the bar against your thighs all the way.',
      'Straps help if your grip gives out before your back.',
    ],
  },
  'Chest-Supported Row': {
    summary: 'A dumbbell row lying face down on an incline bench. The bench takes your lower back out of it, so the upper back and lats do all the work.',
    equipment: 'Incline bench, two dumbbells',
    primary: ['Upper back (rhomboids, middle traps)', 'Lats'],
    secondary: ['Rear shoulders (posterior deltoids)', 'Biceps'],
    steps: [
      'Set a bench to about 30–45° and lie face down with your chest near the top.',
      'Let the dumbbells hang straight down, palms facing each other.',
      'Row them up towards your lower ribs, squeezing your shoulder blades together.',
      'Pause at the top for a moment.',
      'Lower slowly until your arms are straight.',
    ],
    tips: [
      'Keep your chest on the pad; lifting it turns it into a cheat row.',
      "Lead with your elbows, and don't shrug.",
      'Log the weight of one dumbbell.',
    ],
  },
  // Isometric holds (Dexie v12). For these, log the hold time in seconds as reps.
  Plank: {
    isometric: true,
    summary: 'Holding a straight line from head to heels on your forearms and toes. The basic isometric core hold.',
    equipment: 'Bodyweight (a weight plate on your back for extra load)',
    primary: ['Core (rectus abdominis, transverse abdominis)'],
    secondary: ['Obliques', 'Front shoulders (anterior deltoids)', 'Glutes', 'Quadriceps'],
    steps: [
      'Set your forearms on the floor, elbows under your shoulders, hands apart or clasped.',
      'Step your feet back so you are on your toes, feet about hip width apart.',
      'Squeeze your glutes and brace your abs as if about to take a punch, so your body is one straight line.',
      'Hold, breathing slowly behind the brace, until your form starts to slip.',
    ],
    tips: [
      "Don't let your hips sag or pike up. Look at the floor just ahead of your hands.",
      'Too hard? Drop to your knees. Too easy? Add a plate on your back or lift one foot.',
      'Log the hold time in seconds as reps, and any added weight (or 0 for bodyweight).',
    ],
  },
  'Side Plank': {
    isometric: true,
    summary: 'Holding your body sideways on one forearm with your hips lifted. Works the obliques and the side of the hips.',
    equipment: 'Bodyweight (a dumbbell on your hip for extra load)',
    primary: ['Obliques', 'Core (quadratus lumborum)'],
    secondary: ['Glutes (gluteus medius)', 'Side shoulders (lateral deltoids)', 'Adductors'],
    steps: [
      'Lie on your side with your elbow under your shoulder and your legs straight, feet stacked.',
      'Brace and lift your hips until your body is a straight line from head to feet.',
      'Put your top hand on your hip or reach it up to the ceiling.',
      'Hold, then lower and switch sides.',
    ],
    tips: [
      "Push the floor away so your shoulder doesn't sink towards your ear.",
      'Too hard? Bend your knees and hold from them. Too easy? Lift the top leg.',
      'Log the hold time per side in seconds as reps, and any added weight (or 0 for bodyweight).',
    ],
  },
  'Wall Sit': {
    isometric: true,
    summary: 'Sitting against a wall with your thighs level with the floor, as if on an invisible chair. A burning quad hold.',
    equipment: 'Wall (dumbbells or a plate on your lap for extra load)',
    primary: ['Quadriceps'],
    secondary: ['Glutes', 'Adductors', 'Calves'],
    steps: [
      'Stand with your back flat against a wall and your feet about two feet out from it, hip width apart.',
      'Slide down the wall until your thighs are level with the floor and your knees are bent to about 90°.',
      'Keep your knees over your ankles and your whole back against the wall.',
      'Hold, then press up the wall to stand.',
    ],
    tips: [
      "Keep your hands off your thighs. Cross your arms or hold a weight on your lap.",
      'Push through your heels and keep your knees in line with your toes.',
      'Log the hold time in seconds as reps, and any weight on your lap (or 0 for bodyweight).',
    ],
  },
  'Glute Bridge Hold': {
    isometric: true,
    summary: 'Lying on your back and holding your hips up in a bridge. A simple glute hold that is easy on the back.',
    equipment: 'Bodyweight (a dumbbell or plate on your hips for extra load)',
    primary: ['Glutes'],
    secondary: ['Hamstrings', 'Core', 'Lower back (erectors)'],
    steps: [
      'Lie on your back, knees bent and feet flat on the floor about hip width apart, close to your bum.',
      'Brace your core and drive through your heels to lift your hips.',
      'Stop when your body is a straight line from shoulders to knees, and squeeze your glutes hard.',
      'Hold there, then lower slowly.',
    ],
    tips: [
      "Don't arch your lower back to get higher. The lift comes from your hips.",
      'Feel it in your hamstrings? Bring your feet a little closer.',
      'Log the hold time in seconds as reps, and any weight on your hips (or 0 for bodyweight).',
    ],
  },
  'Split Squat Hold': {
    isometric: true,
    summary: 'Holding the bottom of a split squat, one foot forward and the back knee just off the floor. Builds leg strength one side at a time.',
    equipment: 'Bodyweight (dumbbells for extra load)',
    primary: ['Quadriceps', 'Glutes'],
    secondary: ['Adductors', 'Hamstrings', 'Core'],
    steps: [
      'Stand in a long split stance, feet hip width apart, back heel off the floor.',
      'Lower straight down until your back knee is just above the floor and your front thigh is about level.',
      'Keep your torso upright and your weight through your front heel.',
      'Hold, then stand up and switch legs.',
    ],
    tips: [
      'Keep your front knee in line with your toes.',
      "Don't rest the back knee on the floor.",
      'Log the hold time per leg in seconds as reps, and the weight of one dumbbell (or 0 for bodyweight).',
    ],
  },
  'Dead Hang': {
    isometric: true,
    summary: 'Hanging from a pull-up bar with straight arms. Builds grip strength and decompresses the spine and shoulders.',
    equipment: 'Pull-up bar (a weight belt for extra load)',
    primary: ['Forearms (grip)', 'Lats'],
    secondary: ['Upper back and traps', 'Rotator cuff', 'Core'],
    steps: [
      'Grip the bar overhand, hands a little wider than your shoulders.',
      'Step or lift your feet off so you hang with straight arms.',
      'Keep a slight brace in your core and let your shoulders rise towards your ears without going floppy.',
      'Hold until your grip is about to go, then step down.',
    ],
    tips: [
      'Wrap your thumbs around the bar for a safer grip.',
      'Use a box or bench to get up and down, rather than dropping.',
      'Log the hold time in seconds as reps, and any added weight (or 0 for bodyweight).',
    ],
  },
  'Superman Hold': {
    isometric: true,
    summary: 'Lying face down and holding your arms and legs up off the floor. Strengthens the lower back and the back of the body.',
    equipment: 'Bodyweight (light dumbbells in your hands for extra load)',
    primary: ['Lower back (erectors)'],
    secondary: ['Glutes', 'Hamstrings', 'Upper back and traps', 'Rear shoulders (posterior deltoids)'],
    steps: [
      'Lie face down with your arms stretched out in front and your legs straight.',
      'Squeeze your glutes and lift your arms, chest and legs a few inches off the floor.',
      'Keep your neck long by looking at the floor.',
      'Hold, then lower slowly.',
    ],
    tips: [
      "Lift only as high as is comfortable. Don't crank your neck up.",
      'Too hard? Lift arms and legs on opposite sides only.',
      'Log the hold time in seconds as reps, and any added weight (or 0 for bodyweight).',
    ],
  },
  'Bicep Curl Hold': {
    isometric: true,
    summary: 'Holding dumbbells halfway up a curl, forearms level with the floor. Keeps the biceps under tension the whole time.',
    equipment: 'Dumbbells (or a barbell)',
    primary: ['Biceps'],
    secondary: ['Brachialis', 'Forearms (grip)'],
    steps: [
      'Stand tall holding a dumbbell in each hand, palms facing forward.',
      'Curl them up until your elbows are bent to 90° and your forearms are level with the floor.',
      'Keep your elbows pinned to your sides and your shoulders down.',
      'Hold, then lower under control.',
    ],
    tips: [
      "Don't lean back or let your elbows drift forward.",
      'Use a lighter weight than for curls; the hold gets hard fast.',
      'Log the hold time in seconds as reps, and the weight of one dumbbell.',
    ],
  },
  'Lateral Raise Hold': {
    isometric: true,
    summary: 'Holding dumbbells out to the sides at shoulder height. A hold for the side shoulders.',
    equipment: 'Dumbbells',
    primary: ['Side shoulders (lateral deltoids)'],
    secondary: ['Upper back and traps', 'Front shoulders (anterior deltoids)'],
    steps: [
      'Stand tall with a light dumbbell in each hand at your sides.',
      'Raise them out to the sides with a slight bend in your elbows until your arms are level with your shoulders.',
      'Keep your shoulders down and your little fingers level with your thumbs.',
      'Hold, then lower slowly.',
    ],
    tips: [
      "Don't shrug. Think of pushing the dumbbells out, not up.",
      'Start much lighter than your lateral raise weight.',
      'Log the hold time in seconds as reps, and the weight of one dumbbell.',
    ],
  },
  'Push-up Hold': {
    isometric: true,
    summary: 'Holding the bottom of a push-up, chest just above the floor. Builds pressing strength in the chest and triceps.',
    equipment: 'Bodyweight (a weight plate on your back for extra load)',
    primary: ['Chest (pectoralis major)', 'Triceps'],
    secondary: ['Front shoulders (anterior deltoids)', 'Core', 'Serratus anterior'],
    steps: [
      'Start in a high plank with hands slightly wider than your shoulders, body straight from head to heels.',
      'Bend your elbows to lower until your chest is a few centimetres above the floor, elbows about 45° from your body.',
      'Brace your core and squeeze your glutes so your body stays in one line.',
      'Hold, then push back up or lower to the floor.',
    ],
    tips: [
      "Don't let your hips sag or your elbows flare out wide.",
      'Too hard? Hold halfway down, or do it with your knees on the floor.',
      'Log the hold time in seconds as reps, and any added weight (or 0 for bodyweight).',
    ],
  },
  // Stretches (2026-12-04): held for time like the isometric holds, tagged Stretch.
  'Seated Hamstring Stretch': {
    stretch: true,
    summary: 'Sitting with one leg straight and folding forward over it from the hips. The classic hamstring stretch.',
    equipment: 'Mat',
    primary: ['Hamstrings'],
    secondary: ['Calves', 'Lower back (erectors)'],
    steps: [
      'Sit on a mat with your right leg straight and the sole of your left foot against your right inner thigh.',
      'Sit tall, then hinge forward from your hips, reaching for your right shin, ankle or foot.',
      'Stop where you feel a strong but comfortable stretch behind your thigh, and breathe slowly.',
      'Hold, then switch legs.',
    ],
    tips: [
      'Lead with your chest, not your head, so your back stays long instead of rounding.',
      'Keep the straight knee soft rather than locked.',
      'Log the hold time per side in seconds as reps, with 0 kg.',
    ],
  },
  'Side-Lying Quad Stretch': {
    stretch: true,
    summary: 'Lying on your side and pulling your top heel towards your bum. Stretches the front of the thigh and hip.',
    equipment: 'Mat',
    primary: ['Quadriceps'],
    secondary: ['Hip flexors (iliopsoas)'],
    steps: [
      'Lie on your right side with your head on your arm and your right knee bent in front of you for balance.',
      'Bend your left knee and hold your left ankle or foot with your left hand.',
      'Pull your heel towards your bum and gently push your left hip forward.',
      'Hold, then roll over and switch sides.',
    ],
    tips: [
      'Keep your knees level with each other rather than letting the top knee drift up.',
      "Can't reach your foot? Loop a towel or band around it.",
      'Log the hold time per side in seconds as reps, with 0 kg.',
    ],
  },
  'Kneeling Hip Flexor Stretch': {
    stretch: true,
    summary: 'A half-kneeling lunge with the hips pushed forward. Opens up hip flexors that get tight from sitting.',
    equipment: 'Mat or pad under the knee',
    primary: ['Hip flexors (iliopsoas)', 'Quadriceps (rectus femoris)'],
    secondary: ['Core'],
    steps: [
      'Kneel on your left knee with your right foot flat in front, both knees at about 90°.',
      'Squeeze your left glute and tuck your pelvis under slightly.',
      'Shift your hips forward until you feel a stretch at the front of your left hip.',
      'Hold, then switch legs.',
    ],
    tips: [
      "Stay tall. Don't arch your lower back to get further forward.",
      'Raise the arm on the kneeling side overhead to stretch a little higher up.',
      'Log the hold time per side in seconds as reps, with 0 kg.',
    ],
  },
  'Wall Calf Stretch': {
    stretch: true,
    summary: 'Leaning into a wall with one leg stretched back and the heel down. Stretches the calf and Achilles.',
    equipment: 'Wall',
    primary: ['Calves (gastrocnemius, soleus)'],
    secondary: ['Hamstrings'],
    steps: [
      'Stand facing a wall with your hands on it at shoulder height.',
      'Step your left foot back about a stride, toes pointing forward, and bend your right knee.',
      'Keep your back leg straight and press its heel into the floor as you lean into the wall.',
      'Hold, then switch legs. Bend the back knee slightly for a deeper (soleus) stretch.',
    ],
    tips: [
      "Keep the back heel down and the foot straight, not turned out.",
      'Move your hips towards the wall, not just your shoulders.',
      'Log the hold time per side in seconds as reps, with 0 kg.',
    ],
  },
  'Figure-Four Glute Stretch': {
    stretch: true,
    summary: 'Lying on your back with one ankle crossed over the other knee and pulling the legs in. Stretches the glutes and piriformis.',
    equipment: 'Mat',
    primary: ['Glutes (gluteus maximus, piriformis)'],
    secondary: ['Lower back (erectors)'],
    steps: [
      'Lie on your back with both knees bent and feet flat.',
      'Cross your right ankle over your left knee, making a "4" shape.',
      'Lift your left foot off the floor and hold behind your left thigh, pulling it towards your chest.',
      'Hold when you feel the stretch in your right glute, then switch sides.',
    ],
    tips: [
      'Flex the crossed foot to protect your knee.',
      'Gently press the crossed knee away from you to deepen the stretch.',
      'Log the hold time per side in seconds as reps, with 0 kg.',
    ],
  },
  'Elbows-Back Chest Stretch': {
    stretch: true,
    summary: 'Standing with your hands on your lower back and squeezing your elbows back towards each other. A quick chest opener.',
    equipment: 'None',
    primary: ['Chest (pectoralis major)'],
    secondary: ['Front shoulders (anterior deltoids)'],
    steps: [
      'Stand tall and put both hands on your lower back, fingers pointing down.',
      'Draw your shoulders back and down.',
      'Gently pull your elbows back and towards each other until you feel a stretch across your chest.',
      'Hold, breathing slowly.',
    ],
    tips: [
      "Lift your chest rather than leaning back or poking your chin out.",
      "Don't shrug. Keep your shoulders away from your ears.",
      'Log the hold time in seconds as reps, with 0 kg.',
    ],
  },
  'Ball Chest Stretch': {
    stretch: true,
    summary: 'Kneeling beside a stability ball with one forearm on it and letting your chest sink towards the floor.',
    equipment: 'Stability ball, mat',
    primary: ['Chest (pectoralis major)'],
    secondary: ['Front shoulders (anterior deltoids)', 'Lats'],
    steps: [
      'Kneel on all fours beside a stability ball.',
      'Rest your right forearm on top of the ball, arm out to the side with the elbow at shoulder height.',
      'Lower your chest towards the floor, keeping the forearm on the ball, until you feel the stretch across your chest.',
      'Hold, then switch arms.',
    ],
    tips: [
      'Move slowly into it. The front of the shoulder should feel a stretch, never a pinch.',
      'No ball? Do it in a doorway: forearm on the frame and step through.',
      'Log the hold time per side in seconds as reps, with 0 kg.',
    ],
  },
  'Cross-Body Shoulder Stretch': {
    stretch: true,
    summary: 'Pulling one straight arm across your chest with the other hand. Stretches the back of the shoulder.',
    equipment: 'None',
    primary: ['Rear shoulders (posterior deltoids)'],
    secondary: ['Upper back (rhomboids)', 'Rotator cuff'],
    steps: [
      'Stand tall and bring your right arm straight across your chest.',
      'Hook your left forearm under your right elbow.',
      'Pull the arm closer to your chest until you feel a stretch at the back of your right shoulder.',
      'Hold, then switch arms.',
    ],
    tips: [
      'Keep the stretched shoulder down, not hunched up to your ear.',
      'Pull at the elbow or above it, not on the joint.',
      'Log the hold time per side in seconds as reps, with 0 kg.',
    ],
  },
  'Behind-Back Shoulder Stretch': {
    stretch: true,
    summary: 'Holding a stick behind your hips and lifting it up and back. Stretches the front of the shoulders and chest.',
    equipment: 'Broomstick, dowel or light bar',
    primary: ['Front shoulders (anterior deltoids)'],
    secondary: ['Chest', 'Biceps'],
    steps: [
      'Stand tall holding a stick behind your hips, hands wider than shoulder width, palms facing back.',
      'Keep your arms straight and your chest up.',
      'Slowly lift the stick up and away from your back until you feel a stretch at the front of your shoulders.',
      'Hold at that point, without forcing it higher.',
    ],
    tips: [
      "Don't bend forward to get the stick higher. Stay upright.",
      'Widen your grip if it feels tight.',
      'Log the hold time in seconds as reps, with 0 kg.',
    ],
  },
  'Overhead Reach Stretch': {
    stretch: true,
    summary: 'Reaching both hands straight up overhead and pressing them up and back. Lengthens the shoulders and lats.',
    equipment: 'None',
    primary: ['Shoulders (deltoids)', 'Lats'],
    secondary: ['Chest', 'Triceps'],
    steps: [
      'Stand tall with your feet hip width apart.',
      'Reach both arms straight overhead and press your palms together or interlace your fingers.',
      'Push your hands up and slightly back, keeping your arms by your ears.',
      'Hold, breathing slowly.',
    ],
    tips: [
      "Brace your abs so your lower back doesn't arch as your arms go back.",
      'Lean slightly to one side, then the other, to stretch each lat more.',
      'Log the hold time in seconds as reps, with 0 kg.',
    ],
  },
  'Standing Biceps Stretch': {
    stretch: true,
    summary: 'Clasping your hands behind your back with straight arms and lifting them. Stretches the biceps and the front of the shoulders.',
    equipment: 'None',
    primary: ['Biceps'],
    secondary: ['Front shoulders (anterior deltoids)', 'Chest'],
    steps: [
      'Stand tall and interlace your fingers behind your back.',
      'Straighten your arms and turn your palms down towards the floor.',
      'Squeeze your shoulder blades together and lift your hands away from your back.',
      'Hold when you feel the stretch along the front of your arms.',
    ],
    tips: [
      'Keep your elbows straight: that is what stretches the biceps.',
      "Don't lean forward to lift the arms higher.",
      'Log the hold time in seconds as reps, with 0 kg.',
    ],
  },
  'Kneeling Biceps and Wrist Stretch': {
    stretch: true,
    summary: 'On all fours with your fingers pointing back at your knees, leaning back. Stretches the forearms, wrists and biceps.',
    equipment: 'Mat',
    primary: ['Forearm flexors', 'Biceps'],
    secondary: [],
    steps: [
      'Kneel on a mat and place your palms flat on the floor in front of you, fingers pointing back towards your knees.',
      'Straighten your arms with your elbow creases facing forward.',
      'Slowly sit back towards your heels, keeping your palms flat, until you feel the stretch in your forearms and up your arms.',
      'Hold, breathing slowly.',
    ],
    tips: [
      "Go gently. Wrists don't like being forced.",
      'Keep the elbows straight for more biceps stretch.',
      'Log the hold time in seconds as reps, with 0 kg.',
    ],
  },
  'Overhead Triceps Stretch': {
    stretch: true,
    summary: 'Reaching one hand down your back and easing the elbow back with the other hand. The standard triceps stretch.',
    equipment: 'None',
    primary: ['Triceps'],
    secondary: ['Lats'],
    steps: [
      'Stand or sit tall and raise your right arm overhead.',
      'Bend the elbow so your right hand drops behind your head towards your upper back.',
      'Hold your right elbow with your left hand and gently ease it back and down.',
      'Hold, then switch arms.',
    ],
    tips: [
      'Keep your head up. Don\'t let the arm push it forward.',
      'Use a towel between your hands if your elbow is hard to reach.',
      'Log the hold time per side in seconds as reps, with 0 kg.',
    ],
  },
  'Triceps Side Stretch': {
    stretch: true,
    summary: 'Bringing one bent arm across your body and over the opposite shoulder, pulled in by the elbow. Stretches the triceps and back of the shoulder.',
    equipment: 'None',
    primary: ['Triceps'],
    secondary: ['Rear shoulders (posterior deltoids)'],
    steps: [
      'Stand tall and bend your right arm, bringing it across your body.',
      'Reach your right hand over your left shoulder, towards your back.',
      'Hold your right elbow with your left hand and pull it gently across and in.',
      'Hold, then switch arms.',
    ],
    tips: [
      'Keep the elbow bent to put the stretch on the triceps rather than the shoulder.',
      "Don't twist your body to follow the arm.",
      'Log the hold time per side in seconds as reps, with 0 kg.',
    ],
  },
  "Child's Pose": {
    stretch: true,
    summary: 'Kneeling and sitting back onto your heels with your arms stretched forward on the floor. A gentle back and lat stretch.',
    equipment: 'Mat',
    primary: ['Lower back (erectors)', 'Lats'],
    secondary: ['Glutes', 'Shoulders (deltoids)'],
    steps: [
      'Kneel on a mat with your big toes together and your knees about hip width apart.',
      'Sit back towards your heels.',
      'Walk your hands forward and lower your chest towards the floor, forehead resting down.',
      'Hold, breathing deeply into your back.',
    ],
    tips: [
      'Walk your hands to one side, then the other, to stretch each lat more.',
      "Put a cushion between your heels and bum if you can't sit back fully.",
      'Log the hold time in seconds as reps, with 0 kg.',
    ],
  },
  'Cat-Cow Stretch': {
    stretch: true,
    summary: 'On all fours, slowly rounding your back up then letting it sag. Mobilises the whole spine.',
    equipment: 'Mat',
    primary: ['Lower back (erectors)', 'Upper back (rhomboids and traps)'],
    secondary: ['Core'],
    steps: [
      'Start on all fours, hands under your shoulders and knees under your hips.',
      'Cat: breathe out, tuck your chin and tailbone and round your back up towards the ceiling.',
      'Cow: breathe in, lift your chest and tailbone and let your belly sink towards the floor.',
      'Move slowly between the two, pausing a moment at each end.',
    ],
    tips: [
      'Move one vertebra at a time rather than throwing the back up and down.',
      'Keep your arms straight and push the floor away in the cat position.',
      'Log the time in seconds as reps, with 0 kg.',
    ],
  },
  'Wall Lat Stretch': {
    stretch: true,
    summary: 'Resting a bent arm high on a wall or door frame and leaning in. Stretches the lats down the side of the back.',
    equipment: 'Wall or door frame',
    primary: ['Lats'],
    secondary: ['Triceps', 'Upper back (teres major)'],
    steps: [
      'Stand side-on or facing a wall and place your right forearm on it above your head, elbow bent.',
      'Step your feet back slightly.',
      'Lean your chest towards the wall and sink your hips back until you feel a stretch down your right side.',
      'Hold, then switch arms.',
    ],
    tips: [
      'Let your head drop between your arms to go deeper.',
      "Keep your abs braced so your lower back doesn't arch.",
      'Log the hold time per side in seconds as reps, with 0 kg.',
    ],
  },
  'Upper Back Stretch': {
    stretch: true,
    summary: 'Clasping your hands in front and reaching forward while rounding your upper back. Stretches between the shoulder blades.',
    equipment: 'None',
    primary: ['Upper back (rhomboids and middle traps)'],
    secondary: ['Rear shoulders (posterior deltoids)', 'Lats'],
    steps: [
      'Stand tall and interlace your fingers in front of you, thumbs pointing down.',
      'Straighten your arms out in front at shoulder height.',
      'Round your shoulders forward and push your hands away, letting your shoulder blades spread apart.',
      'Tuck your chin and hold.',
    ],
    tips: [
      'Think of making a hollow between your arms and chest.',
      'Keep your hips still: the stretch comes from the upper back.',
      'Log the hold time in seconds as reps, with 0 kg.',
    ],
  },
  'Lying Spinal Twist': {
    stretch: true,
    summary: 'Lying on your back and dropping one bent knee across your body. Stretches the lower back, glutes and side of the hip.',
    equipment: 'Mat',
    primary: ['Lower back (erectors)', 'Glutes'],
    secondary: ['Obliques', 'Chest'],
    steps: [
      'Lie on your back with your legs straight and your arms out to the sides.',
      'Bend your left knee and bring it across your body to the right.',
      'Hold the knee down towards the floor with your right hand and turn your head to the left.',
      'Hold, then switch sides.',
    ],
    tips: [
      "Keep both shoulders on the floor. It's fine if the knee doesn't reach the floor.",
      'Breathe out to relax further into the twist.',
      'Log the hold time per side in seconds as reps, with 0 kg.',
    ],
  },
  'Knees-to-Chest Stretch': {
    stretch: true,
    summary: 'Lying on your back and hugging both knees in to your chest. A gentle lower back release.',
    equipment: 'Mat',
    primary: ['Lower back (erectors)'],
    secondary: ['Glutes', 'Hamstrings'],
    steps: [
      'Lie on your back with your knees bent and feet flat.',
      'Bring both knees up and wrap your arms around your shins or behind your thighs.',
      'Gently pull your knees towards your chest, letting your tailbone lift slightly off the floor.',
      'Hold, breathing slowly, then lower your feet one at a time.',
    ],
    tips: [
      'Keep your head and shoulders relaxed on the floor.',
      'Rock gently side to side to massage the lower back.',
      'Log the hold time in seconds as reps, with 0 kg.',
    ],
  },
};

/**
 * Guides for custom exercises added in the app (not built-ins), keyed by the name as entered in
 * the app. Matched by name, ignoring case, spaces and punctuation (see `nameKey`).
 */
export const EXTRA_GUIDES: Record<string, ExerciseGuide> = {
  'Squat Split single Leg': {
    summary: 'A split squat: one foot forward, one back, lowering straight down. Builds single-leg strength and balance (sometimes called a static lunge).',
    equipment: 'Bodyweight, or dumbbells / barbell for load',
    primary: ['Quadriceps', 'Glutes'],
    secondary: ['Adductors', 'Hamstrings', 'Core'],
    steps: [
      'Stand in a long stride: front foot flat, back foot on its toes, feet about hip width apart side to side.',
      'Keep your chest up and your weight mostly on the front foot.',
      'Lower straight down until your back knee is just above the floor and your front thigh is about level.',
      'Push through the front heel and mid-foot to stand back up, without moving your feet.',
      'Do all your reps on one side, then switch legs.',
    ],
    tips: [
      'Keep the front knee tracking over your toes, not caving inwards.',
      'Go down, not forwards: the torso stays tall.',
      'Holding a wall or post helps balance while you learn it.',
    ],
  },
  'Single Leg Romanian deadlift': {
    summary: 'A hip hinge on one leg: the other leg swings back as you lower the weight. Works the hamstrings and glutes and challenges balance.',
    equipment: 'Dumbbell(s) or kettlebell',
    primary: ['Hamstrings', 'Glutes'],
    secondary: ['Lower back (erectors)', 'Core', 'Foot and ankle stabilisers'],
    steps: [
      'Stand on one leg with a soft bend in the knee, holding the weight in the opposite hand (or both hands).',
      'Hinge at the hips, sending the free leg straight back as your chest lowers.',
      'Lower the weight along your standing leg until you feel a stretch in the hamstring, usually around mid-shin.',
      'Keep your hips square to the floor and your back flat.',
      'Drive the hip forward to stand tall, bringing the back leg down. Finish all reps, then switch sides.',
    ],
    tips: [
      "Don't let the hip of the raised leg rotate open.",
      'The standing knee stays slightly bent but does not bend more as you go down.',
      'Go lighter than a two-leg RDL; balance is the limit at first.',
    ],
  },
  'Overhead Dumbbell Press': {
    summary: 'Pressing a pair of dumbbells from shoulder height to overhead while standing. Builds shoulder strength with each arm working on its own.',
    equipment: 'Dumbbells',
    primary: ['Shoulders (deltoids, mainly front)'],
    secondary: ['Triceps', 'Upper chest', 'Upper traps', 'Core'],
    steps: [
      'Stand with feet hip width apart, holding the dumbbells at shoulder height, palms forward or facing in.',
      'Brace your core and squeeze your glutes.',
      'Press the dumbbells straight up until your arms are straight, ending over your shoulders.',
      'Lower them under control back to shoulder height.',
    ],
    tips: [
      "Don't lean back to finish the rep; keep your ribs down.",
      'Keep your forearms vertical under the dumbbells.',
      'Your head moves slightly forward as the weights pass it.',
    ],
  },
  'Half Kneeling Single Arm Press': {
    summary: 'A one-arm overhead press kneeling on one knee. The kneeling stance takes the legs out and makes your core keep you upright.',
    equipment: 'Dumbbell or kettlebell, mat or pad for the knee',
    primary: ['Shoulders (deltoids)'],
    secondary: ['Triceps', 'Core and obliques', 'Glutes (of the down leg)', 'Upper back (serratus)'],
    steps: [
      'Kneel with one knee down and the other foot forward, both at 90°. Hold the weight at the shoulder on the same side as the down knee.',
      'Squeeze the glute of the down leg and brace your core so you are tall.',
      'Press the weight straight up until your arm is straight, biceps by your ear.',
      'Lower it back to the shoulder under control.',
      'Finish all reps, then switch arm and knee.',
    ],
    tips: [
      "Don't lean away from the weight or arch your lower back.",
      'Keep your free hand out to the side or on your hip.',
      'Use a lighter weight than a two-arm press.',
    ],
  },
  'Farmers Carry': {
    summary: 'Walking while holding heavy weights at your sides. Builds grip, traps and core strength, and posture under load. Log the weight in each hand.',
    equipment: 'Dumbbells, kettlebells or farmer handles',
    primary: ['Forearms (grip)', 'Upper traps'],
    secondary: ['Core and obliques', 'Glutes', 'Calves', 'Upper back'],
    steps: [
      'Stand between the weights, squat or hinge down and pick them up with a neutral grip.',
      'Stand tall: shoulders back and down, chest up, core braced.',
      'Walk with short, controlled steps for a set distance or time.',
      'Stop, then set the weights down by squatting or hinging, not rounding your back.',
    ],
    tips: [
      "Don't let the weights swing or touch your legs.",
      'Look straight ahead, not down.',
      'If you log reps, use them for distance (e.g. metres) or seconds, and stay consistent.',
    ],
  },
  'Front Raise': {
    summary: 'Raising weights straight in front of you to shoulder height. Isolates the front of the shoulders.',
    equipment: 'Dumbbells, plate or cable',
    primary: ['Front shoulders (anterior deltoids)'],
    secondary: ['Side shoulders', 'Upper chest', 'Upper traps'],
    steps: [
      'Stand tall holding the dumbbells in front of your thighs, palms facing your body.',
      'With a slight bend in the elbows, raise the weights in front of you to shoulder height.',
      'Pause briefly at the top.',
      'Lower them slowly back to your thighs.',
    ],
    tips: [
      "Don't swing or lean back to lift the weight.",
      'Stop at shoulder height; going higher mostly works the traps.',
      'Light weights work well here; control matters more than load.',
    ],
  },
  'Chin up (jumping)': {
    summary: 'A chin-up where you jump to the top and then lower yourself slowly. A way to build up to full chin-ups by training the lowering part.',
    equipment: 'Pull-up bar (box or bench to jump from if needed)',
    primary: ['Lats', 'Biceps'],
    secondary: ['Upper back (rhomboids, lower traps)', 'Forearms (grip)', 'Core'],
    steps: [
      'Stand under the bar (on a box if needed) and grip it shoulder width apart, palms facing you.',
      'Jump up, pulling at the same time, until your chin is over the bar.',
      'Hold the top briefly with your chest up and shoulders down.',
      'Lower yourself as slowly as you can (aim for 3–5 seconds) to straight arms.',
      'Step or drop back down and reset for the next rep.',
    ],
    tips: [
      'The slow lowering is where the benefit is; don\'t just drop.',
      'Use the smallest jump that gets you to the top; less jump as you get stronger.',
      'Keep your legs still rather than kicking.',
    ],
  },
  'Bicep Close Handed Barbell Curl': {
    summary: 'A barbell curl with the hands closer than shoulder width. Shifts more of the work to the outer (long) head of the biceps.',
    equipment: 'Barbell or EZ bar',
    primary: ['Biceps (more long head)'],
    secondary: ['Forearms (brachioradialis)', 'Brachialis'],
    steps: [
      'Stand tall holding the bar with an underhand grip, hands a few inches apart (inside shoulder width).',
      'Keep your elbows pinned at your sides.',
      'Curl the bar up towards your shoulders, squeezing the biceps at the top.',
      'Lower it slowly until your arms are straight.',
    ],
    tips: [
      "Don't swing your body or let your elbows drift forward.",
      'If your wrists are uncomfortable with a straight bar, use an EZ bar.',
      'Control the lowering; take about 2 seconds.',
    ],
  },
  'Bicep Straight Barbell Curl': {
    summary: 'The standard curl with a straight barbell and a shoulder-width underhand grip. The classic biceps mass builder.',
    equipment: 'Straight barbell',
    primary: ['Biceps'],
    secondary: ['Brachialis', 'Forearms (brachioradialis)'],
    steps: [
      'Stand tall holding the bar with an underhand grip at shoulder width, arms straight.',
      'Keep your elbows by your sides and your shoulders back.',
      'Curl the bar up to shoulder height without moving your elbows forward.',
      'Squeeze at the top, then lower slowly to straight arms.',
    ],
    tips: [
      'No leaning back or using your hips to swing the bar up.',
      'Straighten your arms fully at the bottom of each rep.',
      'Keep your wrists straight, not curled back.',
    ],
  },
  'Bicep seated dumbbell curl': {
    summary: 'Curling dumbbells while sitting on a bench. Sitting stops you swinging, so the biceps do all the work, one arm at a time or both together.',
    equipment: 'Dumbbells, bench',
    primary: ['Biceps'],
    secondary: ['Brachialis', 'Forearms (brachioradialis)'],
    steps: [
      'Sit at the end of a bench (or upright back rest), feet flat, a dumbbell in each hand with arms hanging straight.',
      'Turn your palms forward, keeping your elbows at your sides.',
      'Curl the dumbbells up to your shoulders, squeezing at the top.',
      'Lower them slowly to straight arms.',
    ],
    tips: [
      'Sit tall; keep your back against the pad if there is one.',
      "Don't let your elbows swing forward as you curl.",
      'You can turn your palms up as you lift (supinate) for a stronger squeeze.',
    ],
  },
  'Box Squat Jump': {
    summary: 'Jumping from the floor onto a box, landing in a squat. Builds explosive leg power with a softer landing than jumping on the spot.',
    equipment: 'Sturdy plyo box or platform',
    primary: ['Quadriceps', 'Glutes'],
    secondary: ['Hamstrings', 'Calves', 'Core'],
    steps: [
      'Stand about a foot from the box, feet hip to shoulder width apart.',
      'Swing your arms back and drop into a quarter squat.',
      'Drive your arms forward and jump explosively up onto the box.',
      'Land softly with your whole foot on the box, knees bent and in line with your toes.',
      'Stand up tall, then step down (don\'t jump down) and reset.',
    ],
    tips: [
      'Choose a box you can land on comfortably; height is about the jump, not how high you tuck.',
      'Land quietly, absorbing through your hips and knees.',
      'Do these fresh, early in the workout, with full rest between reps. Log the box height or bodyweight in weight.',
    ],
  },
};

const DEFAULT_NAME_BY_KEY = new Map(DEFAULT_EXERCISES.map((name) => [nameKey(name), name]));
const EXTRA_NAME_BY_KEY = new Map(Object.keys(EXTRA_GUIDES).map((name) => [nameKey(name), name]));

/** The name its guide is keyed by in GUIDES or EXTRA_GUIDES, if the exercise has one. */
export function guideName(exercise: Pick<Exercise, 'id' | 'name'>): string | undefined {
  const byId = DEFAULT_EXERCISES.find((n) => defaultExerciseId(n) === exercise.id);
  if (byId) return byId;
  const key = nameKey(exercise.name);
  return DEFAULT_NAME_BY_KEY.get(key) ?? EXTRA_NAME_BY_KEY.get(key);
}

/**
 * The guide for an exercise. A built-in is found by its fixed id, so a renamed built-in keeps
 * its guide; otherwise by name (ignoring case, spaces and punctuation), against the built-ins and
 * then `EXTRA_GUIDES`.
 */
export function guideFor(exercise: Pick<Exercise, 'id' | 'name'>): ExerciseGuide | undefined {
  const name = guideName(exercise);
  return name ? (GUIDES[name] ?? EXTRA_GUIDES[name]) : undefined;
}

/** The file name stem of a guide's photos in public/exercise-photos ("Chin up (jumping)" -> "chin-up-jumping"). */
export function photoSlug(guideName: string): string {
  return guideName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/**
 * Start and finish photos for an exercise that has a guide (every guide has a pair). Paths are
 * relative so they work under any base. Photos are from Free Exercise DB (public domain).
 */
export function photosFor(exercise: Pick<Exercise, 'id' | 'name'>): [string, string] | undefined {
  const name = guideName(exercise);
  if (!name) return undefined;
  const slug = photoSlug(name);
  return [`exercise-photos/${slug}-0.jpg`, `exercise-photos/${slug}-1.jpg`];
}
