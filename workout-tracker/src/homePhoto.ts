/**
 * The photo at the top of the Home tab, which changes every day.
 *
 * The photos are Mike's own picks, cropped to 4:3 and stored in
 * `public/home-photos/`. To add one, put the file there and an entry below
 * (`homePhoto.test.ts` checks they match).
 */
export interface HomePhoto {
  /** File name in `public/home-photos/`. */
  file: string;
  /** Describes the photo for screen readers. */
  alt: string;
}

export const HOME_PHOTOS: HomePhoto[] = [
  { file: 'day-01.jpg', alt: "Close-up of a muscular man's chest and abs in low light" },
  { file: 'day-02.jpg', alt: 'Muscular man doing a one-arm cable curl' },
  { file: 'day-03.jpg', alt: 'Muscular man doing a cable pushdown in a smoky gym' },
  { file: 'day-04.jpg', alt: 'Muscular man loading weight plates onto a rack' },
  { file: 'day-05.jpg', alt: 'Muscular man curling an EZ bar' },
  { file: 'day-06.jpg', alt: 'Bearded muscular man in a gym, side view' },
  { file: 'day-07.jpg', alt: 'Muscular man doing a cable chest fly' },
  { file: 'day-08.jpg', alt: 'Muscular man holding an EZ bar at his hips' },
  { file: 'day-09.jpg', alt: 'Muscular man curling a dumbbell with a grimace' },
  { file: 'day-10.jpg', alt: 'Muscular man curling a barbell, seen from behind' },
  { file: 'day-11.jpg', alt: 'Muscular man curling an EZ bar with red plates' },
  { file: 'day-12.jpg', alt: 'Muscular man hanging from a pull-up bar, seen from behind' },
  { file: 'day-13.jpg', alt: 'Muscular man pressing a kettlebell' },
  { file: 'day-14.jpg', alt: 'Muscular man holding a kettlebell in front of him' },
  { file: 'day-15.jpg', alt: "Muscular man swinging a kettlebell at arm's length" },
  { file: 'day-16.jpg', alt: 'Muscular man doing a one-arm kettlebell snatch' },
  { file: 'day-17.jpg', alt: 'Muscular man lifting two dumbbells in a cloud of chalk' },
  { file: 'day-18.jpg', alt: 'Muscular man curling a dumbbell, holding another at his side' },
  { file: 'day-19.jpg', alt: 'Muscular man curling a dumbbell in black and white' },
  { file: 'day-20.jpg', alt: 'Muscular man flexing both biceps' },
  { file: 'day-21.jpg', alt: 'Muscular man standing in a beam of light' },
  { file: 'day-22.jpg', alt: 'Muscular man posing with hands on hips' },
  { file: 'day-23.jpg', alt: 'Muscular man resting on a barbell in black and white' },
  { file: 'day-24.jpg', alt: 'Bald muscular man posing in smoke, black and white' },
];

/** Days since 1 January 1970 for a local day (YYYY-MM-DD). */
export function dayNumber(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

/** Today's photo: the same all day, the next one in the list tomorrow. */
export function photoForDay(day: string, photos: HomePhoto[] = HOME_PHOTOS): HomePhoto {
  const n = photos.length;
  return photos[((dayNumber(day) % n) + n) % n];
}

/** URL of a photo file, relative so it works under any GitHub Pages path. */
export function photoUrl(photo: HomePhoto): string {
  return `./home-photos/${photo.file}`;
}
