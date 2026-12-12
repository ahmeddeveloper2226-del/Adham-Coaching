import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Cloud, CloudOff, Loader2, LogOut, X } from 'lucide-react';
import { AccountInfo } from '../hooks/useWorkoutProgress';

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="h-4 w-4" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

/** Optional Google sign-in: keeps Ahmed's log when he changes phone. */
export function AccountButton({ account }: { account: AccountInfo }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    window.addEventListener('pointerdown', close);
    return () => window.removeEventListener('pointerdown', close);
  }, [menuOpen]);

  const { user, isGoogle, busy, error } = account;

  return (
    <div ref={wrapRef} className="relative">
      {isGoogle && user ? (
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="flex h-9 items-center gap-2 rounded-lg border border-slate-800 bg-[#0B1221]/92 px-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-500/50 whitespace-nowrap"
        >
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt=""
              referrerPolicy="no-referrer"
              className="h-6 w-6 rounded-full border border-slate-700"
            />
          ) : (
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-600 text-[11px] font-bold text-white">
              {(user.displayName ?? 'A').slice(0, 1)}
            </span>
          )}
          <span className="max-w-[140px] truncate">{user.displayName ?? user.email}</span>
          <Cloud className="h-3.5 w-3.5 text-emerald-400" />
        </button>
      ) : (
        <motion.button
          type="button"
          onClick={account.signInWithGoogle}
          disabled={busy}
          whileTap={{ scale: 0.97 }}
          title="اختياري — لحفظ تقدمك ونقله لأي موبايل جديد"
          className="flex h-9 items-center gap-2 rounded-lg border border-slate-800 bg-[#0B1221]/92 px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-500/50 hover:text-white disabled:opacity-60 whitespace-nowrap"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleMark />}
          <span>حفظ تقدمي بحساب Google</span>
          <span className="text-[10px] font-medium text-slate-500">(اختياري)</span>
        </motion.button>
      )}

      <AnimatePresence>
        {menuOpen && isGoogle && user && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute top-11 left-0 z-40 w-64 rounded-xl border border-slate-700/80 bg-[#0B1221] p-3 text-xs shadow-2xl sm:right-auto sm:left-0"
          >
            <p className="font-semibold text-slate-100">{user.displayName}</p>
            <p className="font-en mt-0.5 truncate text-slate-400">{user.email}</p>
            <p className="mt-2 leading-relaxed text-slate-400">
              تقدمك محفوظ على السحابة — سجّل الدخول بنفس الحساب على أي موبايل وهتلاقي كل حاجة.
            </p>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                void account.signOutGoogle();
              }}
              className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#070B14] font-semibold text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              تسجيل الخروج
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute top-11 left-0 z-40 flex w-72 items-start gap-2 rounded-xl border border-slate-700/80 bg-[#0B1221] p-3 text-xs text-slate-300 shadow-2xl"
          >
            <span className="flex-1 leading-relaxed">{error}</span>
            <button
              type="button"
              onClick={account.clearError}
              aria-label="إغلاق"
              className="text-slate-500 hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function SyncStatusText({ account }: { account: AccountInfo }) {
  const { syncStatus, isGoogle } = account;
  if (syncStatus === 'local' || syncStatus === 'error') {
    return (
      <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
        <CloudOff className="h-3 w-3" />
        غير متصل بالسحابة — التقدم محفوظ على هذا الجهاز
      </p>
    );
  }
  const busy = syncStatus === 'connecting' || syncStatus === 'syncing';
  return (
    <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
      <span
        className={`h-1.5 w-1.5 rounded-full ${busy ? 'live-dot bg-sky-400' : 'bg-emerald-400'}`}
      />
      {busy
        ? 'جاري المزامنة مع الكوتش…'
        : isGoogle
          ? 'متزامن مع حسابك على Google والكوتش'
          : 'متزامن مع الكوتش'}
    </p>
  );
}
