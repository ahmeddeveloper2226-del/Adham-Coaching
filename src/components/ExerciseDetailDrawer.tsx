import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Dumbbell, MessageSquareText, Save, X } from 'lucide-react';
import { Exercise, WorkoutDay } from '../data/workoutPlan';
import { resolveMachine } from '../lib/plan';
import { WeightLog } from '../hooks/useWorkoutProgress';
import { MachineVisual } from './MachineVisual';
import { ExerciseVideos } from './ExerciseVideos';
import { posterSrc } from '../data/gymMedia';

interface ExerciseDetailDrawerProps {
  exercise: Exercise | null;
  day: WorkoutDay | null;
  savedLog?: WeightLog;
  coachNote?: string;
  onSaveWeight: (exerciseId: string, weight: string, reps: string) => void;
  onClose: () => void;
}

export function ExerciseDetailDrawer({
  exercise,
  day,
  savedLog,
  coachNote,
  onSaveWeight,
  onClose,
}: ExerciseDetailDrawerProps) {
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (!exercise) return;
    setWeight(savedLog?.weight ?? '');
    setReps(savedLog?.reps ?? '');
    setJustSaved(false);
    // Only when another exercise opens or the log changes: a live plan edit
    // must not wipe what Ahmed is typing.
  }, [exercise?.id, savedLog]);

  useEffect(() => {
    if (!exercise) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exercise, onClose]);

  const machine = exercise ? resolveMachine(exercise) : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exercise) return;
    onSaveWeight(exercise.id, weight, reps);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1800);
  };

  return (
    <AnimatePresence>
      {exercise && day && machine && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exercise-detail-title"
        >
          {/* Scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#04070D]/80"
          />

          {/* Modal Panel (solid high-opacity surface, no backdrop-blur over WebGL) */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0B1221] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-800/90 px-6 py-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="font-semibold text-sky-400">
                    {day.titleAr}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-en">{day.titleEn}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-num">التمرين {exercise.order}</span>
                </div>
                <h2
                  id="exercise-detail-title"
                  className="mt-1 text-xl font-bold text-slate-50"
                >
                  {exercise.nameAr}
                </h2>
                <p className="font-en text-xs text-slate-400">
                  {exercise.nameEn}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق تفاصيل التمرين"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-[#0F182B] text-slate-300 transition-colors hover:border-slate-700 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="overflow-y-auto px-6 py-5">
              {machine.videos.length > 0 && (
                <motion.div
                  key={exercise.id}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                  <ExerciseVideos videos={machine.videos} title={exercise.nameAr} />
                </motion.div>
              )}

              {/* Machine picture (skipped when it is only the video's own poster) */}
              {!machine.videos.some((v) => posterSrc(v) === machine.image) && (
              <motion.div
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className={`min-h-[200px] w-full overflow-hidden rounded-xl border border-slate-800 ${
                  machine.videos.length > 0 ? 'mt-4' : ''
                }`}
              >
                <MachineVisual machine={machine} className="h-full w-full" />
              </motion.div>
              )}

              {coachNote?.trim() && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-sky-500/25 bg-sky-950/25 px-4 py-3 text-sm leading-relaxed text-slate-200">
                  <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                  <span className="whitespace-pre-line">
                    <span className="font-semibold text-sky-400">ملاحظة الكوتش: </span>
                    {coachNote}
                  </span>
                </div>
              )}

              {/* Sets & Warmup Metrics Row */}
              <div className="mt-5 grid grid-cols-3 divide-x divide-x-reverse divide-slate-800 rounded-xl border border-slate-800 bg-[#0E1729]">
                <div className="px-4 py-3 text-center">
                  <p className="text-xs text-slate-400">مجاميع التسخين</p>
                  <p className="font-num mt-1 text-xl font-bold text-slate-100">
                    {exercise.warmupSets}
                  </p>
                </div>
                <div className="px-4 py-3 text-center">
                  <p className="text-xs text-slate-400">المجاميع الفعلية</p>
                  <p className="font-num mt-1 text-xl font-bold text-sky-400">
                    {exercise.workingSets}
                  </p>
                </div>
                <div className="px-4 py-3 text-center">
                  <p className="text-xs text-slate-400">نظام الشدة</p>
                  <p className="mt-1 text-xs font-semibold leading-snug text-slate-100">
                    {exercise.intensityNoteAr}
                  </p>
                </div>
              </div>

              {/* Machine Target & Coaching Cues */}
              <div className="mt-5 space-y-3 border-t border-slate-800/80 pt-4 text-sm">
                {machine.targetMusclesAr && (
                <div className="flex items-start gap-2.5">
                  <Dumbbell
                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
                    strokeWidth={1.8}
                  />
                  <div>
                    <span className="font-semibold text-slate-200">
                      العضلات المستهدفة:{' '}
                    </span>
                    <span className="text-slate-400">
                      {machine.targetMusclesAr}
                    </span>
                  </div>
                </div>
                )}
                {machine.setupCueAr && (
                <div>
                  <p className="text-xs font-semibold text-sky-400">
                    ضبط الجهاز{machine.stationTypeAr && ` (${machine.stationTypeAr})`}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">
                    {machine.setupCueAr}
                  </p>
                </div>
                )}
                {machine.executionCueAr && (
                <div>
                  <p className="text-xs font-semibold text-sky-400">
                    طريقة الأداء الصحيحة
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">
                    {machine.executionCueAr}
                  </p>
                </div>
                )}
              </div>

              {/* Personal Weight & Reps Log */}
              <form
                onSubmit={handleSubmit}
                className="mt-5 border-t border-slate-800/80 pt-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-100">
                    تسجيل آخر وزن لأحمد
                  </h3>
                  {savedLog?.updatedAt && (
                    <span className="text-xs text-slate-400">
                      آخر تحديث: {savedLog.updatedAt}
                    </span>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label className="block">
                    <span className="mb-1 block text-xs text-slate-400">
                      الوزن (كجم)
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      placeholder="مثال: 60"
                      className="font-num h-10 w-full rounded-lg border border-slate-700 bg-[#070B14] px-3 text-sm text-slate-100 placeholder:text-slate-600 focus:border-sky-400 focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1 block text-xs text-slate-400">
                      التكرارات
                    </span>
                    <input
                      type="text"
                      value={reps}
                      onChange={(e) => setReps(e.target.value)}
                      placeholder="مثال: 10 - 12"
                      className="font-num h-10 w-full rounded-lg border border-slate-700 bg-[#070B14] px-3 text-sm text-slate-100 placeholder:text-slate-600 focus:border-sky-400 focus:outline-none"
                    />
                  </label>

                  <div className="flex items-end">
                    <motion.button
                      type="submit"
                      whileTap={{ scale: 0.96 }}
                      className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-sky-500 focus-visible:outline-2 focus-visible:outline-sky-300 whitespace-nowrap shrink-0"
                    >
                      {justSaved ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span>تم الحفظ</span>
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4" />
                          <span>حفظ الوزن</span>
                        </>
                      )}
                    </motion.button>
                  </div>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
