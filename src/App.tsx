import { Fragment, useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarDays, Dumbbell, NotebookPen, Table2 } from 'lucide-react';
import { workoutForDay } from './lib/plan';
import { usePlan } from './hooks/usePlan';
import {
  findNextTrainingTarget,
  formatTrainingDayKey,
  getTrainingMonthName,
  useWorkoutProgress,
} from './hooks/useWorkoutProgress';
import { useCoachNotes } from './hooks/useCoachNotes';
import { DumbbellBackground, celebrateRep } from './components/DumbbellBackground';
import { WeeklyTableView } from './components/WeeklyTableView';
import { MonthlyCalendarView } from './components/MonthlyCalendarView';
import { ExerciseDetailDrawer } from './components/ExerciseDetailDrawer';
import { CoachNotesView } from './components/CoachNotesView';
import { AccountButton, SyncStatusText } from './components/AccountButton';

type ActiveTab = 'table' | 'calendar' | 'notes';

const SEEN_NOTES_KEY = 'ahmed_adham_seen_notes_v1';

export default function App() {
  const [introReady, setIntroReady] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('table');
  const [trainingMonth, setTrainingMonth] = useState(1);
  const [selectedDayNumber, setSelectedDayNumber] = useState(1);
  const [seenNotes, setSeenNotes] = useState<number>(() =>
    Number(window.localStorage.getItem(SEEN_NOTES_KEY) ?? 0),
  );

  const { days, texts } = usePlan();

  // Kept as an id, so an open exercise follows the coach's live edits
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const inspected = useMemo(() => {
    for (const day of days) {
      const exercise = day.exercises.find((e) => e.id === inspectedId);
      if (exercise && !day.isRestDay) return { exercise, day };
    }
    return null;
  }, [days, inspectedId]);

  const {
    state: progress,
    account,
    toggleDayComplete,
    toggleExerciseComplete,
    saveExerciseWeight,
  } = useWorkoutProgress();

  const coachNotes = useCoachNotes();

  const activeTarget = useMemo(
    () => findNextTrainingTarget(progress.completedDays),
    [progress.completedDays],
  );

  const activeTargetWorkout = useMemo(
    () => workoutForDay(days, activeTarget.day),
    [days, activeTarget.day],
  );

  const newestNoteTime = coachNotes.general.reduce(
    (max, n) => Math.max(max, n.createdAt?.getTime() ?? 0),
    0,
  );
  const unseenNotes = coachNotes.general.filter(
    (n) => (n.createdAt?.getTime() ?? 0) > seenNotes,
  ).length;

  const handleIntroComplete = useCallback(() => {
    setIntroReady(true);
  }, []);

  const openTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (tab === 'notes' && newestNoteTime > seenNotes) {
      setSeenNotes(newestNoteTime);
      window.localStorage.setItem(SEEN_NOTES_KEY, String(newestNoteTime));
    }
  };

  const handleChangeMonth = (delta: number) => {
    setTrainingMonth((prev) => Math.max(1, prev + delta));
    setSelectedDayNumber(1);
  };

  const handleJumpToActiveDay = () => {
    setTrainingMonth(activeTarget.month);
    setSelectedDayNumber(activeTarget.day);
    setActiveTab('calendar');
  };

  // The background dumbbell does a celebration rep whenever something is finished
  const handleToggleDayComplete = (dateKey: string) => {
    if (!progress.completedDays[dateKey]) celebrateRep();
    toggleDayComplete(dateKey);
  };

  const handleToggleExerciseComplete = (
    dateKey: string,
    exerciseId: string,
    dayExerciseIds: string[],
  ) => {
    const list = progress.completedExercises[dateKey] ?? [];
    if (!list.includes(exerciseId)) celebrateRep();
    toggleExerciseComplete(dateKey, exerciseId, dayExerciseIds);
  };

  const tabs: Array<{ id: ActiveTab; label: string; icon: typeof Table2 }> = [
    { id: 'table', label: 'جدول التمرين', icon: Table2 },
    { id: 'calendar', label: 'شهور التدريب', icon: CalendarDays },
    { id: 'notes', label: 'ملاحظات الكوتش', icon: NotebookPen },
  ];

  const heroTitle =
    activeTab === 'table'
      ? texts.heroTitle
      : activeTab === 'calendar'
        ? `${getTrainingMonthName(trainingMonth)} — متابعة الأيام`
        : 'ملاحظات الكوتش أدهم';

  return (
    <div className="relative min-h-screen flex flex-col bg-[#070B14] text-slate-100">
      {/* 3D Real Dumbbell Stage: rises from bottom first, then remains floating in background */}
      <DumbbellBackground onIntroComplete={handleIntroComplete} />

      {/* Foreground App Shell — appears smoothly after the real dumbbell rises and holds still */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={
          introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
        }
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className={`relative z-10 flex min-h-screen flex-col ${
          introReady ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {/* Top Navigation Bar (Strict 3-Zone Contract: Wordmark — Nav Tabs — Primary Action) */}
        <motion.header
          initial={{ y: -16, opacity: 0 }}
          animate={introReady ? { y: 0, opacity: 1 } : { y: -16, opacity: 0 }}
          transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#070B14]/90"
        >
          <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-3.5 sm:gap-8 sm:px-6">
            {/* Zone 1: Single-line Brand Wordmark */}
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                openTab('table');
              }}
              className="text-base font-extrabold tracking-tight text-slate-50 whitespace-nowrap shrink-0 sm:text-lg"
            >
              {texts.brand}
            </a>

            {/* Zone 2: Clean Text Tab Links */}
            <nav
              className="flex items-center gap-2.5 sm:gap-7"
              aria-label="التنقل الرئيسي"
            >
              {tabs.map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => openTab(id)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex items-center gap-1.5 py-1 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active ? 'text-sky-400' : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{label}</span>
                    {id === 'notes' && unseenNotes > 0 && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="font-num absolute -top-1.5 -left-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-sky-500 px-1 text-[10px] font-bold text-white"
                      >
                        {unseenNotes}
                      </motion.span>
                    )}
                    {active && (
                      <motion.span
                        layoutId="nav-underline"
                        transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                        className="absolute inset-x-0 -bottom-[1px] h-0.5 rounded-full bg-sky-400"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Single Primary Action */}
            <div className="shrink-0">
              <motion.button
                type="button"
                onClick={handleJumpToActiveDay}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="btn-sheen flex items-center gap-2 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-500 whitespace-nowrap shrink-0 sm:px-4"
              >
                <Dumbbell className="h-3.5 w-3.5" />
                <span>
                  <span className="hidden sm:inline">
                    {getTrainingMonthName(activeTarget.month)} ·{' '}
                  </span>
                  اليوم <span className="font-num">{activeTarget.day}</span> (
                  <span className="font-en">{activeTargetWorkout.titleEn}</span>)
                </span>
              </motion.button>
            </div>
          </div>
        </motion.header>

        {/* Main Content Workspace */}
        <main
          id="top"
          className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-6 sm:py-8"
        >
          {/* Athlete Hero Strip */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="mb-6 flex flex-col justify-between gap-3 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end"
          >
            <div>
              <p className="text-xs font-semibold text-sky-400">
                خطة التدريب الشخصي · <span className="font-en">Ahmed</span>
              </p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.h2
                  key={heroTitle}
                  initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-1 text-2xl font-extrabold text-slate-50 sm:text-3xl"
                >
                  {heroTitle}
                </motion.h2>
              </AnimatePresence>
            </div>

            <div className="flex flex-col items-start gap-2.5 sm:items-end">
              <AccountButton account={account} />
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                {[texts.system, texts.split].filter(Boolean).map((text) => (
                  <Fragment key={text}>
                    <span>{text}</span>
                    <span aria-hidden="true">·</span>
                  </Fragment>
                ))}
                <span className="font-en font-semibold text-slate-200">
                  Coach: Adham
                </span>
              </div>
            </div>
          </motion.div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === 'table' ? (
                <WeeklyTableView
                  exerciseWeights={progress.exerciseWeights}
                  coachNotes={coachNotes}
                  onSelectExercise={(exercise) => setInspectedId(exercise.id)}
                />
              ) : activeTab === 'calendar' ? (
                <MonthlyCalendarView
                  trainingMonth={trainingMonth}
                  selectedDayNumber={selectedDayNumber}
                  activeTarget={activeTarget}
                  progress={progress}
                  coachNotes={coachNotes}
                  onChangeMonth={handleChangeMonth}
                  onJumpToActiveDay={handleJumpToActiveDay}
                  onSelectDay={setSelectedDayNumber}
                  onToggleDayComplete={handleToggleDayComplete}
                  onToggleExerciseComplete={handleToggleExerciseComplete}
                  onOpenExerciseDetail={(exercise) => setInspectedId(exercise.id)}
                />
              ) : (
                <CoachNotesView
                  notes={coachNotes}
                  onOpenDay={(month, day) => {
                    setTrainingMonth(month);
                    setSelectedDayNumber(day);
                    setActiveTab('calendar');
                  }}
                  todayKey={formatTrainingDayKey(activeTarget.month, activeTarget.day)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Footer featuring Coach: Adham */}
        <footer className="border-t border-slate-800/90 bg-[#070B14]/90">
          <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-2 px-4 py-5 text-sm sm:flex-row sm:px-6">
            <div className="flex flex-col items-center gap-1 sm:items-start">
              <p className="text-xs text-slate-400">
                {texts.footer}
              </p>
              <SyncStatusText account={account} />
            </div>
            <p className="font-en text-base font-bold tracking-wide text-slate-100">
              Coach: <span className="text-sky-400">Adham</span>
            </p>
          </div>
        </footer>
      </motion.div>

      {/* Exercise Machine Detail Modal */}
      <ExerciseDetailDrawer
        exercise={inspected?.exercise ?? null}
        day={inspected?.day ?? null}
        coachNote={
          inspected ? coachNotes.exerciseNotes[inspected.exercise.id] : undefined
        }
        savedLog={
          inspected ? progress.exerciseWeights[inspected.exercise.id] : undefined
        }
        onSaveWeight={saveExerciseWeight}
        onClose={() => setInspectedId(null)}
      />
    </div>
  );
}
