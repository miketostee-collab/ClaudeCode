# Workout Tracker

A phone-first web app for logging your max set (heaviest weight and its reps) per exercise per day.
For each exercise you record one **max set**: the heaviest weight you lifted and how many reps. Pick an exercise, see last time's max set, and save today's. Weights default to kg.

The app opens on **Home**, a page of insights worked out on the phone from everything you've logged (nothing is sent anywhere): a photo of the day at the top (a gym photo that changes every day), a motivational message that fits where you are (a new personal best, a streak, a comeback after a break), a muscle progress map (the front and back body figures from the exercise pages, each muscle green if the exercises that mainly work it went up in weight over the last 2 weeks, yellow if the same, red if down and grey if not trained; when exercises disagree the least positive wins, holds and bodyweight exercises compare seconds or reps, stretches aren't counted), key numbers (sessions this week, weeks in a row, days trained in the last 30, new personal bests in the last 2 weeks, each with what it beat), your progress (each exercise's estimated one-rep max on its first vs latest day in the last 90 days, a chart of any exercise, and sessions per week for the last 8 weeks), and a focus for the next week (a session target a little above your recent average, the focus areas you've trained least in the last 2 weeks with exercises to pick, and a count per area). With nothing logged yet it explains what will appear and offers **Start your first workout**.

**Workouts** group the day's exercises: a toggle at the top switches between **Build new** and **Saved workouts**. Building one offers **Save this workout** (ticked by default), which lists it under Saved workouts to repeat later; a workout can also be saved or unsaved from its header (★), and **Remove from saved** takes it off the list. Workouts from before saving existed all count as saved, and repeats start unsaved so the list doesn't fill with copies. To build, pick one or more focus areas (Legs, Chest, Shoulders, Biceps, Triceps or Back; tap again to unpick) to get a shortlist of every exercise that trains any of them (the workout is named after them, e.g. "Chest + Triceps", unless you type your own name), tick today's (and add any from other muscle groups; the ⓘ on each row opens that exercise's guide and brings you back with your picks kept), or tap **Repeat** on a previous workout to copy its exercises with that day's max weight and reps pre-filled, fill in each one's max set, edit the workout during the day, and browse previous workouts. **Exercises** is also a reference guide: tap one to see start and finish photos, what it is, the muscles it works (with anterior and posterior anatomical figures shading the primary muscles red and the secondary ones lighter, and their anatomical names; figure artwork from react-native-body-highlighter, MIT), step-by-step how to do it, tips, a short (under 3 minute) YouTube how-to video that plays right on the page when you tap it (YouTube's privacy-enhanced player, loaded only on tap, with an **Open in YouTube** link too), and your last and best max set (105 built-in exercises, including 11 kettlebell ones, 10 isometric holds and 20 stretches, plus guides written for some custom ones, matched by name). Isometric holds (Plank, Side Plank, Wall Sit, Glute Bridge Hold, Split Squat Hold, Dead Hang, Superman Hold, Bicep Curl Hold, Lateral Raise Hold, Push-up Hold, and custom exercises with names like "plank", "hold" or "isometric") carry an **Isometric** tag, the Exercises tab has an **All / Isometric** filter, the workout builder has an **Isometric** toggle under the focus areas, and for them the second number is **Seconds held** instead of reps (stored in the reps field, shown as "0 kg × 45 s"). Stretches work the same way with a green **Stretch** tag, a **Stretch** option on the Exercises filter (**All / Isometric / Stretch**) and a **Stretch** toggle beside Isometric in the builder: 20 built-in stretches covering every muscle group (Seated Hamstring, Side-Lying Quad, Kneeling Hip Flexor, Wall Calf, Figure-Four Glute, Elbows-Back Chest, Ball Chest, Cross-Body Shoulder, Behind-Back Shoulder, Overhead Reach, Standing Biceps, Kneeling Biceps and Wrist, Overhead Triceps, Triceps Side, Child's Pose, Cat-Cow, Wall Lat, Upper Back, Lying Spinal Twist, Knees-to-Chest), plus custom exercises with names like "stretch", "yoga" or "mobility"; each stretch is also shortlisted under the muscle group it stretches. The builder's exercise lists are split into three sections: **Weight exercises**, **Isometric exercises** and **Stretch exercises** (so picking Legs shows leg lifts, leg holds and leg stretches under their own headings). Each row in the builder (and in **Edit workout**) has a small grid of 30 dots, 3 rows of 10, on the right: one dot per recent workout, newest top left reading across, filled where you logged that exercise in that workout (faint outlines where you don't have that many workouts yet), so you can see at a glance what you've been neglecting. Exercises without a built-in video get a YouTube search instead, and **Use my own video** lets you paste your own link for any exercise (synced). Workouts work for past days too: pick the day with the arrows or date on the Workout tab (or **Edit** on a previous workout). You can also step forward to a future day to plan a workout ahead: it shows as **Planned** (with exercise info and the weight calculator, but no logging until the day comes), appears in a **Planned** list at the top of **Previous**, and doesn't count towards Home insights, the frequency dots or charts. Quick log (a single exercise outside a workout) is no longer in the bottom menu; entries logged with it earlier still show on History, which can edit them or move them to another day. **History** opens with a bar chart of the selected exercise: weight (left axis) and reps (right axis) for each of the last 12 days logged, using the heaviest set of each day in your current unit. The weight axis starts just below your lowest weight (not at zero) so changes stand out, and the reps axis always starts at zero; tap a day to see its numbers. The same chart appears inside each exercise you open in a workout, showing that exercise's history up to the workout's day. An open exercise also has **Exercise info** (its guide, photos, muscles and video) and **Weight calculator** (opens with the weight you typed, in kg) links; the back button returns to the workout with anything you had typed still there. Above the weight and reps it shows your **Last note** for that exercise (the most recent note from an earlier session, with how long ago), so reminders like seat height or grip are in front of you. A stopwatch sits beside the **Workouts** heading: tap ▶ to start, ■ to stop (tap ▶ again to carry on) and ↺ to reset to 0:00. It shows minutes and seconds and keeps counting while the phone is locked, the app is closed or you're on another tab (it is kept on the phone, not synced).

It is a PWA: open it in your phone's browser and use **Add to Home Screen** to install it.
It then opens full screen and works offline. Data is kept on the phone (IndexedDB) and the app
works fully without an account. Optionally, **Settings > Sign in with Google** syncs it across
devices through Supabase once that is set up: see [SYNC_SETUP.md](SYNC_SETUP.md).
**Settings > Export backup** still saves a file copy.

The app uses one always-dark **Midnight Navy** theme (deep blue-slate with a cyan accent), whatever the phone's light or dark setting.

**Settings > Weight calculator** loads a 20 kg bar for you: type a total weight (or step it with − / + in 5 kg steps) and it draws the bar with the plates for each side, colour coded like the gym's plates (blue 20, yellow 15, green 10, grey 5, red 2.5 kg), using the fewest plates. It handles 20 to 200 kg; a weight it can't make exactly (not a 5 kg step) offers the nearest totals below and above, and a weight under the bar or over 200 kg gets a message. The last weight typed is remembered on the phone. It can also be opened from an exercise you are logging in a workout.

## Commands

```sh
npm install
npm run dev        # local dev server (add --host to open it from your phone on the same Wi-Fi)
npm test           # unit tests (Vitest, fake IndexedDB)
npm run typecheck  # TypeScript
npm run build      # production build to dist/
npm run preview    # serve the production build
```

`node scripts/make-icons.cjs` regenerates the PNG icons from `public/icon.svg` (needs Playwright).

## Structure

- `src/db.ts` – data model and all reads/writes (Dexie over IndexedDB): exercises, workouts, entries, change tracking, backup export/import.
- `src/sync.ts` – two-way sync engine (download, apply, merge duplicates, upload); `src/remote.ts` Supabase calls; `src/account.ts` Google sign-in and when to sync.
- `supabase/schema.sql` – server tables and row-level security.
- `src/prefs.ts` – per-device preferences (unit, last selected exercise) and formatting helpers.
- `src/plates.ts` – plate colours and which plates go on each side for a total (weight calculator on Settings, `screens/PlateCalculator.tsx`).
- `src/insights.ts` – the Home screen's numbers and suggestions (pure functions of the entries; `insights.test.ts`).
- `src/muscleTrend.ts` – the Home screen's muscle progress map: each diagram region's 2-week trend (`muscleTrend.test.ts`), drawn by `MuscleTrendMap` in `screens/MuscleDiagram.tsx`.
- `src/homePhoto.ts` – the Home screen's photo of the day: the list of photos in `public/home-photos/` and `photoForDay`, which picks one by day number (`homePhoto.test.ts`).
- `src/screens/` – Home (insights), Workout (today / previous), History, Exercises, Settings screens (plus the Quick log screen, no longer in the tab bar) plus shared picker/stepper.
- `public/sw.js` – hand-written service worker for offline use; `public/manifest.webmanifest` for install.

## Deploying

`.github/workflows/workout-tracker.yml` tests and builds on every push/PR touching this folder,
and deploys `dist/` to GitHub Pages from the default branch. Enable it once under
repo **Settings > Pages > Source: GitHub Actions**.

Exercise photos come from [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) (public domain, Unlicense).

How-to videos are links to YouTube (`src/exerciseVideos.ts`, one per guide, with channel and length); played with YouTube's privacy-enhanced embed (youtube-nocookie.com) only after you tap, so nothing loads from YouTube before that except the thumbnail. If one is taken down, swap its id there.
