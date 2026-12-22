import { useCallback, useEffect, useRef, useState } from 'react';
import {
  GoogleAuthProvider,
  User,
  linkWithPopup,
  onAuthStateChanged,
  signInAnonymously,
  signInWithCredential,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';

export interface WeightLog {
  weight: string;
  reps: string;
  updatedAt: string;
  /** epoch ms, used to pick the newest log when two devices are merged */
  ts?: number;
}

export interface ProgressState {
  completedDays: Record<string, boolean>;
  completedExercises: Record<string, string[]>;
  exerciseWeights: Record<string, WeightLog>;
}

export type SyncStatus = 'local' | 'connecting' | 'syncing' | 'synced' | 'error';

export interface AccountInfo {
  user: User | null;
  isGoogle: boolean;
  syncStatus: SyncStatus;
  busy: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutGoogle: () => Promise<void>;
  clearError: () => void;
}

const STORAGE_KEY = 'ahmed_adham_coaching_progress_v2';
export const TRAINING_DAYS_PER_MONTH = 30;

const DEFAULT_STATE: ProgressState = {
  completedDays: {},
  completedExercises: {},
  exerciseWeights: {},
};

function normalize(parsed: Partial<ProgressState> | undefined | null): ProgressState {
  return {
    completedDays: parsed?.completedDays ?? {},
    completedExercises: parsed?.completedExercises ?? {},
    exerciseWeights: parsed?.exerciseWeights ?? {},
  };
}

function readInitialState(): ProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return normalize(JSON.parse(raw) as Partial<ProgressState>);
  } catch {
    return DEFAULT_STATE;
  }
}

/** Key-order independent JSON so local and Firestore copies compare equal. */
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    return `{${Object.keys(obj)
      .filter((k) => obj[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canonical(obj[k])}`)
      .join(',')}}`;
  }
  return JSON.stringify(value);
}

/** Union of two progress copies: nothing finished on either device is lost. */
function mergeProgress(remote: ProgressState, local: ProgressState): ProgressState {
  const completedDays: Record<string, boolean> = { ...remote.completedDays };
  for (const [k, v] of Object.entries(local.completedDays)) {
    completedDays[k] = Boolean(v || completedDays[k]);
  }

  const completedExercises: Record<string, string[]> = { ...remote.completedExercises };
  for (const [k, list] of Object.entries(local.completedExercises)) {
    completedExercises[k] = Array.from(new Set([...(completedExercises[k] ?? []), ...list]));
  }

  const exerciseWeights: Record<string, WeightLog> = { ...remote.exerciseWeights };
  for (const [k, log] of Object.entries(local.exerciseWeights)) {
    const other = exerciseWeights[k];
    if (!other || (log.ts ?? 0) > (other.ts ?? 0)) exerciseWeights[k] = log;
  }

  return { completedDays, completedExercises, exerciseWeights };
}

function friendlyAuthError(code: string | undefined): string {
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return '';
    case 'auth/popup-blocked':
      return 'المتصفح منع نافذة تسجيل الدخول — اسمح بالنوافذ المنبثقة وحاول مرة أخرى';
    case 'auth/unauthorized-domain':
      return 'هذا الرابط غير مُضاف في إعدادات Firebase (Authorized domains)';
    case 'auth/network-request-failed':
      return 'لا يوجد اتصال بالإنترنت';
    default:
      return 'تعذّر تسجيل الدخول، حاول مرة أخرى';
  }
}

export function formatTrainingDayKey(
  trainingMonth: number,
  dayNumber: number,
): string {
  return `m${trainingMonth}-d${dayNumber}`;
}

export function getTrainingMonthName(monthNumber: number): string {
  const ordinals: Record<number, string> = {
    1: 'الشهر الأول',
    2: 'الشهر الثاني',
    3: 'الشهر الثالث',
    4: 'الشهر الرابع',
    5: 'الشهر الخامس',
    6: 'الشهر السادس',
    7: 'الشهر السابع',
    8: 'الشهر الثامن',
    9: 'الشهر التاسع',
    10: 'الشهر العاشر',
    11: 'الشهر الحادي عشر',
    12: 'الشهر الثاني عشر',
  };
  return ordinals[monthNumber] ?? `الشهر ${monthNumber}`;
}

export function findNextTrainingTarget(
  completedDays: Record<string, boolean>,
): { month: number; day: number } {
  for (let m = 1; m <= 24; m++) {
    for (let d = 1; d <= TRAINING_DAYS_PER_MONTH; d++) {
      const key = formatTrainingDayKey(m, d);
      if (!completedDays[key]) {
        return { month: m, day: d };
      }
    }
  }
  return { month: 1, day: 1 };
}

export function useWorkoutProgress() {
  const [state, setState] = useState<ProgressState>(readInitialState);
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('connecting');
  const [profileTick, setProfileTick] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;
  const initialSyncDone = useRef(false);
  const lastSynced = useRef('');

  // 1. Every visitor gets a silent anonymous account so progress reaches the
  //    coach; Google sign-in is optional and links to that same account.
  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) {
        signInAnonymously(auth).catch(() => setSyncStatus('local'));
      }
    });
  }, []);

  // 2. Live two-way sync with trainees/{uid}.
  useEffect(() => {
    if (!user) return;
    initialSyncDone.current = false;
    lastSynced.current = '';
    setSyncStatus('connecting');

    const ref = doc(db, 'trainees', user.uid);
    return onSnapshot(
      ref,
      { includeMetadataChanges: true },
      (snap) => {
        if (snap.metadata.hasPendingWrites) return;
        const remote = snap.exists() ? normalize(snap.data() as Partial<ProgressState>) : null;

        if (!initialSyncDone.current) {
          // Wait for the server copy (not a possibly stale cache) before merging.
          if (snap.metadata.fromCache && navigator.onLine) return;
          initialSyncDone.current = true;
          lastSynced.current = remote ? canonical(remote) : '';
          const merged = remote ? mergeProgress(remote, stateRef.current) : stateRef.current;
          // Always a new object, so the write effect runs and uploads if needed.
          setState({ ...merged });
          if (remote && canonical(merged) === lastSynced.current) setSyncStatus('synced');
          return;
        }

        if (!remote) return;
        const remoteJson = canonical(remote);
        if (remoteJson === lastSynced.current) return;
        // A change made on another device.
        lastSynced.current = remoteJson;
        setState(remote);
        setSyncStatus('synced');
      },
      () => setSyncStatus('error'),
    );
  }, [user?.uid]);

  // 3. Persist locally at once, and to Firestore shortly after.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }

    const current = auth.currentUser;
    if (!current || !initialSyncDone.current) return;
    const json = canonical(state);
    if (json === lastSynced.current && profileTick === 0) {
      setSyncStatus('synced');
      return;
    }

    setSyncStatus('syncing');
    const timer = window.setTimeout(() => {
      lastSynced.current = json;
      setDoc(doc(db, 'trainees', current.uid), {
        completedDays: state.completedDays,
        completedExercises: state.completedExercises,
        exerciseWeights: state.exerciseWeights,
        displayName: current.displayName ?? null,
        email: current.email ?? null,
        photoURL: current.photoURL ?? null,
        isAnonymous: current.isAnonymous,
        updatedAt: serverTimestamp(),
      })
        .then(() => {
          setSyncStatus('synced');
          if (profileTick !== 0) setProfileTick(0);
        })
        .catch(() => setSyncStatus('error'));
    }, 650);
    return () => window.clearTimeout(timer);
  }, [state, user, profileTick]);

  const signInWithGoogle = useCallback(async () => {
    setError(null);
    setBusy(true);
    const current = auth.currentUser;
    try {
      if (current && current.isAnonymous) {
        // Same uid, so everything already logged on this device stays attached.
        await linkWithPopup(current, googleProvider);
        await current.reload();
        setUser(auth.currentUser);
        setProfileTick((t) => t + 1);
      } else {
        await signInWithPopup(auth, googleProvider);
      }
    } catch (e) {
      const err = e as { code?: string };
      if (err.code === 'auth/credential-already-in-use' && current) {
        // This Google account already holds progress from another phone:
        // switch to it; the local log is merged in on the first sync.
        const cred = GoogleAuthProvider.credentialFromError(e as never);
        if (cred) {
          try {
            await deleteDoc(doc(db, 'trainees', current.uid)).catch(() => {});
            await signInWithCredential(auth, cred);
          } catch (inner) {
            setError(friendlyAuthError((inner as { code?: string }).code));
          }
        }
      } else {
        const msg = friendlyAuthError(err.code);
        if (msg) setError(msg);
      }
    } finally {
      setBusy(false);
    }
  }, []);

  const signOutGoogle = useCallback(async () => {
    setBusy(true);
    try {
      await signOut(auth);
    } finally {
      setBusy(false);
    }
  }, []);

  const toggleDayComplete = useCallback((dateKey: string) => {
    setState((prev) => {
      const nextCompleted = !prev.completedDays[dateKey];
      return {
        ...prev,
        completedDays: {
          ...prev.completedDays,
          [dateKey]: nextCompleted,
        },
      };
    });
  }, []);

  const toggleExerciseComplete = useCallback(
    (dateKey: string, exerciseId: string, dayExerciseIds: string[]) => {
      setState((prev) => {
        const currentList = prev.completedExercises[dateKey] ?? [];
        const exists = currentList.includes(exerciseId);
        const nextList = exists
          ? currentList.filter((id) => id !== exerciseId)
          : [...currentList, exerciseId];

        // Ids of exercises the coach has since removed must not count
        const allDone =
          dayExerciseIds.length > 0 &&
          dayExerciseIds.every((id) => nextList.includes(id));

        return {
          ...prev,
          completedExercises: {
            ...prev.completedExercises,
            [dateKey]: nextList,
          },
          completedDays: {
            ...prev.completedDays,
            [dateKey]: allDone
              ? true
              : exists
                ? false
                : Boolean(prev.completedDays[dateKey]),
          },
        };
      });
    },
    [],
  );

  const saveExerciseWeight = useCallback(
    (exerciseId: string, weight: string, reps: string) => {
      setState((prev) => ({
        ...prev,
        exerciseWeights: {
          ...prev.exerciseWeights,
          [exerciseId]: {
            weight: weight.trim(),
            reps: reps.trim(),
            updatedAt: new Date().toLocaleDateString('ar-EG'),
            ts: Date.now(),
          },
        },
      }));
    },
    [],
  );

  const account: AccountInfo = {
    user,
    isGoogle: Boolean(user && !user.isAnonymous),
    syncStatus: user ? syncStatus : 'local',
    busy,
    error,
    signInWithGoogle,
    signOutGoogle,
    clearError: () => setError(null),
  };

  return {
    state,
    account,
    toggleDayComplete,
    toggleExerciseComplete,
    saveExerciseWeight,
  };
}
