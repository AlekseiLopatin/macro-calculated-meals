/**
 * Aggregates a generated plan's ingredients into a shoppable grocery list —
 * the actual deliverable of the asset-light pivot. The old product handed
 * the customer cooked, delivered meals; this one hands them a list to shop
 * and cook themselves, so this is the thing that replaces "delivery" as
 * the core value.
 */
import { INGREDIENT_COST_THB_PER_100G } from "./ingredientCosts";
import { GeneratedPlan } from "./mealPlanGenerator";

export interface GroceryListItem {
  fdcId: number;
  label: string;
  totalGrams: number;
  estimatedCostTHB: number;
}

/**
 * One ingredient can appear under slightly different display labels across
 * recipes (e.g. "Brown rice" vs "Rice, brown, long-grain, cooked" isn't a
 * real case here since labels are consistent per fdcId in this library, but
 * different recipes could plausibly label the same fdcId differently in the
 * future). Aggregation keys strictly by fdcId — the label shown is whichever
 * one is encountered first — so quantities never silently split across two
 * list entries for the same actual ingredient.
 */
export function buildGroceryList(plan: GeneratedPlan): GroceryListItem[] {
  const totals = new Map<number, { label: string; grams: number }>();

  for (const day of plan.days) {
    for (const entry of day.entries) {
      for (const ingredient of entry.recipe.recipe.ingredients) {
        const grams = ingredient.grams * entry.scaleFactor;
        const existing = totals.get(ingredient.fdcId);
        if (existing) {
          existing.grams += grams;
        } else {
          totals.set(ingredient.fdcId, { label: ingredient.label, grams });
        }
      }
    }
  }

  const items: GroceryListItem[] = Array.from(totals.entries()).map(([fdcId, { label, grams }]) => {
    const roundedGrams = Math.round(grams);
    const per100g = INGREDIENT_COST_THB_PER_100G[fdcId] ?? 0;
    return {
      fdcId,
      label,
      totalGrams: roundedGrams,
      estimatedCostTHB: Math.round((per100g * roundedGrams) / 100),
    };
  });

  // Biggest-quantity items first — roughly mirrors how someone would
  // actually scan a shopping list (proteins/staples before garnishes).
  return items.sort((a, b) => b.totalGrams - a.totalGrams);
}

export function groceryListTotalCostTHB(items: GroceryListItem[]): number {
  return items.reduce((acc, item) => acc + item.estimatedCostTHB, 0);
}
