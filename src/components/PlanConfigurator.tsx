"use client";

import { useMemo } from "react";
import { CALORIE_PLANS, DURATIONS, MenuType, calculateMacros, calculateMicronutrients } from "@/lib/nutrition";
import { calculatePrice } from "@/lib/pricing";
import { findUnsatisfiableSlots, PlanSlot } from "@/lib/mealPlanGenerator";
import { RECIPES } from "@/lib/recipes";
import { useI18n } from "@/i18n/LocaleProvider";
import { formatTemplate } from "@/i18n/types";
import { usePlanSelection } from "@/lib/PlanSelectionContext";
import NutritionDashboard from "./NutritionDashboard";
import ExclusionPicker from "./ExclusionPicker";

function PillGroup<T extends string | number>({
  options,
  value,
  onChange,
  render,
}: {
  options: T[];
  value: T;
  onChange: (v: T) => void;
  render: (v: T) => string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={String(opt)}
          type="button"
          onClick={() => onChange(opt)}
          className={`rounded-full px-4 py-2 text-sm font-medium border transition-colors ${
            opt === value
              ? "bg-[var(--color-accent)] text-[var(--color-on-accent)] border-[var(--color-accent)]"
              : "border-[var(--color-border-light)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)]"
          }`}
        >
          {render(opt)}
        </button>
      ))}
    </div>
  );
}

const MENU_TYPES: MenuType[] = ["full", "lunchOnly"];

export default function PlanConfigurator() {
  const { t } = useI18n();
  const {
    duration,
    setDuration,
    calories,
    setCalories,
    menuType,
    setMenuType,
    includeSunday,
    setIncludeSunday,
    restrictions,
  } = usePlanSelection();

  const macros = useMemo(() => calculateMacros(calories), [calories]);
  const micros = useMemo(() => calculateMicronutrients(calories), [calories]);
  const price = useMemo(
    () => calculatePrice(calories, duration, menuType, includeSunday),
    [calories, duration, menuType, includeSunday]
  );

  // Synchronous, client-side — restriction/slot matching doesn't need
  // resolved nutrition data (see mealPlanGenerator.ts), so this can run on
  // every restriction toggle without an async round-trip.
  const unsatisfiableSlots = useMemo(
    () => findUnsatisfiableSlots(RECIPES, Array.from(restrictions), menuType),
    [restrictions, menuType]
  );

  const slotLabel: Record<PlanSlot, string> = {
    breakfast: t.sampleMenu.slotBreakfast,
    lunch: t.sampleMenu.slotLunch,
    snack: t.weeklyMenu.slotSnack,
    dinner: t.sampleMenu.slotDinner,
  };

  return (
    <section id="configurator" className="mx-auto max-w-6xl px-6 py-24">
      <div className="mb-12 text-center">
        <p className="mb-2 text-sm font-semibold tracking-[0.3em] text-[var(--color-text-faint)] uppercase">
          {t.configurator.eyebrow}
        </p>
        <h2 className="text-3xl sm:text-4xl font-bold">{t.configurator.heading}</h2>
      </div>

      <div className="grid lg:grid-cols-[1.2fr_1fr] gap-12">
        <div className="space-y-10">
          <div>
            <h3 className="font-semibold mb-3">{t.configurator.subscriptionLength}</h3>
            <PillGroup
              options={DURATIONS.map((d) => d.id)}
              value={duration}
              onChange={setDuration}
              render={(id) => t.configurator.durations[id]}
            />
          </div>

          <div>
            <h3 className="font-semibold mb-3">{t.configurator.dailyCaloriePlan}</h3>
            <PillGroup
              options={CALORIE_PLANS}
              value={calories}
              onChange={setCalories}
              render={(c) => `${c} ${t.dashboard.kcal}`}
            />
          </div>

          <div>
            <h3 className="font-semibold mb-3">{t.configurator.menuType}</h3>
            <PillGroup
              options={MENU_TYPES}
              value={menuType}
              onChange={setMenuType}
              render={(m) => t.configurator.menuTypeOptions[m]}
            />
          </div>

          <div>
            <h3 className="font-semibold mb-3">{t.configurator.dietaryRestrictions}</h3>
            <ExclusionPicker />
            {unsatisfiableSlots.length > 0 && (
              <p className="mt-3 text-sm text-[var(--color-error)]">
                {formatTemplate(t.configurator.restrictionsUnsatisfiable, {
                  slots: unsatisfiableSlots.map((s) => slotLabel[s]).join(", "),
                })}
              </p>
            )}
          </div>

          <div>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={includeSunday}
                onChange={(e) => setIncludeSunday(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[var(--color-accent)]"
              />
              <span>
                <span className="font-semibold block">{t.configurator.includeSunday}</span>
                <span className="text-sm text-[var(--color-text-muted)]">{t.configurator.includeSundayNote}</span>
              </span>
            </label>
          </div>
        </div>

        <div>
          <NutritionDashboard macros={macros} micros={micros} price={price} />
        </div>
      </div>
    </section>
  );
}
