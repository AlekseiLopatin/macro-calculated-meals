/**
 * Server Component: resolves nutrition for the whole recipe library once
 * (the only part of this that needs to run server-side / touch the USDA
 * snapshot) and hands the resolved list to WeeklyMenuView, a Client
 * Component that regenerates the actual preview plan reactively as the
 * visitor adjusts calories/restrictions/menu type in PlanConfigurator —
 * same live-update behavior the old fixed-schedule view had, just now
 * backed by the real filtering engine instead of a flag-but-don't-swap one.
 */
import { computeAllRecipeNutrition, RecipeNutrition } from "@/lib/recipeNutrition";
import { RECIPES } from "@/lib/recipes";
import WeeklyMenuView from "./WeeklyMenuView";

export default async function SampleMenu() {
  const allRecipeNutrition = await computeAllRecipeNutrition(RECIPES);
  const recipeNutritionList: RecipeNutrition[] = Array.from(allRecipeNutrition.values());

  return <WeeklyMenuView recipeNutritionList={recipeNutritionList} />;
}
