import { useEffect, useState } from 'react';
import { collection, doc, onSnapshot, orderBy, query, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface GeneralNote {
  id: string;
  title: string;
  body: string;
  pinned: boolean;
  createdAt: Date | null;
}

export interface CoachNotes {
  /** Notes on a specific calendar day, keyed like "m1-d3". */
  dateNotes: Record<string, string>;
  /** Notes on a weekly template day, keyed by dayNumber ("1".."7"). */
  dayNotes: Record<string, string>;
  /** Notes on an exercise, keyed by exercise id ("d1_e1"). */
  exerciseNotes: Record<string, string>;
  general: GeneralNote[];
}

const EMPTY: CoachNotes = { dateNotes: {}, dayNotes: {}, exerciseNotes: {}, general: [] };

/** Coach Adham's notes, written from the admin panel, read live here. */
export function useCoachNotes(): CoachNotes {
  const [notes, setNotes] = useState<CoachNotes>(EMPTY);

  useEffect(() => {
    const unsubProgram = onSnapshot(
      doc(db, 'program', 'main'),
      (snap) => {
        const data = snap.data() ?? {};
        setNotes((prev) => ({
          ...prev,
          dateNotes: (data.dateNotes as Record<string, string>) ?? {},
          dayNotes: (data.dayNotes as Record<string, string>) ?? {},
          exerciseNotes: (data.exerciseNotes as Record<string, string>) ?? {},
        }));
      },
      () => {},
    );

    const unsubGeneral = onSnapshot(
      query(collection(db, 'program', 'main', 'notes'), orderBy('createdAt', 'desc')),
      (snap) => {
        const general = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title ?? ''),
            body: String(data.body ?? ''),
            pinned: Boolean(data.pinned),
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null,
          };
        });
        general.sort((a, b) => Number(b.pinned) - Number(a.pinned));
        setNotes((prev) => ({ ...prev, general }));
      },
      () => {},
    );

    return () => {
      unsubProgram();
      unsubGeneral();
    };
  }, []);

  return notes;
}
