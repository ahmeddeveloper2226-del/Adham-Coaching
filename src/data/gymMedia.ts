import { MachineVariant } from './workoutPlan';

// Real photos and videos from the gym. The files live in the training site's
// public/gym folder; the admin panel loads them from there (see vite.config.ts).
const file = (name: string) => `${__MEDIA_BASE__}gym/${name}`;

interface GymMedia {
  /** File names without extension; <name>.mp4 has a matching <name>.jpg poster. */
  videos?: string[];
  /** Photo name, when there is no video. */
  photo?: string;
  /** Vertical position to keep in view when the tall picture is cropped. */
  focus: string;
}

export const GYM_MEDIA: Partial<Record<MachineVariant, GymMedia>> = {
  incline_chest_press: { videos: ['incline_chest_press'], focus: '49%' },
  flat_chest_press: { videos: ['flat_chest_press'], focus: '45%' },
  cable_y_raise: { videos: ['cable_y_raise'], focus: '45%' },
  cable_pushdown: { videos: ['cable_pushdown'], focus: '45%' },
  pec_deck_fly: { videos: ['pec_deck_fly'], focus: '45%' },
  dumbbell_lateral: { videos: ['dumbbell_lateral'], focus: '33%' },
  shoulder_press_machine: { videos: ['shoulder_press_machine'], focus: '63%' },
  lat_pulldown: { videos: ['lat_pulldown'], focus: '45%' },
  seated_row: { videos: ['seated_row'], focus: '51%' },
  preacher_curl: { videos: ['preacher_curl'], focus: '60%' },
  incline_dumbbell_curl: {
    videos: ['incline_dumbbell_curl', 'incline_dumbbell_curl_2'],
    focus: '38%',
  },
  reverse_curl: { videos: ['reverse_curl'], focus: '21%' },
  hammer_curl: { videos: ['hammer_curl'], focus: '26%' },
  wrist_curl: { videos: ['wrist_curl'], focus: '18%' },
  tbar_row: { videos: ['tbar_row'], focus: '65%' },
  leg_press: { photo: 'leg_press', focus: '45%' },
  leg_curl: { photo: 'leg_curl', focus: '60%' },
  leg_extension: { photo: 'leg_extension', focus: '52%' },
  hip_adduction: { photo: 'hip_adduction', focus: '73%' },
};

export const videoSrc = (name: string) => file(`${name}.mp4`);
export const posterSrc = (name: string) => file(`${name}.jpg`);

const entries = Object.values(GYM_MEDIA);

/** Every video the coach can attach to an exercise. */
export const VIDEO_LIBRARY = entries.flatMap((m) => m.videos ?? []);

/** Gym pictures by name (video posters and photos). */
export const GYM_IMAGES: Record<string, string> = Object.fromEntries(
  entries.flatMap((m) => m.videos ?? [m.photo!]).map((name) => [name, posterSrc(name)]),
);

/** object-position per picture, so the crop keeps the movement in view. */
export const IMAGE_FOCUS: Record<string, string> = Object.fromEntries(
  entries.flatMap((m) =>
    (m.videos ?? [m.photo!]).map((name) => [posterSrc(name), `50% ${m.focus}`]),
  ),
);
