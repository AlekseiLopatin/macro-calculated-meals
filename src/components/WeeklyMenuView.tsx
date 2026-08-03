"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useI18n } from "@/i18n/LocaleProvider";
import { formatTemplate } from "@/i18n/types";
import { usePlanSelection } from "@/lib/PlanSelectionContext";
import { generateMealPlan, PlanEntry, PlanSlot } from "@/lib/mealPlanGenerator";
import { RecipeNutrition } from "@/lib/recipeNutrition";

// Short preview, independent of the subscription-length picker — this is a
// taste of the plan, not the actual order.
const PREVIEW_DAYS = 4;

// Not every recipe has a photo yet — this keeps the card layout consistent
// (and avoids a broken image) until the rest are photographed.
function DishImage({ src, alt }: { src?: string; alt: string }) {
  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        className="object-cover"
      />
    );
  }
  return (
    <div className="h-full w-full bg-gradient-to-br from-[var(--color-accent-muted)] to-[var(--color-surface-light)] flex items-center justify-center">
      <svg
        viewBox="0 0 24 24"
        className="h-9 w-9 text-[var(--color-accent)] opacity-60"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="3.2" />
      </svg>
    </div>
  );
}

function entryCarbsG(entry: PlanEntry): number {
  return Math.round(entry.recipe.totals.carbsG * entry.scaleFactor * 10) / 10;
}
function entryFatG(entry: PlanEntry): number {
  return Math.round(entry.recipe.totals.fatG * entry.scaleFactor * 10) / 10;
}

export default function WeeklyMenuView({ recipeNutritionList }: { recipeNutritionList: RecipeNutrition[] }) {
  const { t } = useI18n();
  const { calories, restrictions, menuType } = usePlanSelection();
  const [activeDayIndex, setActiveDayIndex] = useState(0);

  const allRecipeNutrition = useMemo(
    () => new Map(recipeNutritionList.map((r) => [r.recipe.id, r] as const)),
    [recipeNutritionList]
  );

  // Regenerates on every restriction/calorie/menu-type change — cheap
  // (static filtering + arithmetic, no re-fetch) since nutrition was
  // already resolved once server-side in SampleMenu.
  const plan = useMemo(
    () => generateMealPlan(allRecipeNutrition, calories, Array.from(restrictions), PREVIEW_DAYS, menuType),
    [allRecipeNutrition, calories, restrictions, menuType]
  );

  const clampedDayIndex = plan.ok ? Math.min(activeDayIndex, plan.days.length - 1) : 0;
  const day = plan.ok ? plan.days[clampedDayIndex] : null;

  const slotLabel: Record<PlanSlot, string> = {
    breakfast: t.sampleMenu.slotBreakfast,
    lunch: t.sampleMenu.slotLunch,
    snack: t.weeklyMenu.slotSnack,
    dinner: t.sampleMenu.slotDinner,
  };

  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <div className="mb-12 text-center">
        <p className="mb-2 text-sm font-semibold tracking-[0.3em] text-[var(--color-text-faint)] uppercase">
          {t.weeklyMenu.eyebrow}
        </p>
        <h2 className="text-3xl sm:text-4xl font-bold mb-3">{t.weeklyMenu.heading}</h2>
        <p className="text-[var(--color-text-muted)] max-w-xl mx-auto">{t.weeklyMenu.subhead}</p>
      </div>

      {!plan.ok || !day ? (
        <p className="text-center text-[var(--color-text-muted)] max-w-md mx-auto">{t.sampleMenu.noPlanAvailable}</p>
      ) : (
        <>
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {plan.days.map((d, idx) => (
              <button
                key={d.dayNumber}
                type="button"
                onClick={() => setActiveDayIndex(idx)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  idx === clampedDayIndex
                    ? "bg-[var(--color-accent)] text-[var(--color-on-accent)]"
                    : "border border-[var(--color-border-light)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)]"
                }`}
              >
                {formatTemplate(t.weeklyMenu.dayLabel, { number: d.dayNumber })}
              </button>
            ))}
          </div>

          <div
            className={`grid gap-6 mb-10 ${
              day.entries.length === 1 ? "max-w-sm mx-auto" : "sm:grid-cols-2 lg:grid-cols-4"
            }`}
          >
            {day.entries.map((entry) => (
              <div
                key={entry.slot}
                className="overflow-hidden rounded-2xl border border-[var(--color-border-light)] bg-[var(--color-elevated-light)]"
              >
                <div className="relative h-32 w-full">
                  <DishImage src={entry.recipe.recipe.image} alt={entry.recipe.recipe.name} />
                </div>
                <div className="p-6">
                  <p className="text-xs font-semibold tracking-wide text-[var(--color-text-faint)] uppercase mb-2">
                    {slotLabel[entry.slot]}
                  </p>
                  <h3 className="font-semibold mb-3 min-h-12 line-clamp-2">{entry.recipe.recipe.name}</h3>
                  <p className="text-2xl font-bold text-[var(--color-accent)] mb-1 whitespace-nowrap" dir="ltr">
                    {entry.scaledKcal} {t.dashboard.kcal}
                  </p>
                  <p className="text-sm text-[var(--color-text-muted)]" dir="ltr">
                    {entry.scaledGrams}g
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="max-w-md mx-auto rounded-2xl border border-[var(--color-border-light)] bg-[var(--color-elevated-light)] p-6" dir="ltr">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-[var(--color-text-muted)]">{t.weeklyMenu.dailyTotalLabel}</span>
              <span className="font-bold text-[var(--color-accent)]">
                {day.totalKcal} {t.dashboard.kcal}
              </span>
            </div>
            <div className="flex justify-between text-sm text-[var(--color-text-muted)]">
              <span>
                {day.totalProteinG}g {t.macros.protein}
              </span>
              <span>
                {Math.round(day.entries.reduce((acc, e) => acc + entryFatG(e), 0) * 10) / 10}g {t.macros.fat}
              </span>
              <span>
                {Math.round(day.entries.reduce((acc, e) => acc + entryCarbsG(e), 0) * 10) / 10}g {t.macros.carbs}
              </span>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
