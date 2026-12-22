import { useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BedDouble,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Dumbbell,
  Maximize2,
  Play,
  MessageSquareText,
} from 'lucide-react';
import { CoachNotes } from '../hooks/useCoachNotes';
import {
  Exercise,
  WorkoutDay,
} from '../data/workoutPlan';
import { resolveMachine, shortDayLabel, workoutForDay } from '../lib/plan';
import { usePlan } from '../hooks/usePlan';
import {
  ProgressState,
  TRAINING_DAYS_PER_MONTH,
  formatTrainingDayKey,
  getTrainingMonthName,
} from '../hooks/useWorkoutProgress';
import { MachineVisual } from './MachineVisual';

interface MonthlyCalendarViewProps {
  trainingMonth: number;
  selectedDayNumber: number;
  activeTarget: { month: number; day: number };
  progress: ProgressState;
  coachNotes: CoachNotes;
  onChangeMonth: (delta: number) => void;
  onJumpToActiveDay: () => void;
  onSelectDay: (dayNumber: number) => void;
  onToggleDayComplete: (dateKey: string) => void;
  onToggleExerciseComplete: (
    dateKey: string,
    exerciseId: string,
    dayExerciseIds: string[],
  ) => void;
  onOpenExerciseDetail: (exercise: Exercise, day: WorkoutDay) => void;
}

export function MonthlyCalendarView({
  trainingMonth,
  selectedDayNumber,
  activeTarget,
  progress,
  coachNotes,
  onChangeMonth,
  onJumpToActiveDay,
  onSelectDay,
  onToggleDayComplete,
  onToggleExerciseComplete,
  onOpenExerciseDetail,
}: MonthlyCalendarViewProps) {
  const { days } = usePlan();
  const sessionSectionRef = useRef<HTMLDivElement | null>(null);

  const daysArray = useMemo(
    () => Array.from({ length: TRAINING_DAYS_PER_MONTH }, (_, i) => i + 1),
    [],
  );

  const safeSelectedDay = Math.min(
    Math.max(1, selectedDayNumber),
    TRAINING_DAYS_PER_MONTH,
  );
  const selectedDateKey = formatTrainingDayKey(trainingMonth, safeSelectedDay);
  const selectedWorkout = workoutForDay(days, safeSelectedDay);
  const isSelectedDayDone = Boolean(progress.completedDays[selectedDateKey]);
  const completedIdsForDay =
    progress.completedExercises[selectedDateKey] ?? [];

  const completedTrainingCount = useMemo(() => {
    let count = 0;
    for (let d = 1; d <= TRAINING_DAYS_PER_MONTH; d++) {
      const key = formatTrainingDayKey(trainingMonth, d);
      if (progress.completedDays[key]) count += 1;
    }
    return count;
  }, [trainingMonth, progress.completedDays]);

  const handleSquareClick = (dayNum: number) => {
    onSelectDay(dayNum);
    if (window.innerWidth < 1024) {
      window.setTimeout(() => {
        sessionSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 60);
    }
  };

  const monthTitle = getTrainingMonthName(trainingMonth);

  return (
    <section className="space-y-6" aria-label="أيام شهر التدريب">
      {/* Month Header & Adherence Summary */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-800/90 bg-[#0B1221]/86 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-50 sm:text-2xl">
            {monthTitle} — خطة الـ{' '}
            <span className="font-num">{TRAINING_DAYS_PER_MONTH}</span> يوم
          </h1>
          <p className="mt-0.5 text-sm text-slate-400">
            يبدأ الشهر من اليوم الأول ويتكرر جدول التمرين تلقائياً · الإنجاز:{' '}
            <span className="font-num font-semibold text-emerald-400">
              {completedTrainingCount}/{TRAINING_DAYS_PER_MONTH}
            </span>{' '}
            يوم
          </p>
          <div className="mt-2.5 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-800/80">
            <motion.div
              className="h-full rounded-full bg-gradient-to-l from-emerald-400 to-sky-500"
              initial={false}
              animate={{
                width: `${(completedTrainingCount / TRAINING_DAYS_PER_MONTH) * 100}%`,
              }}
              transition={{ type: 'spring', stiffness: 120, damping: 22 }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeMonth(-1)}
            disabled={trainingMonth <= 1}
            aria-label="الشهر التدريبي السابق"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-[#070B14] text-slate-300 transition-colors hover:border-slate-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onJumpToActiveDay}
            className="h-10 rounded-lg border border-slate-800 bg-[#070B14] px-4 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-500/50 hover:text-sky-300 whitespace-nowrap shrink-0"
          >
            اليوم التالي للتدريب
          </button>

          <button
            type="button"
            onClick={() => onChangeMonth(1)}
            aria-label="الشهر التدريبي التالي"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-[#070B14] text-slate-300 transition-colors hover:border-slate-700 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Split: Month Squares Grid + Selected Day Workouts with Machine Photos */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
        {/* Squares Grid of Personal Training Month Days (1 -> 30) */}
        <div className="rounded-xl border border-slate-800/90 bg-[#0B1221]/86 p-4 sm:p-5 xl:col-span-5">
          <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h2 className="text-sm font-bold text-slate-100">
              أيام {monthTitle} (من اليوم <span className="font-num">1</span>{' '}
              إلى <span className="font-num">{TRAINING_DAYS_PER_MONTH}</span>)
            </h2>
            <span className="text-xs text-slate-400">اضغط على أي يوم</span>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 xl:grid-cols-5">
            {daysArray.map((dayNum, squareIndex) => {
              const workout = workoutForDay(days, dayNum);
              const dateKey = formatTrainingDayKey(trainingMonth, dayNum);
              const isCompleted = Boolean(progress.completedDays[dateKey]);
              const isSelected = dayNum === safeSelectedDay;
              const isNextTarget =
                trainingMonth === activeTarget.month &&
                dayNum === activeTarget.day;

              const shortLabel = shortDayLabel(workout);

              return (
                <motion.button
                  key={`${trainingMonth}-${dayNum}`}
                  type="button"
                  initial={{ opacity: 0, scale: 0.85, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{
                    duration: 0.32,
                    delay: squareIndex * 0.012,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onClick={() => handleSquareClick(dayNum)}
                  aria-pressed={isSelected}
                  aria-label={`اليوم ${dayNum} في ${monthTitle}: ${workout.titleAr} ${workout.titleEn}${
                    isCompleted ? ' - مكتمل' : ''
                  }`}
                  className={`group relative flex aspect-square flex-col justify-between rounded-xl border p-2 text-right transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-sky-400 ${
                    isSelected
                      ? 'border-sky-500 bg-sky-950/60 shadow-[0_0_0_1px_rgba(56,189,248,0.45)]'
                      : isCompleted
                        ? 'border-emerald-600/50 bg-emerald-950/25 hover:border-emerald-500'
                        : workout.isRestDay
                          ? 'border-slate-800/80 bg-[#080D18] hover:border-slate-700'
                          : 'border-slate-800 bg-[#0E172A] hover:border-sky-500/50 hover:bg-[#132038]'
                  }`}
                >
                  {isNextTarget && !isCompleted && !isSelected && (
                    <span className="next-ring" aria-hidden="true" />
                  )}
                  {coachNotes.dateNotes[dateKey]?.trim() && (
                    <span
                      className="absolute bottom-1.5 left-1.5 h-1.5 w-1.5 rounded-full bg-sky-400"
                      aria-hidden="true"
                    />
                  )}
                  <div className="flex items-start justify-between gap-1">
                    <span
                      className={`font-num text-sm font-bold ${
                        isSelected
                          ? 'text-sky-300'
                          : isNextTarget
                            ? 'text-sky-400'
                            : 'text-slate-100'
                      }`}
                    >
                      {dayNum}
                    </span>

                    {isCompleted ? (
                      <motion.span
                        initial={{ scale: 0, rotate: -45 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 520, damping: 18 }}
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      </motion.span>
                    ) : workout.isRestDay ? (
                      <BedDouble className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    ) : null}
                  </div>

                  <div className="min-w-0">
                    {isNextTarget && !isCompleted && (
                      <span className="block text-[10px] font-bold text-sky-400">
                        التالي
                      </span>
                    )}
                    <span
                      className={`block truncate text-[11px] font-semibold ${
                        workout.isRestDay
                          ? 'text-slate-500'
                          : isSelected
                            ? 'text-slate-100'
                            : 'text-slate-300'
                      } ${shortLabel.english ? 'font-en' : ''}`}
                    >
                      {shortLabel.text}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Unboxed legend */}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm border border-sky-500 bg-sky-950/60" />
              اليوم المحدد
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm border border-emerald-500 bg-emerald-950/40" />
              تمرين مكتمل
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm border border-slate-700 bg-[#080D18]" />
              يوم راحة (Rest)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
              ملاحظة من الكوتش
            </span>
          </div>
        </div>

        {/* Selected Day Workout + Machine Pictures */}
        <div
          ref={sessionSectionRef}
          className="rounded-xl border border-slate-800/90 bg-[#0B1221]/86 p-4 sm:p-6 xl:col-span-7"
        >
          <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selectedDateKey}
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 14 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
          {/* Day Session Header */}
          <div className="flex flex-col gap-4 border-b border-slate-800/90 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="font-semibold text-sky-400">{monthTitle}</span>
                <span aria-hidden="true">·</span>
                <span>
                  اليوم{' '}
                  <span className="font-num font-bold text-slate-200">
                    {safeSelectedDay}
                  </span>{' '}
                  من الشهر
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedWorkout.titleAr} في الجدول</span>
              </div>
              <h2 className="mt-1 flex items-baseline gap-2.5 text-2xl font-bold text-slate-50">
                <span>{selectedWorkout.splitLabelAr}</span>
                <span className="font-en text-lg font-semibold text-sky-400">
                  ({selectedWorkout.titleEn})
                </span>
              </h2>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => onToggleDayComplete(selectedDateKey)}
              className={`flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isSelectedDayDone
                  ? 'border border-emerald-500/60 bg-emerald-950/50 text-emerald-300 hover:bg-emerald-950/80'
                  : 'btn-sheen bg-sky-600 text-white hover:bg-sky-500'
              }`}
            >
              {isSelectedDayDone ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>تم إنجاز اليوم</span>
                </>
              ) : (
                <>
                  <Dumbbell className="h-4 w-4" />
                  <span>تحديد اليوم كمكتمل</span>
                </>
              )}
            </motion.button>
          </div>

          {/* Coach notes for this day (calendar date + weekly template day) */}
          {(coachNotes.dateNotes[selectedDateKey]?.trim() ||
            coachNotes.dayNotes[String(selectedWorkout.dayNumber)]?.trim()) && (
            <div className="mt-4 space-y-2">
              {[
                coachNotes.dateNotes[selectedDateKey],
                coachNotes.dayNotes[String(selectedWorkout.dayNumber)],
              ]
                .filter((t): t is string => Boolean(t?.trim()))
                .map((text, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 + i * 0.05 }}
                    className="flex items-start gap-2.5 rounded-lg border border-sky-500/25 bg-sky-950/25 px-3.5 py-2.5 text-sm leading-relaxed text-slate-200"
                  >
                    <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                    <span className="whitespace-pre-line">
                      <span className="font-semibold text-sky-400">ملاحظة الكوتش: </span>
                      {text}
                    </span>
                  </motion.div>
                ))}
            </div>
          )}

          {/* Day Body */}
          {selectedWorkout.isRestDay ? (
            <div className="flex flex-col items-center justify-center gap-4 py-14 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-800 bg-[#070B14] text-sky-400">
                <BedDouble className="h-8 w-8" strokeWidth={1.6} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-100">
                  يوم راحة — Rest Day
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
                  {selectedWorkout.restDescriptionAr}
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              {selectedWorkout.exercises.map((exercise, idx) => {
                const machine = resolveMachine(exercise);
                const isDone = completedIdsForDay.includes(exercise.id);
                const savedWeight = progress.exerciseWeights[exercise.id];

                return (
                  <motion.div
                    key={exercise.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.4,
                      delay: 0.05 + idx * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`card-glow group flex flex-col overflow-hidden rounded-xl border transition-colors ${
                      isDone
                        ? 'border-emerald-600/50 bg-[#0C191A]'
                        : 'border-slate-800 bg-[#0E172A]'
                    }`}
                  >
                    {/* Machine Image per workout */}
                    <button
                      type="button"
                      onClick={() =>
                        onOpenExerciseDetail(exercise, selectedWorkout)
                      }
                      aria-label={`تكبير صورة جهاز ${exercise.nameAr}`}
                      className="relative block aspect-[4/3] w-full overflow-hidden text-right focus-visible:outline-2 focus-visible:outline-sky-400"
                    >
                      <MachineVisual
                        machine={machine}
                        className="h-full w-full rounded-none border-0"
                        compact
                      />
                      <span className="absolute top-2.5 left-2.5 flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-[#070B14]/85 text-slate-200 transition-colors group-hover:border-sky-400/60 group-hover:text-sky-300">
                        {machine.videos.length > 0 ? (
                          <Play className="h-3.5 w-3.5" />
                        ) : (
                          <Maximize2 className="h-3.5 w-3.5" />
                        )}
                      </span>
                    </button>

                    {/* Exercise Details & Completion Control */}
                    <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-slate-100">
                            <span className="font-num ml-1.5 text-sky-400">
                              {exercise.order}.
                            </span>
                            {exercise.nameAr}
                          </h3>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                          <span>
                            تسخين:{' '}
                            <strong className="font-num text-slate-200">
                              {exercise.warmupSets}
                            </strong>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            المجاميع:{' '}
                            <strong className="font-num text-sky-400">
                              {exercise.workingSets}
                            </strong>
                          </span>
                          {savedWeight?.weight ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-num text-emerald-400">
                                {savedWeight.weight} kg
                              </span>
                            </>
                          ) : null}
                        </div>

                        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                          {exercise.intensityNoteAr}
                        </p>
                        {coachNotes.exerciseNotes[exercise.id]?.trim() && (
                          <p className="mt-2 flex items-start gap-1.5 rounded-md bg-sky-950/30 px-2 py-1.5 text-xs leading-relaxed text-slate-200">
                            <MessageSquareText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
                            <span>{coachNotes.exerciseNotes[exercise.id]}</span>
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          onClick={() =>
                            onToggleExerciseComplete(
                              selectedDateKey,
                              exercise.id,
                              selectedWorkout.exercises.map((e) => e.id),
                            )
                          }
                          className={`flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                            isDone
                              ? 'bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30'
                              : 'border border-slate-700 bg-[#070B14] text-slate-200 hover:border-sky-500/60 hover:text-sky-300'
                          }`}
                        >
                          {isDone ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>تم التمرين</span>
                            </>
                          ) : (
                            <>
                              <Circle className="h-3.5 w-3.5" />
                              <span>تحديد كمكتمل</span>
                            </>
                          )}
                        </motion.button>

                        <button
                          type="button"
                          onClick={() =>
                            onOpenExerciseDetail(exercise, selectedWorkout)
                          }
                          className="h-9 rounded-lg border border-slate-700 bg-[#070B14] px-3 text-xs font-semibold text-slate-300 transition-colors hover:border-slate-600 hover:text-white whitespace-nowrap shrink-0"
                        >
                          التفاصيل والوزن
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
          </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
