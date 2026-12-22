import { motion } from 'motion/react';
import { CalendarDays, ChevronLeft, MessageSquareText, NotebookPen, Pin } from 'lucide-react';
import { CoachNotes } from '../hooks/useCoachNotes';
import { getTrainingMonthName } from '../hooks/useWorkoutProgress';
import { usePlan } from '../hooks/usePlan';
import { workoutForDay } from '../lib/plan';

interface CoachNotesViewProps {
  notes: CoachNotes;
  todayKey: string;
  onOpenDay: (month: number, day: number) => void;
}

function parseKey(key: string): { month: number; day: number } | null {
  const m = /^m(\d+)-d(\d+)$/.exec(key);
  return m ? { month: Number(m[1]), day: Number(m[2]) } : null;
}

export function CoachNotesView({ notes, todayKey, onOpenDay }: CoachNotesViewProps) {
  const { days } = usePlan();
  const dayEntries = Object.entries(notes.dateNotes)
    .filter(([, text]) => text.trim())
    .map(([key, text]) => ({ key, text, pos: parseKey(key) }))
    .filter((e): e is { key: string; text: string; pos: { month: number; day: number } } => !!e.pos)
    .sort((a, b) => a.pos.month - b.pos.month || a.pos.day - b.pos.day);

  return (
    <section className="space-y-6" aria-label="ملاحظات الكوتش">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-800/90 bg-[#0B1221]/92 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-50 sm:text-2xl">ملاحظات الكوتش</h1>
          <p className="mt-0.5 text-sm text-slate-400">
            توجيهات <span className="font-en">Coach: Adham</span> — تتحدث تلقائياً أول ما الكوتش يكتب ملاحظة جديدة
          </p>
        </div>
        <span className="flex items-center gap-2 text-xs text-slate-400">
          <span className="live-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
          مباشر
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
        {/* General notes */}
        <div className="space-y-4 xl:col-span-7">
          {notes.general.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-800/90 bg-[#0B1221]/92 px-6 py-14 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-800 bg-[#070B14] text-sky-400">
                <NotebookPen className="h-6 w-6" strokeWidth={1.7} />
              </div>
              <p className="text-lg font-bold text-slate-100">لا توجد ملاحظات بعد</p>
              <p className="max-w-sm text-sm leading-relaxed text-slate-400">
                أول ما الكوتش أدهم يضيف ملاحظة هتظهر هنا فوراً.
              </p>
            </div>
          ) : (
            notes.general.map((note, i) => (
              <motion.article
                key={note.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className={`card-glow overflow-hidden rounded-xl border bg-[#0B1221]/92 ${
                  note.pinned ? 'border-sky-500/40' : 'border-slate-800/90'
                }`}
              >
                <div className="flex items-center justify-between gap-4 border-b border-slate-800/90 bg-[#0E172A] px-5 py-3">
                  <h2 className="flex items-center gap-2 text-base font-bold text-slate-50">
                    {note.pinned && <Pin className="h-4 w-4 text-sky-400" />}
                    {note.title || 'ملاحظة'}
                  </h2>
                  {note.createdAt && (
                    <span className="text-xs text-slate-400">
                      {note.createdAt.toLocaleDateString('ar-EG', {
                        day: 'numeric',
                        month: 'long',
                      })}
                    </span>
                  )}
                </div>
                <p className="whitespace-pre-line px-5 py-4 text-sm leading-relaxed text-slate-300">
                  {note.body}
                </p>
              </motion.article>
            ))
          )}
        </div>

        {/* Notes on specific training days */}
        <div className="rounded-xl border border-slate-800/90 bg-[#0B1221]/86 p-4 sm:p-5 xl:col-span-5">
          <div className="mb-3 flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-100">
              <CalendarDays className="h-4 w-4 text-sky-400" />
              ملاحظات على أيام التدريب
            </h2>
            <span className="font-num text-xs text-slate-400">{dayEntries.length}</span>
          </div>
          {dayEntries.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">
              لا توجد ملاحظات على أيام محددة.
            </p>
          ) : (
            <ul className="divide-y divide-slate-800/70">
              {dayEntries.map(({ key, text, pos }) => {
                const workout = workoutForDay(days, pos.day);
                const isToday = key === todayKey;
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => onOpenDay(pos.month, pos.day)}
                      className="group flex w-full items-start gap-3 py-3 text-right transition-colors hover:bg-[#132038]/50"
                    >
                      <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-slate-400">
                          {getTrainingMonthName(pos.month)} · اليوم{' '}
                          <span className="font-num font-bold text-slate-200">{pos.day}</span>{' '}
                          (<span className="font-en">{workout.titleEn}</span>)
                          {isToday && <span className="mr-1.5 font-bold text-sky-400">التالي</span>}
                        </p>
                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-200">
                          {text}
                        </p>
                      </div>
                      <ChevronLeft className="mt-1 h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:-translate-x-0.5 group-hover:text-sky-300" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
