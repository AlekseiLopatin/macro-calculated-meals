"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { CaloriePlan, Duration, ProteinPlan, Restriction } from "./nutrition";

interface PlanSelectionValue {
  duration: Duration;
  setDuration: (d: Duration) => void;
  calories: CaloriePlan;
  setCalories: (c: CaloriePlan) => void;
  proteinPlan: ProteinPlan;
  setProteinPlan: (p: ProteinPlan) => void;
  bodyWeightKg: number;
  setBodyWeightKg: (n: number) => void;
  restrictions: Set<Restriction>;
  toggleRestriction: (r: Restriction) => void;
}

const PlanSelectionContext = createContext<PlanSelectionValue | null>(null);

export function PlanSelectionProvider({ children }: { children: React.ReactNode }) {
  const [duration, setDuration] = useState<Duration>("1month");
  const [calories, setCalories] = useState<CaloriePlan>(2000);
  const [proteinPlan, setProteinPlan] = useState<ProteinPlan>(1.5);
  const [bodyWeightKg, setBodyWeightKg] = useState(70);
  const [restrictions, setRestrictions] = useState<Set<Restriction>>(new Set());

  const toggleRestriction = (r: Restriction) => {
    setRestrictions((prev) => {
      const next = new Set(prev);
      if (next.has(r)) next.delete(r);
      else next.add(r);
      return next;
    });
  };

  const value = useMemo(
    () => ({
      duration,
      setDuration,
      calories,
      setCalories,
      proteinPlan,
      setProteinPlan,
      bodyWeightKg,
      setBodyWeightKg,
      restrictions,
      toggleRestriction,
    }),
    [duration, calories, proteinPlan, bodyWeightKg, restrictions]
  );

  return <PlanSelectionContext.Provider value={value}>{children}</PlanSelectionContext.Provider>;
}

export function usePlanSelection() {
  const ctx = useContext(PlanSelectionContext);
  if (!ctx) throw new Error("usePlanSelection must be used within a PlanSelectionProvider");
  return ctx;
}
