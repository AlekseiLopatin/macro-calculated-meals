"use client";

import { useMemo } from "react";
import {
  CALORIE_PLANS,
  DURATIONS,
  PROTEIN_PLANS,
  RESTRICTIONS,
  calculateMacros,
  calculateMicronutrients,
} from "@/lib/nutrition";
import { calculatePrice } from "@/lib/pricing";
import { formatTemplate } from "@/i18n/types";
import { useI18n } from "@/i18n/LocaleProvider";
import { usePlanSelection } from "@/lib/PlanSelectionContext";
import NutritionDashboard from "./NutritionDashboard";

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

export default function PlanConfigurator() {
  const { t } = useI18n();
  const {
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
  } = usePlanSelection();

  const macros = useMemo(
    () => calculateMacros(calories, proteinPlan, bodyWeightKg),
    [calories, proteinPlan, bodyWeightKg]
  );
  const micros = useMemo(() => calculateMicronutrients(calories), [calories]);
  const price = useMemo(() => calculatePrice(calories, duration), [calories, duration]);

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
            <h3 className="font-semibold mb-3">{t.configurator.proteinPlan}</h3>
            <PillGroup
              options={PROTEIN_PLANS}
              value={proteinPlan}
              onChange={setProteinPlan}
              render={(p) => formatTemplate(t.configurator.proteinPlanOption, { value: p })}
            />
            <label className="mt-4 flex items-center gap-3 text-sm text-[var(--color-text-muted)]">
              {t.configurator.yourBodyweight}
              <input
                type="number"
                min={30}
                max={200}
                value={bodyWeightKg}
                onChange={(e) => setBodyWeightKg(Number(e.target.value) || 0)}
                className="w-20 rounded-lg border border-[var(--color-border-light)] bg-[var(--color-elevated-light)] px-3 py-1.5 text-[var(--foreground)]"
              />
              {t.configurator.kg}
            </label>
          </div>

          <div>
            <h3 className="font-semibold mb-3">{t.configurator.dietaryRestrictions}</h3>
            <div className="flex flex-wrap gap-2">
              {RESTRICTIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => toggleRestriction(r.id)}
                  className={`rounded-full px-4 py-2 text-sm font-medium border transition-colors ${
                    restrictions.has(r.id)
                      ? "bg-[var(--color-accent-muted)] border-[var(--color-border-accent)] text-[var(--color-accent)]"
                      : "border-[var(--color-border-light)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)]"
                  }`}
                >
                  {t.configurator.restrictions[r.id]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <NutritionDashboard macros={macros} micros={micros} price={price} />
        </div>
      </div>
    </section>
  );
}
