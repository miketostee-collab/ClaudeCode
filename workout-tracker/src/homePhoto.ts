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
  { file: 'photo-01.jpg', alt: 'Muscular man curling a heavy dumbbell' },
  { file: 'photo-02.jpg', alt: 'Muscular man holding a dumbbell at his side' },
  { file: 'photo-03.jpg', alt: 'Muscular man curling a barbell, seen from behind' },
  { file: 'photo-04.jpg', alt: 'Muscular man holding two dumbbells in a dark gym' },
  { file: 'photo-05.jpg', alt: 'Muscular man lifting two dumbbells in a cloud of chalk' },
  { file: 'photo-06.jpg', alt: 'Muscular man carrying weight plates through a gym' },
  { file: 'photo-07.jpg', alt: 'Muscular man doing a cable curl' },
  { file: 'photo-08.jpg', alt: 'Man deadlifting a barbell in a gym' },
  { file: 'photo-09.jpg', alt: 'Muscular man doing dumbbell curls' },
  { file: 'photo-10.jpg', alt: 'Muscular man posing with hands on hips' },
  { file: 'photo-11.jpg', alt: 'Muscular man standing in a beam of light' },
  { file: 'photo-12.jpg', alt: 'Muscular man flexing both biceps' },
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
