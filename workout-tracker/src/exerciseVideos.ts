import type { Exercise } from './db';
import { guideName } from './exerciseGuide';

/** A short YouTube how-to video for an exercise. */
export interface ExerciseVideo {
  /** YouTube video id (the v= part of a watch link). */
  id: string;
  /** Length, to show next to the button (left out until it has been checked). */
  seconds?: number;
  /** The YouTube channel that made it. */
  channel: string;
}

/**
 * One how-to video per guide (built-ins and EXTRA_GUIDES), keyed by the guide's name. Picked on
 * 2026-11-29 from established instructional channels, all under 3 minutes, each checked to be
 * public and playable. YouTube videos do get taken down now and then: when one does, swap its id
 * here (the button falls back to a search if a video is missing from this list, and anyone can
 * paste their own link on the exercise page).
 */
export const VIDEOS: Record<string, ExerciseVideo> = {
  'Bench Press': { id: 'lWFknlOTbyM', seconds: 120, channel: 'Max Euceda' },
  Squat: { id: 'aOzrA4FgnM0', seconds: 120, channel: 'Max Euceda' },
  Deadlift: { id: 'u6UgD1H_AXw', seconds: 154, channel: 'CanditoTrainingHQ' },
  'Overhead Press': { id: 'KP1sYz2VICk', seconds: 120, channel: 'Max Euceda' },
  'Barbell Row': { id: 'FWJR5Ve8bnQ', seconds: 120, channel: 'Max Euceda' },
  'Pull-up': { id: 'XB_7En-zf_M', seconds: 144, channel: 'FitnessFAQs' },
  'Lat Pulldown': { id: '43hWj8mfYGY', seconds: 120, channel: 'Max Euceda' },
  'Bicep Curl': { id: 'av7-8igSXTs', seconds: 102, channel: 'LIVESTRONG' },
  'Tricep Pushdown': { id: '-zLyUAo1gMw', seconds: 119, channel: 'Max Euceda' },
  'Leg Press': { id: 'oujca3_Shgw', seconds: 113, channel: 'ScottHermanFitness' },
  'Incline Bench Press': { id: '5kyLUGVq_pk', seconds: 137, channel: 'Colossus Fitness' },
  'Dumbbell Bench Press': { id: 'VmB1G1K7v94', seconds: 130, channel: 'ScottHermanFitness' },
  'Chest Fly': { id: 'eozdVDA78K0', seconds: 139, channel: 'ScottHermanFitness' },
  Dips: { id: 'TrJVszDm7ik', seconds: 119, channel: 'Max Euceda' },
  'Dumbbell Shoulder Press': { id: 'rO_iEImwHyo', seconds: 119, channel: 'Max Euceda' },
  'Lateral Raise': { id: 'PzsMitRdI_8', seconds: 120, channel: 'Max Euceda' },
  'Face Pull': { id: 'V8dZ3pyiCBo', seconds: 116, channel: 'KAGED' },
  Shrugs: { id: 'cJRVVxmytaM', seconds: 101, channel: 'ScottHermanFitness' },
  'Front Squat': { id: 'uYumuL_G_V0', seconds: 66, channel: 'CrossFit' },
  'Romanian Deadlift': { id: '3VXmecChYYM', seconds: 119, channel: 'Max Euceda' },
  Lunges: { id: 'Z2n58m2i4jg', seconds: 91, channel: 'LIVESTRONG' },
  'Hip Thrust': { id: 'Zp26q4BY5HE', seconds: 88, channel: 'Girls Gone Strong' },
  'Leg Extension': { id: 'YyvSfVjQeL0', seconds: 160, channel: 'ScottHermanFitness' },
  'Leg Curl': { id: 'oFxEDkppbSQ', seconds: 89, channel: 'Physique Development' },
  'Calf Raise': { id: 'gwLzBJYoWlI', seconds: 139, channel: 'LIVESTRONG' },
  'Seated Cable Row': { id: 'vwHG9Jfu4sw', seconds: 120, channel: 'Max Euceda' },
  'Dumbbell Row': { id: 'dFzUjzfih7k', seconds: 120, channel: 'Max Euceda' },
  'Chin-up': { id: 'T78xCiw_R6g', seconds: 72, channel: 'LIVESTRONG' },
  'Hammer Curl': { id: 'BRVDS6HVR9Q', seconds: 89, channel: 'Buff Dudes' },
  'Skull Crusher': { id: 'S0fmDR60X-o', seconds: 119, channel: 'Max Euceda' },
  'Goblet Squat': { id: 'CkFzgR55gho', seconds: 86, channel: 'Physique Development' },
  'Hack Squat': { id: '0tn5K9NlCfo', seconds: 83, channel: 'Bodybuilding.com' },
  'Step-up': { id: '7AtIjR-QqVA', seconds: 47, channel: 'Bodybuilding.com' },
  'Sumo Deadlift': { id: 'wQHSYDSgDn8', seconds: 61, channel: 'CrossFit' },
  'Push-up': { id: 'wxhNoKZlfY8', seconds: 102, channel: 'ScottHermanFitness' },
  'Incline Dumbbell Press': { id: 'IP4oeKh1Sd4', seconds: 119, channel: 'Max Euceda' },
  'Cable Crossover': { id: 'taI4XduLpTk', seconds: 87, channel: 'LIVESTRONG' },
  'Arnold Press': { id: '6Z15_WdXmVw', seconds: 84, channel: 'Buff Dudes' },
  'Upright Row': { id: 'nIJGvsdNtFE', seconds: 95, channel: 'LIVESTRONG' },
  'Reverse Fly': { id: 'QICCsyKVP-g', seconds: 164, channel: 'Well+Good' },
  'Preacher Curl': { id: 'Gydpcouclx8', seconds: 85, channel: "Men's Health" },
  'Concentration Curl': { id: 'Jvj2wV0vOYU', seconds: 100, channel: 'ScottHermanFitness' },
  'Incline Dumbbell Curl': { id: 'HhHHBj3qTJ4', seconds: 120, channel: 'Max Euceda' },
  'Close-Grip Bench Press': { id: 'UYJsFzqdgK4', seconds: 176, channel: 'ScottHermanFitness' },
  'Overhead Tricep Extension': { id: '-Vyt2QdsR7E', seconds: 102, channel: 'ScottHermanFitness' },
  'Tricep Kickback': { id: '6SS6K3lAwZ8', seconds: 89, channel: 'ScottHermanFitness' },
  'T-Bar Row': { id: 'j3Igk5nyZE4', seconds: 146, channel: 'ScottHermanFitness' },
  'Straight-Arm Pulldown': { id: 'wcVDItawocI', seconds: 59, channel: 'Bodybuilding.com' },
  'Back Extension': { id: 'ph3pddpKzzw', seconds: 83, channel: 'LIVESTRONG' },
  'Inverted Row': { id: '11F_O_sZ1Z4', seconds: 75, channel: 'Buff Dudes' },
  'Kettlebell Swing': { id: 'aSYap2yhW8s', seconds: 58, channel: 'Squat University' },
  'Kettlebell Clean': { id: '0pp3hIPTJqo', seconds: 60, channel: 'Onnit' },
  'Kettlebell Press': { id: '6fUrgob01UQ', seconds: 121, channel: 'CrossFit' },
  'Kettlebell Row': { id: 'j2OdaGOmHlM', seconds: 63, channel: 'Breaking Muscle' },
  'Kettlebell Floor Press': { id: 'i_URJN83nys', seconds: 87, channel: 'CrossFit' },
  'Turkish Get-Up': { id: '0bWRPC49-KI', seconds: 167, channel: 'StrongFirst' },
  'Kettlebell Front Squat': { id: '6XghYOzny8U', seconds: 52, channel: 'Champion Physical Therapy and Performance' },
  'Kettlebell Thruster': { id: '0-6iaZ-4-Cg', seconds: 38, channel: 'OriGym' },
  'Kettlebell Sumo High Pull': { id: 'xF3Lf_7r1-Y', seconds: 90, channel: 'Headstrong Fit' },
  'Kettlebell Windmill': { id: 'q8K_Wg8OuV4', seconds: 36, channel: 'Nuffield Health' },
  'Squat Split single Leg': { id: 'SGHnCftrZkA', seconds: 145, channel: 'SilverSneakers' },
  'Single Leg Romanian deadlift': { id: 'J0bEKhnP-Mw', seconds: 116, channel: 'Squat University' },
  'Overhead Dumbbell Press': { id: 'bmy7tIopNt4', seconds: 107, channel: 'Vivian Ngo' },
  'Half Kneeling Single Arm Press': { id: 'd3CRIDSCOhw', seconds: 57, channel: 'Horton Barbell' },
  'Farmers Carry': { id: 'NH7Xv-7NQNQ', seconds: 90, channel: 'Buff Dudes' },
  'Front Raise': { id: '-t7fuZ0KhDA', seconds: 111, channel: 'ScottHermanFitness' },
  'Chin up (jumping)': { id: 'Dx740NIKX94', seconds: 53, channel: 'Girls Gone Strong' },
  'Bicep Close Handed Barbell Curl': { id: 'vSupPQiBkeY', seconds: 96, channel: 'ScottHermanFitness' },
  'Bicep Straight Barbell Curl': { id: 'LY1V6UbRHFM', seconds: 113, channel: 'ScottHermanFitness' },
  'Bicep seated dumbbell curl': { id: 'nZkCoxZun0Y', seconds: 94, channel: 'David Duncan' },
  'Box Squat Jump': { id: 'kNIInK_Le8I', seconds: 62, channel: 'NASM' },
  // Isometric holds (2026-12-04). Lengths not checked yet (YouTube unreachable from the build machine), except where set.
  Plank: { id: 'OBT5cBlp5_s', channel: 'James White - Trainer' },
  'Side Plank': { id: 'Ujf5ELfqI7o', channel: 'Balance and Movement with Form Fit' },
  'Wall Sit': { id: 'JaZNYM3zAP0', channel: 'Well+Good' },
  'Glute Bridge Hold': { id: 'DxGF-77A7CQ', channel: 'Fitasamamabear' },
  'Split Squat Hold': { id: 'vTSYqeBRV9I', channel: 'OPEX Bristol' },
  'Dead Hang': { id: 'Uk2ggvbFNOI', channel: 'Renzu' },
  'Superman Hold': { id: 'g0Kr9Wd3CeQ', seconds: 16, channel: 'FIT.nl' },
  'Bicep Curl Hold': { id: 'Tgdcol6qJSk', channel: 'Respond Fitness' },
  'Lateral Raise Hold': { id: '290DPNfdW50', seconds: 14, channel: 'Pitt Strength and Conditioning' },
  'Push-up Hold': { id: '8JC7gOyW_Tk', channel: 'FITASTIC' },
  // Stretches (2026-12-04). Found and checked to be live via web search; lengths set where YouTube showed them.
  'Seated Hamstring Stretch': { id: '_Ivm4C53zBQ', seconds: 61, channel: 'Your House Fitness' },
  'Side-Lying Quad Stretch': { id: 'uRRwljV-Nlk', seconds: 44, channel: 'AskDoctorJo' },
  'Kneeling Hip Flexor Stretch': { id: 'K5EZ8ztNEcw', seconds: 40, channel: 'Rehab My Patient' },
  'Wall Calf Stretch': { id: 'YTYQo4WvJHA', channel: 'Travis Tarrant' },
  'Figure-Four Glute Stretch': { id: 'cgK1yy_xjeM', channel: 'Body Within, Inc' },
  'Elbows-Back Chest Stretch': { id: 'LDY2LiB8sxE', channel: 'Leap Fitness' },
  'Ball Chest Stretch': { id: '-xA7jP0imBk', channel: 'James Kohler' },
  'Cross-Body Shoulder Stretch': { id: 'q1QZ3h8HVtw', seconds: 54, channel: 'Live Lean TV Daily Exercises' },
  'Behind-Back Shoulder Stretch': { id: 'DYYvl2b8fxk', channel: 'T1 Triathlon' },
  'Overhead Reach Stretch': { id: '_JGWt2BDCl4', channel: 'Live Lean TV Daily Exercises' },
  'Standing Biceps Stretch': { id: 'JOLHu9rI2vY', channel: 'Lift Clinic' },
  'Kneeling Biceps and Wrist Stretch': { id: 'AxqumgNBTy8', channel: 'Live Lean TV Daily Exercises' },
  'Overhead Triceps Stretch': { id: 'o71LMT6ah48', channel: 'Blind Athletes Exercise' },
  'Triceps Side Stretch': { id: '51QTW2KUmdE', channel: 'Fitway - Workout Trainer' },
  "Child's Pose": { id: '_ZX_zTOBgp8', seconds: 16, channel: 'NASM' },
  'Cat-Cow Stretch': { id: 'KT6Fk7FWYfM', seconds: 12, channel: "Men's Health" },
  'Wall Lat Stretch': { id: 'Ca6cJdBeB0s', channel: 'Sears' },
  'Upper Back Stretch': { id: 'GuUwbgL3Xzw', channel: 'Body Basics' },
  'Lying Spinal Twist': { id: '1CorCS9-izg', seconds: 40, channel: 'Your House Fitness' },
  'Knees-to-Chest Stretch': { id: 'Sa4N-10V4_0', channel: 'Dr. Karen Thomas' },
  // Added 2026-12-02 with the Dexie v10 exercises.
  'Decline Bench Press': { id: 'IqXtJnai1ik', channel: 'Generation Iron' },
  'Machine Chest Press': { id: 'n1Dyy3De1Rc', channel: 'Travis Tarrant' },
  'Pec Deck': { id: '-DZXcuPi4vk', channel: 'Live Lean TV' },
  'Kettlebell Squat': { id: '3h1A9GfB07w', channel: 'Bodybuilding.com' },
  'Good Morning': { id: 'nWyx81AfTos', seconds: 15, channel: 'PureGym' },
  'Seated Calf Raise': { id: 'QCfQyNXEzS8', channel: 'MuscleWiki' },
  'Push Press': { id: 'HKx22sWywxc', channel: 'PureGym' },
  'Machine Shoulder Press': { id: 'yUPzAHvgx40', channel: 'Hammer Fitness' },
  'Cable Curl': { id: '16aEi1a68E0', channel: "Men's Health" },
  'Spider Curl': { id: '9Dd8iiEUs_Q', channel: 'PureGym' },
  'Bicep Bent Barbell Curl': { id: 'SDFZBaJcTsU', channel: 'Travis Tarrant' },
  'Bench Dip': { id: '0326dy_-CzM', channel: 'LIVESTRONG' },
  'Diamond Push-up': { id: 'K8bKxVcwjrk', seconds: 21, channel: 'PureGym' },
  'Rack Pull': { id: 'WkfOa33J-QM', channel: 'Live Lean TV' },
  'Chest-Supported Row': { id: 'f0bFCVXB8hc', channel: 'Travis Tarrant' },
};

export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/** A YouTube search for how to do an exercise, for exercises with no video. */
export const searchUrl = (name: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(`how to do ${name.trim()} exercise`)}`;

/** "2:05" */
export const formatLength = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/**
 * The video id in a YouTube link (watch?v=, youtu.be/, shorts/, embed/, live/, m. and music.
 * hosts), or undefined for anything else.
 */
export function youtubeId(url: string): string | undefined {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return undefined;
  }
  const host = u.hostname.replace(/^(www|m|music)\./, '');
  const ok = (id: string | null | undefined) => (id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : undefined);
  if (host === 'youtu.be') return ok(u.pathname.split('/')[1]);
  if (host !== 'youtube.com' && host !== 'youtube-nocookie.com') return undefined;
  if (u.pathname === '/watch') return ok(u.searchParams.get('v'));
  const m = u.pathname.match(/^\/(shorts|embed|live|v)\/([^/]+)/);
  return ok(m?.[2]);
}

/** YouTube's still for a video, shown until it's tapped. */
export const thumbnailUrl = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

/**
 * The in-app player: YouTube's privacy-enhanced (no cookies until play) embed, playing inline
 * on iPhone and looping so it can run while you copy the movement.
 */
export function embedUrl(id: string): string {
  const q = new URLSearchParams({ autoplay: '1', playsinline: '1', loop: '1', playlist: id, rel: '0', modestbranding: '1' });
  return `https://www.youtube-nocookie.com/embed/${id}?${q}`;
}

export type VideoLink =
  | { kind: 'own'; url: string; youtubeId?: string }
  | { kind: 'built-in'; url: string; youtubeId: string; video: ExerciseVideo }
  | { kind: 'search'; url: string };

/**
 * What the exercise page shows: the person's own link if they pasted one (played in the app when
 * it's a YouTube link), else the built-in video for its guide, else a YouTube search.
 */
export function videoFor(exercise: Pick<Exercise, 'id' | 'name' | 'videoUrl'>): VideoLink {
  if (exercise.videoUrl) {
    const id = youtubeId(exercise.videoUrl);
    return id ? { kind: 'own', url: exercise.videoUrl, youtubeId: id } : { kind: 'own', url: exercise.videoUrl };
  }
  const name = guideName(exercise);
  const video = name ? VIDEOS[name] : undefined;
  if (video) return { kind: 'built-in', url: watchUrl(video.id), youtubeId: video.id, video };
  return { kind: 'search', url: searchUrl(exercise.name) };
}
