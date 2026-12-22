import { ReactNode, createContext, useContext, useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { DEFAULT_PLAN, Plan, normalizePlan } from '../lib/plan';

const PlanContext = createContext<Plan>(DEFAULT_PLAN);

/** Live plan published from the admin panel (falls back to the bundled one). */
export function PlanProvider({ children }: { children: ReactNode }) {
  const [plan, setPlan] = useState<Plan>(DEFAULT_PLAN);

  useEffect(
    () =>
      onSnapshot(
        doc(db, 'program', 'plan'),
        (snap) => setPlan(normalizePlan(snap.data())),
        () => {},
      ),
    [],
  );

  return <PlanContext.Provider value={plan}>{children}</PlanContext.Provider>;
}

export const usePlan = () => useContext(PlanContext);
