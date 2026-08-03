/**
 * Generates a meal plan from the recipe library — the replacement for the
 * old weekPlan.ts, which walked one fixed physical weekly menu and just
 * flagged (rather than avoided) days that conflicted with the customer's
 * restrictions.
 *
 * The old model's core bug: a fixed 7-dish-per-day schedule has no way to
 * substitute a conflicting dish, so picking almost any restriction blocked
 * checkout entirely. With a real recipe library, restrictions become an
 * actual filter — if a customer is nut-free, nut-containing recipes simply
 * never get selected, instead of getting selected-then-flagged-then-blocked.
 *
 * The one case that still needs surfacing clearly: a restriction
 * combination that leaves zero compliant recipes for some slot (e.g.
 * "gluten-free AND dairy-free AND meat-free" might exhaust the breakfast
 * options in a 48-recipe library). That's reported as a generation failure
 * up front, not discovered after the customer has filled out checkout.
 */
import { MenuType, Restriction } from "./nutrition";
import { RecipeNutrition } from "./recipeNutrition";
import { Recipe, RecipeSlot } from "./recipes";

export type PlanSlot = RecipeSlot;

const FULL_MENU_SLOTS: PlanSlot[] = ["breakfast", "lunch", "snack", "dinner"];
const LUNCH_ONLY_SLOTS: PlanSlot[] = ["lunch"];

// A lunch-only day is one standalone meal, not the full day's calorie
// target — sized as a generous but realistic single sitting.
export const LUNCH_SHARE_OF_DAILY_CALORIES = 0.37;

export interface PlanEntry {
  slot: PlanSlot;
  recipe: RecipeNutrition;
  scaledKcal: number;
  scaledProteinG: number;
  scaledGrams: number;
  // How much this entry's portion was scaled relative to the recipe's base
  // ingredient list — grocery-list aggregation multiplies each ingredient's
  // base grams by this to get the actual shopping quantity.
  scaleFactor: number;
}

export interface PlanDay {
  dayNumber: number; // 1-indexed
  entries: PlanEntry[];
  totalKcal: number;
  totalProteinG: number;
  totalCostTHB: number;
}

export interface GeneratedPlan {
  ok: true;
  days: PlanDay[];
  totalCostTHB: number;
}

export interface PlanGenerationFailure {
  ok: false;
  // Slots with zero compliant recipes for the given restrictions — the UI
  // can point directly at which restriction combination is unsatisfiable.
  unsatisfiableSlots: PlanSlot[];
}

export type PlanResult = GeneratedPlan | PlanGenerationFailure;

function recipeSatisfiesRestrictions(recipe: { restrictions: Restriction[] }, restrictions: Restriction[]): boolean {
  return restrictions.every((r) => recipe.restrictions.includes(r));
}

/**
 * Checks whether a plan can even be generated for this restriction set.
 * Deliberately takes the plain, static Recipe[] (recipes.ts's RECIPES) —
 * restriction/slot matching doesn't need resolved nutrition data, so this
 * runs synchronously, client-side, on every restriction toggle in the
 * configurator with no server round-trip and no async nutrition fetch.
 */
export function findUnsatisfiableSlots(recipes: Recipe[], restrictions: Restriction[], menuType: MenuType): PlanSlot[] {
  const slots = menuType === "lunchOnly" ? LUNCH_ONLY_SLOTS : FULL_MENU_SLOTS;

  return slots.filter((slot) => {
    const compliant = recipes.filter((r) => r.slot === slot && recipeSatisfiesRestrictions(r, restrictions));
    return compliant.length === 0;
  });
}

export function generateMealPlan(
  allRecipeNutrition: Map<string, RecipeNutrition>,
  targetKcal: number,
  restrictions: Restriction[],
  totalDays: number,
  menuType: MenuType
): PlanResult {
  const slots = menuType === "lunchOnly" ? LUNCH_ONLY_SLOTS : FULL_MENU_SLOTS;
  const recipes = Array.from(allRecipeNutrition.values());

  const compliantBySlot = new Map<PlanSlot, RecipeNutrition[]>();
  for (const slot of slots) {
    compliantBySlot.set(
      slot,
      recipes.filter((r) => r.recipe.slot === slot && recipeSatisfiesRestrictions(r.recipe, restrictions))
    );
  }

  const unsatisfiableSlots = slots.filter((slot) => (compliantBySlot.get(slot) ?? []).length === 0);
  if (unsatisfiableSlots.length > 0) {
    return { ok: false, unsatisfiableSlots };
  }

  const days: PlanDay[] = [];

  for (let dayIndex = 0; dayIndex < totalDays; dayIndex++) {
    const dayTargetKcal = menuType === "lunchOnly" ? targetKcal * LUNCH_SHARE_OF_DAILY_CALORIES : targetKcal;

    // Round-robin through each slot's compliant list so consecutive days
    // don't repeat the same dish while there's still variety left to use.
    const picks = slots.map((slot) => {
      const options = compliantBySlot.get(slot)!;
      return { slot, recipe: options[dayIndex % options.length] };
    });

    const baseDayKcal = picks.reduce((acc, p) => acc + p.recipe.totals.kcal, 0);
    const scaleFactor = baseDayKcal > 0 ? dayTargetKcal / baseDayKcal : 1;

    const entries: PlanEntry[] = picks.map(({ slot, recipe }) => {
      const baseGrams = recipe.recipe.ingredients.reduce((acc, ing) => acc + ing.grams, 0);
      return {
        slot,
        recipe,
        scaledKcal: Math.round(recipe.totals.kcal * scaleFactor),
        scaledProteinG: Math.round(recipe.totals.proteinG * scaleFactor * 10) / 10,
        scaledGrams: Math.round(baseGrams * scaleFactor),
        scaleFactor,
      };
    });

    const totalCostTHB = entries.reduce((acc, e) => {
      const baseGrams = e.recipe.recipe.ingredients.reduce((a, ing) => a + ing.grams, 0) || 1;
      return acc + e.recipe.costTHB * (e.scaledGrams / baseGrams);
    }, 0);

    days.push({
      dayNumber: dayIndex + 1,
      entries,
      totalKcal: Math.round(entries.reduce((acc, e) => acc + e.scaledKcal, 0)),
      totalProteinG: Math.round(entries.reduce((acc, e) => acc + e.scaledProteinG, 0) * 10) / 10,
      totalCostTHB: Math.round(totalCostTHB),
    });
  }

  return { ok: true, days, totalCostTHB: Math.round(days.reduce((acc, d) => acc + d.totalCostTHB, 0)) };
}
