"use client";

import { useEffect, useState } from "react";
import { LibraryItemNutrition } from "@/lib/ingredientLibrary";
import { IngredientNutrients, NUTRIENT_KEYS } from "@/lib/usda";
import { formatTHB } from "@/lib/pricing";
import { useI18n } from "@/i18n/LocaleProvider";
import { usePlanSelection } from "@/lib/PlanSelectionContext";

function sumNutrients(list: IngredientNutrients[]): IngredientNutrients {
  const totals = {} as IngredientNutrients;
  for (const key of NUTRIENT_KEYS) {
    totals[key] = Math.round(list.reduce((acc, n) => acc + n[key], 0) * 10) / 10;
  }
  return totals;
}

function PickButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm font-medium border transition-colors ${
        active
          ? "bg-[var(--color-accent)] text-[var(--color-on-accent)] border-[var(--color-accent)]"
          : "border-[var(--color-border-light)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)]"
      }`}
    >
      {label}
    </button>
  );
}

export default function DishConstructorView({ items }: { items: LibraryItemNutrition[] }) {
  const { t } = useI18n();
  const { restrictions } = usePlanSelection();
  const selectedRestrictions = Array.from(restrictions);

  const fits = (entry: LibraryItemNutrition) =>
    selectedRestrictions.every((r) => !entry.item.violates.includes(r));

  const proteins = items.filter((i) => i.item.category === "protein");
  const bases = items.filter((i) => i.item.category === "base");
  const vegetables = items.filter((i) => i.item.category === "vegetable");
  const extras = items.filter((i) => i.item.category === "extra");

  const availableProteins = proteins.filter(fits);

  const [proteinId, setProteinId] = useState(proteins[0]?.item.id ?? "");
  const [baseId, setBaseId] = useState(bases[0]?.item.id ?? "");
  const [vegIds, setVegIds] = useState<Set<string>>(
    new Set(vegetables[0] ? [vegetables[0].item.id] : [])
  );
  const [extraIds, setExtraIds] = useState<Set<string>>(new Set());

  // If the active dietary restrictions rule out the currently selected
  // protein, fall back to the first one that's still allowed.
  useEffect(() => {
    const current = proteins.find((p) => p.item.id === proteinId);
    if (current && !fits(current) && availableProteins.length > 0) {
      setProteinId(availableProteins[0].item.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restrictions]);

  const toggleSet = (set: Set<string>, setSet: (s: Set<string>) => void, id: string) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSet(next);
  };

  const selectedItems = [
    proteins.find((p) => p.item.id === proteinId),
    bases.find((b) => b.item.id === baseId),
    ...vegetables.filter((v) => vegIds.has(v.item.id)),
    ...extras.filter((e) => extraIds.has(e.item.id)),
  ].filter((x): x is LibraryItemNutrition => Boolean(x));

  const totals = sumNutrients(selectedItems.map((i) => i.nutrients));
  const totalCost = selectedItems.reduce((acc, i) => acc + i.costTHB, 0);

  return (
    <section id="constructor" className="mx-auto max-w-6xl px-6 py-24">
      <div className="mb-12 text-center">
        <p className="mb-2 text-sm font-semibold tracking-[0.3em] text-[var(--color-text-faint)] uppercase">
          {t.constructor.eyebrow}
        </p>
        <h2 className="text-3xl sm:text-4xl font-bold mb-3">{t.constructor.heading}</h2>
        <p className="text-[var(--color-text-muted)] max-w-xl mx-auto">{t.constructor.subhead}</p>
      </div>

      <div className="grid lg:grid-cols-[1.2fr_1fr] gap-12">
        <div className="space-y-10">
          <div>
            <h3 className="font-semibold mb-3">{t.constructor.chooseProtein}</h3>
            <div className="flex flex-wrap gap-2">
              {availableProteins.map((p) => (
                <PickButton
                  key={p.item.id}
                  label={p.item.label}
                  active={p.item.id === proteinId}
                  onClick={() => setProteinId(p.item.id)}
                />
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3">{t.constructor.chooseBase}</h3>
            <div className="flex flex-wrap gap-2">
              {bases.map((b) => (
                <PickButton
                  key={b.item.id}
                  label={b.item.label}
                  active={b.item.id === baseId}
                  onClick={() => setBaseId(b.item.id)}
                />
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3">{t.constructor.chooseVegetables}</h3>
            <div className="flex flex-wrap gap-2">
              {vegetables.map((v) => (
                <PickButton
                  key={v.item.id}
                  label={v.item.label}
                  active={vegIds.has(v.item.id)}
                  onClick={() => toggleSet(vegIds, setVegIds, v.item.id)}
                />
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3">{t.constructor.chooseExtras}</h3>
            <div className="flex flex-wrap gap-2">
              {extras.map((e) => (
                <PickButton
                  key={e.item.id}
                  label={e.item.label}
                  active={extraIds.has(e.item.id)}
                  onClick={() => toggleSet(extraIds, setExtraIds, e.item.id)}
                />
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="sticky top-24 rounded-3xl border border-[var(--color-border-light)] bg-[var(--color-elevated-light)] p-6 sm:p-8 shadow-xl shadow-black/5">
            <div className="flex items-baseline justify-between mb-6">
              <div>
                <p className="text-sm text-[var(--color-text-muted)]">{t.constructor.yourBowl}</p>
                <p className="text-3xl font-bold" dir="ltr">
                  {Math.round(totals.kcal)} {t.dashboard.kcal}
                </p>
              </div>
              <p className="text-2xl font-bold text-[var(--color-accent)]" dir="ltr">
                {formatTHB(totalCost)}
              </p>
            </div>
            <ul className="text-sm text-[var(--color-text-muted)] space-y-2">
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
      </div>
    </section>
  );
}
