import { useState } from 'react';
import { motion } from 'motion/react';
import { BedDouble, ChevronLeft, Eye, MessageSquareText } from 'lucide-react';
import {
  Exercise,
  WorkoutDay,
} from '../data/workoutPlan';
import { resolveMachine } from '../lib/plan';
import { usePlan } from '../hooks/usePlan';
import { WeightLog } from '../hooks/useWorkoutProgress';
import { CoachNotes } from '../hooks/useCoachNotes';

interface WeeklyTableViewProps {
  exerciseWeights: Record<string, WeightLog>;
  coachNotes: CoachNotes;
  onSelectExercise: (exercise: Exercise, day: WorkoutDay) => void;
}

export function WeeklyTableView({
  exerciseWeights,
  coachNotes,
  onSelectExercise,
}: WeeklyTableViewProps) {
  const { days, texts } = usePlan();
  const [dayFilter, setSelectedDayFilter] = useState<number | 'all'>('all');
  // The coach may have removed the filtered day
  const selectedDayFilter = days.some((d) => d.dayNumber === dayFilter)
    ? dayFilter
    : 'all';

  const visibleDays =
    selectedDayFilter === 'all'
      ? days
      : days.filter((d) => d.dayNumber === selectedDayFilter);

  return (
    <section className="space-y-6" aria-label="جدول التمرين الأسبوعي">
      {/* Workspace Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-800/90 bg-[#0B1221]/92 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-50 sm:text-2xl">
            {texts.tableTitle}
          </h1>
          <p className="mt-0.5 text-sm text-slate-400">
            {texts.tableSubtitle}
          </p>
        </div>

        {/* Segmented Day Filter */}
        <div
          className="flex items-center gap-1 overflow-x-auto rounded-lg border border-slate-800 bg-[#070B14] p-1"
          role="tablist"
          aria-label="تصفية أيام الجدول"
        >
          <button
            type="button"
            onClick={() => setSelectedDayFilter('all')}
            className={`relative rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedDayFilter === 'all'
                ? 'text-white'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            {selectedDayFilter === 'all' && (
              <motion.span
                layoutId="day-filter-pill"
                transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                className="absolute inset-0 rounded-md bg-sky-600"
              />
            )}
            <span className="relative">كل الأسبوع</span>
          </button>
          {days.map((day) => (
            <button
              key={day.dayNumber}
              type="button"
              onClick={() => setSelectedDayFilter(day.dayNumber)}
              className={`relative rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedDayFilter === day.dayNumber
                  ? 'text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {selectedDayFilter === day.dayNumber && (
                <motion.span
                  layoutId="day-filter-pill"
                  transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                  className="absolute inset-0 rounded-md bg-sky-600"
                />
              )}
              <span className="font-en relative">{day.titleEn || day.titleAr}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Days Grid matching the uploaded 7-day layout */}
      <div
        className={`grid gap-5 ${
          selectedDayFilter === 'all'
            ? 'grid-cols-1 lg:grid-cols-2'
            : 'grid-cols-1'
        }`}
      >
        {visibleDays.map((day, index) => (
          <motion.article
            key={day.dayNumber}
            layout
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.45,
              delay: index * 0.06,
              ease: [0.16, 1, 0.3, 1],
            }}
            className={`card-glow overflow-hidden rounded-xl border border-slate-800/90 bg-[#0B1221]/92 ${
              selectedDayFilter === 'all' &&
              days.length % 2 === 1 &&
              index === days.length - 1
                ? 'lg:col-span-2'
                : ''
            }`}
          >
            {/* Card Header */}
            <div className="flex items-center justify-between gap-4 border-b border-slate-800/90 bg-[#0E172A] px-5 py-3.5">
              <div className="flex items-baseline gap-2.5">
                <h2 className="text-lg font-bold text-slate-50">
                  {day.titleAr}:
                </h2>
                <span className="font-en text-lg font-bold text-sky-400">
                  {day.titleEn}
                </span>
              </div>
              <span className="text-xs font-medium text-slate-400">
                {day.splitLabelAr}
              </span>
            </div>

            {coachNotes.dayNotes[String(day.dayNumber)]?.trim() && (
              <div className="flex items-start gap-2 border-b border-slate-800/80 bg-sky-950/20 px-5 py-2.5 text-xs leading-relaxed text-slate-300">
                <MessageSquareText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
                <span>
                  <span className="font-semibold text-sky-400">ملاحظة الكوتش: </span>
                  {coachNotes.dayNotes[String(day.dayNumber)]}
                </span>
              </div>
            )}

            {day.isRestDay ? (
              <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-800 bg-[#070B14] text-sky-400">
                  <BedDouble className="h-6 w-6" strokeWidth={1.7} />
                </div>
                <p className="text-lg font-bold text-slate-100">
                  ريست — راحة
                </p>
                <p className="max-w-lg text-sm leading-relaxed text-slate-400">
                  {day.restDescriptionAr}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-right">
                  <thead>
                    <tr className="border-b border-slate-800/80 bg-[#080E1B] text-xs font-semibold text-slate-400">
                      <th className="py-2.5 pr-4 pl-2 text-right font-semibold">
                        التمرين
                      </th>
                      <th className="px-3 py-2.5 text-center font-semibold whitespace-nowrap">
                        مجاميع التسخين
                      </th>
                      <th className="py-2.5 pr-3 pl-4 text-right font-semibold">
                        المجاميع
                      </th>
                      <th className="w-10 py-2.5 pl-3 text-left font-semibold">
                        <span className="sr-only">الجهاز</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {day.exercises.map((ex, rowIndex) => {
                      const saved = exerciseWeights[ex.id];
                      const machine = resolveMachine(ex);
                      return (
                        <motion.tr
                          key={ex.id}
                          initial={{ opacity: 0, x: 14 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            duration: 0.35,
                            delay: index * 0.06 + 0.12 + rowIndex * 0.035,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          onClick={() => onSelectExercise(ex, day)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onSelectExercise(ex, day);
                            }
                          }}
                          tabIndex={0}
                          role="button"
                          aria-label={`عرض جهاز وتفاصيل تمرين ${ex.nameAr}`}
                          className="group cursor-pointer transition-colors duration-150 hover:bg-[#132038] focus-visible:bg-[#132038] focus-visible:outline-none"
                        >
                          <td className="py-3 pr-4 pl-2 align-middle">
                            <div className="flex items-start gap-2.5">
                              <span className="font-num mt-0.5 text-xs font-semibold text-sky-400">
                                {ex.order}.
                              </span>
                              <div className="min-w-0">
                                <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-100 transition-colors group-hover:text-sky-300">
                                  {ex.nameAr}
                                  {coachNotes.exerciseNotes[ex.id]?.trim() && (
                                    <MessageSquareText
                                      className="h-3.5 w-3.5 shrink-0 text-sky-400"
                                      aria-label="يوجد ملاحظة من الكوتش"
                                    />
                                  )}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-400">
                                  {machine.stationTypeAr}
                                  {saved?.weight ? (
                                    <>
                                      <span aria-hidden="true"> · </span>
                                      <span className="font-num text-emerald-400">
                                        {saved.weight} kg
                                      </span>
                                    </>
                                  ) : null}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3 text-center align-middle">
                            <span className="font-num text-sm font-semibold text-slate-200">
                              {ex.warmupSets}
                            </span>
                          </td>
                          <td className="py-3 pr-3 pl-4 align-middle">
                            <div className="text-xs leading-relaxed text-slate-200 sm:text-sm">
                              <span className="font-num font-bold text-sky-400">
                                {ex.workingSets}
                              </span>{' '}
                              <span className="text-slate-300">
                                {ex.intensityNoteAr}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 pl-3 text-left align-middle">
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-[#070B14] text-slate-400 transition-all duration-200 group-hover:-translate-x-0.5 group-hover:border-sky-500/40 group-hover:text-sky-300">
                              <Eye className="h-4 w-4 sm:hidden" />
                              <ChevronLeft className="hidden h-4 w-4 sm:block" />
                            </span>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </motion.article>
        ))}
      </div>
    </section>
  );
}
