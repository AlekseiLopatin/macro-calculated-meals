/**
 * Resolves a Recipe's ingredients into totals + per-ingredient breakdown +
 * estimated cost. Same job as the old meals.ts computeIngredientsNutrition,
 * adapted for the new Recipe shape.
 *
 * Nutrition lookup tries the local snapshot first (see nutritionSnapshot.ts)
 * and only falls back to a live USDA call for an fdcId that isn't in the
 * snapshot yet — e.g. a newly added ingredient before the snapshot has been
 * regenerated. This removes the live API from the hot path for every
 * ingredient that's already been through scripts/generateNutritionSnapshot.ts,
 * without breaking anything for ones that haven't yet.
 */
import { getIngredientNutrientsByFdcId, IngredientNutrients, NUTRIENT_KEYS, NutrientKey } from "./usda";
import { INGREDIENT_COST_THB_PER_100G } from "./ingredientCosts";
import { NUTRITION_SNAPSHOT } from "./nutritionSnapshot";
import { Recipe, RecipeIngredient } from "./recipes";

export interface RecipeIngredientResult {
  label: string;
  grams: number;
  nutrients: IngredientNutrients | null; // null if both snapshot and live lookup failed
}

export interface RecipeNutrition {
  recipe: Recipe;
  totals: IngredientNutrients;
  ingredients: RecipeIngredientResult[];
  costTHB: number;
}

function scale(per100g: IngredientNutrients, grams: number): IngredientNutrients {
  const factor = grams / 100;
  const scaled = {} as IngredientNutrients;
  for (const key of Object.keys(per100g) as NutrientKey[]) {
    scaled[key] = Math.round(per100g[key] * factor * 10) / 10;
  }
  return scaled;
}

function sum(list: IngredientNutrients[]): IngredientNutrients {
  const totals = {} as IngredientNutrients;
  for (const key of NUTRIENT_KEYS) {
    totals[key] = Math.round(list.reduce((acc, n) => acc + n[key], 0) * 10) / 10;
  }
  return totals;
}

async function resolvePer100g(fdcId: number): Promise<IngredientNutrients> {
  const snapshot = NUTRITION_SNAPSHOT[fdcId];
  if (snapshot) return snapshot;
  // Not in the snapshot yet (e.g. a newly added ingredient) — fall back to
  // a live call so the app still works, just without the speed/reliability
  // win for that one ingredient until the snapshot is regenerated.
  return getIngredientNutrientsByFdcId(fdcId);
}

function estimateCostTHB(ingredients: RecipeIngredient[]): number {
  const total = ingredients.reduce((acc, ing) => {
    const per100g = INGREDIENT_COST_THB_PER_100G[ing.fdcId] ?? 0;
    return acc + (per100g * ing.grams) / 100;
  }, 0);
  return Math.round(total);
}

export async function computeRecipeNutrition(recipe: Recipe): Promise<RecipeNutrition> {
  const resolvedIngredients = await Promise.all(
    recipe.ingredients.map(async (ing): Promise<RecipeIngredientResult> => {
      try {
        const per100g = await resolvePer100g(ing.fdcId);
        return { label: ing.label, grams: ing.grams, nutrients: scale(per100g, ing.grams) };
      } catch {
        return { label: ing.label, grams: ing.grams, nutrients: null };
      }
    })
  );

  const resolved = resolvedIngredients.map((i) => i.nutrients).filter((n): n is IngredientNutrients => n !== null);
  const totals = sum(resolved);

  return { recipe, totals, ingredients: resolvedIngredients, costTHB: estimateCostTHB(recipe.ingredients) };
}

export async function computeAllRecipeNutrition(recipes: Recipe[]): Promise<Map<string, RecipeNutrition>> {
  const entries = await Promise.all(recipes.map(async (r) => [r.id, await computeRecipeNutrition(r)] as const));
  return new Map(entries);
}
