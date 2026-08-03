"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { CaloriePlan, Duration, MenuType, Restriction } from "./nutrition";

interface PlanSelectionValue {
  duration: Duration;
  setDuration: (d: Duration) => void;
  calories: CaloriePlan;
  setCalories: (c: CaloriePlan) => void;
  menuType: MenuType;
  setMenuType: (m: MenuType) => void;
  includeSunday: boolean;
  setIncludeSunday: (v: boolean) => void;
  restrictions: Set<Restriction>;
  toggleRestriction: (r: Restriction) => void;
  clearRestrictions: () => void;
}

const PlanSelectionContext = createContext<PlanSelectionValue | null>(null);

export function PlanSelectionProvider({ children }: { children: React.ReactNode }) {
  const [duration, setDuration] = useState<Duration>("1month");
  const [calories, setCalories] = useState<CaloriePlan>(2000);
  const [menuType, setMenuType] = useState<MenuType>("full");
  const [includeSunday, setIncludeSunday] = useState(false);
  const [restrictions, setRestrictions] = useState<Set<Restriction>>(new Set());

  const toggleRestriction = (r: Restriction) => {
    setRestrictions((prev) => {
      const next = new Set(prev);
      if (next.has(r)) next.delete(r);
      else next.add(r);
      return next;
    });
  };

  const clearRestrictions = () => setRestrictions(new Set());

  const value = useMemo(
    () => ({
      duration,
      setDuration,
      calories,
      setCalories,
      menuType,
      setMenuType,
      includeSunday,
      setIncludeSunday,
      restrictions,
      toggleRestriction,
      clearRestrictions,
    }),
    [duration, calories, menuType, includeSunday, restrictions]
  );

  return <PlanSelectionContext.Provider value={value}>{children}</PlanSelectionContext.Provider>;
}

export function usePlanSelection() {
  const ctx = useContext(PlanSelectionContext);
  if (!ctx) throw new Error("usePlanSelection must be used within a PlanSelectionProvider");
  return ctx;
}
