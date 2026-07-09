"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MacroBreakdown, MicronutrientTargets } from "@/lib/nutrition";
import { formatTHB } from "@/lib/pricing";
import { formatTemplate } from "@/i18n/types";
import { useI18n } from "@/i18n/LocaleProvider";

interface Props {
  macros: MacroBreakdown;
  micros: MicronutrientTargets;
  price: { perDay: number; total: number; discountPct: number; days: number };
}

const MACRO_KEYS: { key: keyof MacroBreakdown; color: string }[] = [
  { key: "proteinG", color: "bg-[var(--color-protein)]" },
  { key: "carbsG", color: "bg-[var(--color-carbs)]" },
  { key: "fatG", color: "bg-[var(--color-fat)]" },
  { key: "fiberG", color: "bg-[var(--color-fiber)]" },
];

const MICRO_KEYS: { key: keyof MicronutrientTargets; unit: string }[] = [
  { key: "calciumMg", unit: "mg" },
  { key: "ironMg", unit: "mg" },
  { key: "potassiumMg", unit: "mg" },
  { key: "magnesiumMg", unit: "mg" },
  { key: "zincMg", unit: "mg" },
  { key: "vitaminDMcg", unit: "mcg" },
  { key: "vitaminCMg", unit: "mg" },
  { key: "vitaminAMcg", unit: "mcg" },
  { key: "vitaminB12Mcg", unit: "mcg" },
  { key: "folateMcg", unit: "mcg" },
];

export default function NutritionDashboard({ macros, micros, price }: Props) {
  const { t } = useI18n();
  const [pulseKey, setPulseKey] = useState(0);

  useEffect(() => {
    setPulseKey((k) => k + 1);
  }, [macros, micros, price]);

  const maxMacroG = Math.max(macros.proteinG, macros.carbsG, macros.fatG, macros.fiberG);

  const macroLabels: Record<keyof MacroBreakdown, string> = {
    calories: "",
    proteinG: t.macros.protein,
    proteinKcal: "",
    fatG: t.macros.fat,
    fatKcal: "",
    carbsG: t.macros.carbs,
    carbsKcal: "",
    fiberG: t.macros.fiber,
  };

  const microLabels: Record<keyof MicronutrientTargets, string> = {
    calciumMg: t.micros.calcium,
    ironMg: t.micros.iron,
    potassiumMg: t.micros.potassium,
    magnesiumMg: t.micros.magnesium,
    zincMg: t.micros.zinc,
    vitaminDMcg: t.micros.vitaminD,
    vitaminCMg: t.micros.vitaminC,
    vitaminAMcg: t.micros.vitaminA,
    vitaminB12Mcg: t.micros.vitaminB12,
    folateMcg: t.micros.folate,
  };

  return (
    <div
      key={pulseKey}
      className="animate-dashboard-pulse sticky top-24 rounded-3xl border border-[var(--color-border-light)] bg-[var(--color-elevated-light)] p-6 sm:p-8 shadow-xl shadow-black/5"
    >
      <div className="flex items-baseline justify-between mb-6">
        <div>
          <p className="text-sm text-[var(--color-text-muted)]">{t.dashboard.yourDailyPlan}</p>
          <p className="text-3xl font-bold whitespace-nowrap" dir="ltr">
            {macros.calories.toLocaleString()} {t.dashboard.kcal}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-[var(--color-text-muted)]">{t.dashboard.estimatedTotal}</p>
          <p className="text-2xl font-bold text-[var(--color-accent)] whitespace-nowrap" dir="ltr">
            {formatTHB(price.total)}
          </p>
          {price.discountPct > 0 && (
            <p className="text-xs text-[var(--color-text-faint)]">
              {formatTemplate(t.dashboard.durationDiscount, { pct: price.discountPct })}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-3 mb-6">
        {MACRO_KEYS.map((row) => {
          const value = macros[row.key] as number;
          const pct = Math.round((value / maxMacroG) * 100);
          return (
            <div key={row.key}>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium">{macroLabels[row.key]}</span>
                <span className="text-[var(--color-text-muted)]" dir="ltr">
                  {value}g
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[var(--color-border-light)] overflow-hidden">
                <div
                  className={`h-full rounded-full ${row.color} transition-all duration-500`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs font-semibold tracking-wide text-[var(--color-text-faint)] uppercase mb-3">
        {t.dashboard.dailyMicronutrientTargets}
      </p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        {MICRO_KEYS.map((row) => (
          <div key={row.key} className="flex justify-between">
            <span className="text-[var(--color-text-muted)]">{microLabels[row.key]}</span>
            <span className="font-medium" dir="ltr">
              {micros[row.key]}
              {row.unit}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-6 text-xs text-[var(--color-text-faint)]">
        {formatTemplate(t.dashboard.footerLine, {
          perDay: formatTHB(price.perDay),
          days: price.days,
        })}
      </p>

      <Link
        href="/checkout"
        className="mt-4 block w-full rounded-full bg-[var(--color-accent)] text-[var(--color-on-accent)] text-center font-semibold px-6 py-3 hover:bg-[var(--color-accent-hover)] transition-colors"
      >
        {t.dashboard.subscribeNow}
      </Link>
    </div>
  );
}
