/**
 * The photo at the top of the Home tab, which changes every Monday.
 *
 * All photos are public domain (U.S. military photos from Wikimedia Commons),
 * cropped to 4:3 at 960×720 and stored in `public/home-photos/`. Credit is shown
 * under the photo anyway, with a link to the original.
 */
export interface WeeklyPhoto {
  /** File name in `public/home-photos/`. */
  file: string;
  /** Describes the photo for screen readers. */
  alt: string;
  /** Who took it (shown under the photo). */
  credit: string;
  /** The original on Wikimedia Commons. */
  source: string;
}

export const WEEKLY_PHOTOS: WeeklyPhoto[] = [
  {
    file: 'cable-crossover.jpg',
    alt: 'Muscular man pulling cable handles on a crossover machine',
    credit: 'U.S. Air Force',
    source: 'https://commons.wikimedia.org/wiki/File:Bodybuilding_(16269706538).jpg',
  },
  {
    file: 'dumbbell-shoulder-press.jpg',
    alt: 'Man pressing two heavy dumbbells overhead with a spotter behind him',
    credit: 'Cpl. Jo Jones, U.S. Marine Corps',
    source: 'https://commons.wikimedia.org/wiki/File:USMC-090611-M-2360J-004.jpg',
  },
  {
    file: 'competition-bench-press.jpg',
    alt: 'Powerlifter bench pressing a loaded barbell in competition',
    credit: 'U.S. Marine Corps',
    source: 'https://commons.wikimedia.org/wiki/File:USMC-100320-M-1298M-132.jpg',
  },
  {
    file: 'plate-front-raise.jpg',
    alt: 'Tattooed man lifting a weight plate in the gym',
    credit: 'U.S. Marine Corps',
    source: 'https://commons.wikimedia.org/wiki/File:USMC-091103-M-5728E-040.jpg',
  },
  {
    file: 'bench-press-warm-up.jpg',
    alt: 'Powerlifter warming up on the bench press',
    credit: 'Cpl. Robert Reeves, U.S. Marine Corps',
    source: 'https://commons.wikimedia.org/wiki/File:Lexington_Marine_sets_powerlifting_world_records_130717-M-TJ655-124.jpg',
  },
  {
    file: 'barbell-curl.jpg',
    alt: 'Man doing barbell curls while a training partner watches',
    credit: 'MC2 Michael Russell, U.S. Navy',
    source:
      'https://commons.wikimedia.org/wiki/File:US_Navy_100301-N-7948R-017_Lance_Cpl._Kyle_Kenner,_right,_from_Arkansas,_lifts_weights_in_the_gym_aboard_the_amphibious_assault_ship_USS_Peleliu_(LHA_5).jpg',
  },
  {
    file: 'barbell-bench-press.jpg',
    alt: 'Man lowering a barbell on the bench press in a dim gym',
    credit: 'U.S. Department of Defense (DVIDS)',
    source: 'https://commons.wikimedia.org/wiki/File:Pumping_Iron_DVIDS872677.jpg',
  },
];

/** Monday weeks since Monday 5 January 1970, for a local day (YYYY-MM-DD). */
export function weekNumber(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  const days = Math.floor(Date.UTC(y, m - 1, d) / 86_400_000) - 4; // 1970-01-05 is day 4
  return Math.floor(days / 7);
}

/** This week's photo: the same all week, the next one in the list from Monday. */
export function photoForWeek(day: string, photos: WeeklyPhoto[] = WEEKLY_PHOTOS): WeeklyPhoto {
  const n = photos.length;
  return photos[((weekNumber(day) % n) + n) % n];
}

/** URL of a photo file, relative so it works under any GitHub Pages path. */
export function photoUrl(photo: WeeklyPhoto): string {
  return `./home-photos/${photo.file}`;
}
