"use client";

import Image from "next/image";
import { MealNutrition } from "@/lib/meals";
import { useI18n } from "@/i18n/LocaleProvider";
import { usePlanSelection } from "@/lib/PlanSelectionContext";
import { formatTemplate } from "@/i18n/types";
import { calculateMacros } from "@/lib/nutrition";
import { composeDayPlans, DayPlan, MealSlot } from "@/lib/dayPlan";
import { formatTHB } from "@/lib/pricing";

function DayPlanCard({
  title,
  badgeClass,
  plan,
  savingsLabel,
}: {
  title: string;
  badgeClass: string;
  plan: DayPlan;
  savingsLabel?: string;
}) {
  const { t } = useI18n();
  const slotLabel: Record<MealSlot, string> = {
    breakfast: t.sampleMenu.slotBreakfast,
    lunch: t.sampleMenu.slotLunch,
    dinner: t.sampleMenu.slotDinner,
  };

  return (
    <div className="rounded-2xl border border-[var(--color-border-light)] bg-[var(--color-elevated-light)] p-6">
      <div className="flex items-center justify-between mb-4">
        <span className={`rounded-full text-xs font-semibold px-3 py-1 ${badgeClass}`}>{title}</span>
        <span className="text-xl font-bold text-[var(--color-accent)]" dir="ltr">
          {formatTHB(plan.totalCostTHB)}
        </span>
      </div>

      <ul className="space-y-2 mb-4">
        {plan.entries.map((entry) => (
          <li key={entry.slot} className="flex justify-between text-sm">
            <span className="text-[var(--color-text-muted)]">{slotLabel[entry.slot]}</span>
            <span className="font-medium text-right">{entry.meal.meal.name}</span>
          </li>
        ))}
      </ul>

      <div className="border-t border-[var(--color-border-light)] pt-3 flex justify-between text-sm" dir="ltr">
        <span className="text-[var(--color-text-muted)]">{t.sampleMenu.totalLabel}</span>
        <span className="font-medium">
          {Math.round(plan.totalKcal)} {t.dashboard.kcal} · {plan.totalProteinG}g {t.macros.protein}
        </span>
      </div>

      {savingsLabel && (
        <p className="mt-3 text-sm font-medium text-[var(--color-success)]">{savingsLabel}</p>
      )}
    </div>
  );
}

export default function SampleMenuView({ meals }: { meals: MealNutrition[] }) {
  const { t } = useI18n();
  const { restrictions, calories, proteinPlan, bodyWeightKg } = usePlanSelection();
  const selected = Array.from(restrictions);
  const hasRestrictions = selected.length > 0;

  const ranked = meals
    .map((m) => ({
      ...m,
      fits: selected.every((r) => m.meal.restrictions.includes(r)),
    }))
    .sort((a, b) => {
      if (a.fits !== b.fits) return a.fits ? -1 : 1;
      return Math.abs(a.totals.kcal - calories) - Math.abs(b.totals.kcal - calories);
    });

  const matchingCount = ranked.filter((m) => m.fits).length;

  const targetProteinG = calculateMacros(calories, proteinPlan, bodyWeightKg).proteinG;
  const { bestMatch, saver } = composeDayPlans(meals, calories, targetProteinG, selected);
  const savings = bestMatch && saver ? bestMatch.totalCostTHB - saver.totalCostTHB : 0;

  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <div className="mb-12 text-center">
        <p className="mb-2 text-sm font-semibold tracking-[0.3em] text-[var(--color-text-faint)] uppercase">
          {t.sampleMenu.eyebrow}
        </p>
        <h2 className="text-3xl sm:text-4xl font-bold mb-3">{t.sampleMenu.heading}</h2>
        <p className="text-[var(--color-text-muted)] max-w-xl mx-auto">{t.sampleMenu.subhead}</p>
        <p className="text-sm text-[var(--color-accent)] font-medium mt-3">
          {formatTemplate(t.sampleMenu.matchSummary, { matching: matchingCount, total: ranked.length })}
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {ranked.map(({ meal, totals, fits }) => (
          <div
            key={meal.id}
            className={`overflow-hidden rounded-2xl border border-[var(--color-border-light)] bg-[var(--color-elevated-light)] transition-opacity ${
              hasRestrictions && !fits ? "opacity-50" : ""
            }`}
          >
            <div className="relative h-40 w-full">
              <Image
                src={meal.image}
                alt={meal.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
              {hasRestrictions && fits && (
                <span className="absolute top-3 right-3 rounded-full bg-[var(--color-accent)] text-[var(--color-on-accent)] text-xs font-semibold px-3 py-1">
                  {t.sampleMenu.fitsYourPlan}
                </span>
              )}
            </div>
            <div className="p-6">
              <h3 className="font-semibold mb-1 min-h-12 line-clamp-2">{meal.name}</h3>
              <p
                className="text-2xl font-bold text-[var(--color-accent)] mb-4 whitespace-nowrap"
                dir="ltr"
              >
                {Math.round(totals.kcal)} {t.dashboard.kcal}
              </p>
              <ul className="text-sm text-[var(--color-text-muted)] space-y-1.5">
                <li className="flex justify-between">
                  <span>{t.macros.protein}</span>
                  <span className="font-medium text-[var(--foreground)]" dir="ltr">
                    {totals.proteinG}g
                  </span>
                </li>
                <li className="flex justify-between">
                  <span>{t.macros.carbs}</span>
                  <span className="font-medium text-[var(--foreground)]" dir="ltr">
                    {totals.carbsG}g
                  </span>
                </li>
                <li className="flex justify-between">
                  <span>{t.macros.fat}</span>
                  <span className="font-medium text-[var(--foreground)]" dir="ltr">
                    {totals.fatG}g
                  </span>
                </li>
                <li className="flex justify-between">
                  <span>{t.macros.fiber}</span>
                  <span className="font-medium text-[var(--foreground)]" dir="ltr">
                    {totals.fiberG}g
                  </span>
                </li>
              </ul>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center mb-10">
        <h3 className="text-2xl font-bold mb-2">{t.sampleMenu.dayPlanHeading}</h3>
        <p className="text-[var(--color-text-muted)] max-w-xl mx-auto">{t.sampleMenu.dayPlanSubhead}</p>
      </div>

      {bestMatch && saver ? (
        <div className="grid sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
          <DayPlanCard
            title={t.sampleMenu.recommendedPlan}
            badgeClass="bg-[var(--color-accent-muted)] text-[var(--color-accent)]"
            plan={bestMatch}
          />
          <DayPlanCard
            title={t.sampleMenu.saverPlan}
            badgeClass="bg-[var(--color-success)]/15 text-[var(--color-success)]"
            plan={saver}
            savingsLabel={
              savings > 0
                ? formatTemplate(t.sampleMenu.saveAmount, { amount: formatTHB(savings) })
                : undefined
            }
          />
        </div>
      ) : (
        <p className="text-center text-[var(--color-text-faint)]">{t.sampleMenu.noPlanAvailable}</p>
      )}
    </section>
  );
}
