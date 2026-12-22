import {
  Exercise,
  MACHINE_CATALOG,
  MachineAsset,
  MachineVariant,
  WORKOUT_DAYS,
  WorkoutDay,
} from '../data/workoutPlan';
import { GYM_IMAGES, GYM_MEDIA, VIDEO_LIBRARY, posterSrc } from '../data/gymMedia';

// Shared by the training site and the admin panel (keep both copies identical).
// The live plan is the Firestore document program/plan; the plan bundled in
// data/workoutPlan.ts is the starting point until the coach publishes an edit.

export interface SiteTexts {
  brand: string;
  heroTitle: string;
  system: string;
  split: string;
  tableTitle: string;
  tableSubtitle: string;
  footer: string;
}

export interface Plan {
  days: WorkoutDay[];
  texts: SiteTexts;
  /** 0 = never edited; goes up by one on every publish. */
  version: number;
}

export const DEFAULT_TEXTS: SiteTexts = {
  brand: 'برنامج أحمد التدريبي',
  heroTitle: 'دورة التدريب الأسبوعية الكاملة',
  system: 'النظام: 7 أيام متكررة',
  split: '6 أيام تدريب / يومان استشفاء',
  tableTitle: 'جدول التمرين الأسبوعي',
  tableSubtitle:
    'اضغط على أي تمرين لعرض صورة الجهاز المستخدم وتفاصيل الأداء وتسجيل الوزن',
  footer: 'برنامج تدريب مخصص للاعب أحمد — محفوظ تلقائياً على جهازك',
};

export const DEFAULT_PLAN: Plan = { days: WORKOUT_DAYS, texts: DEFAULT_TEXTS, version: 0 };

/** Bundled photos, referenced from Firestore as "builtin:<key>". */
export const BUILTIN_IMAGES: Record<string, string> = {
  chest_press: MACHINE_CATALOG.incline_chest_press.image,
  lat_pulldown: MACHINE_CATALOG.lat_pulldown.image,
  pec_deck: MACHINE_CATALOG.pec_deck_fly.image,
  leg_press: MACHINE_CATALOG.leg_press.image,
  preacher: MACHINE_CATALOG.wrist_curl.image,
  tbar: MACHINE_CATALOG.tbar_row.image,
  ...Object.fromEntries(Object.entries(GYM_IMAGES).map(([k, src]) => [`gym_${k}`, src])),
};

const str = (v: unknown, fallback = '') => (typeof v === 'string' ? v : fallback);
const count = (v: unknown) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.min(99, Math.max(0, n)) : 0;
};

const CUSTOM_FIELDS = [
  'nameAr',
  'nameEn',
  'image',
  'stationTypeAr',
  'targetMusclesAr',
  'setupCueAr',
  'executionCueAr',
] as const;

function normalizeExercise(raw: unknown, index: number): Exercise | null {
  const e = (raw ?? {}) as Record<string, unknown>;
  if (typeof e.id !== 'string' || !e.id) return null;
  const rawCustom = (e.custom ?? {}) as Record<string, unknown>;
  const custom: NonNullable<Exercise['custom']> = {};
  for (const key of CUSTOM_FIELDS) {
    if (typeof rawCustom[key] === 'string') custom[key] = rawCustom[key] as string;
  }
  if (Array.isArray(rawCustom.videos)) {
    custom.videos = rawCustom.videos.filter((v): v is string => VIDEO_LIBRARY.includes(v));
  }
  return {
    id: e.id,
    order: index + 1,
    nameAr: str(e.nameAr),
    nameEn: str(e.nameEn),
    warmupSets: count(e.warmupSets),
    workingSets: count(e.workingSets),
    intensityNoteAr: str(e.intensityNoteAr),
    machineId: (str(e.machineId) in MACHINE_CATALOG
      ? e.machineId
      : 'incline_chest_press') as MachineVariant,
    ...(Object.keys(custom).length ? { custom } : {}),
  };
}

/** Turns whatever is stored in Firestore into a plan the UI can always render. */
export function normalizePlan(data: Record<string, unknown> | undefined): Plan {
  if (!data) return DEFAULT_PLAN;
  const days: WorkoutDay[] = [];
  for (const raw of Array.isArray(data.days) ? data.days : []) {
    const d = (raw ?? {}) as Record<string, unknown>;
    const dayNumber = Number(d.dayNumber);
    if (!Number.isInteger(dayNumber) || days.some((x) => x.dayNumber === dayNumber)) continue;
    days.push({
      dayNumber,
      titleAr: str(d.titleAr),
      titleEn: str(d.titleEn),
      splitLabelAr: str(d.splitLabelAr),
      isRestDay: Boolean(d.isRestDay),
      restDescriptionAr: str(d.restDescriptionAr),
      exercises: (Array.isArray(d.exercises) ? d.exercises : [])
        .map(normalizeExercise)
        .filter((e): e is Exercise => e !== null)
        .map((e, i) => ({ ...e, order: i + 1 })),
    });
  }
  const rawTexts = (data.texts ?? {}) as Record<string, unknown>;
  const texts = { ...DEFAULT_TEXTS };
  for (const key of Object.keys(texts) as Array<keyof SiteTexts>) {
    texts[key] = str(rawTexts[key], DEFAULT_TEXTS[key]);
  }
  return {
    days: days.length ? days : WORKOUT_DAYS,
    texts,
    version: Number(data.version) || 0,
  };
}

/** The plan repeats through the month, whatever number of days it has. */
export function workoutForDay(days: WorkoutDay[], dayOfMonth: number): WorkoutDay {
  return days[(dayOfMonth - 1) % days.length];
}

/** Media + cues for an exercise: gym media first, then the coach's edits. */
export function resolveMachine(exercise: Exercise): MachineAsset & { videos: string[] } {
  const base = MACHINE_CATALOG[exercise.machineId];
  const gym = GYM_MEDIA[exercise.machineId];
  const picture = gym?.videos?.[0] ?? gym?.photo;
  return {
    ...base,
    image: picture ? posterSrc(picture) : base.image,
    ...exercise.custom,
    videos: exercise.custom?.videos ?? gym?.videos ?? [],
  };
}

/** The Arms day keeps its Arabic short label on the calendar squares. */
export function shortDayLabel(day: WorkoutDay): { text: string; english: boolean } {
  if (day.titleEn === 'Arms') return { text: 'دراع', english: false };
  return day.titleEn ? { text: day.titleEn, english: true } : { text: day.titleAr, english: false };
}
