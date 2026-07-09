import { MealNutrition } from "./meals";
import { Restriction } from "./nutrition";

export type MealSlot = "breakfast" | "lunch" | "dinner";

export interface DayPlanEntry {
  slot: MealSlot;
  meal: MealNutrition;
}

export interface DayPlan {
  entries: DayPlanEntry[];
  totalKcal: number;
  totalProteinG: number;
  totalCostTHB: number;
  score: number; // combined relative error vs target — lower is better
}

// How far a plan's score may exceed the best-matching plan's score and still be
// considered a valid "close enough" candidate for the cost-based Saver pick.
const SAVER_SCORE_TOLERANCE = 0.15;

/**
 * Searches every breakfast × lunch × dinner combination from the given meals
 * (already filtered to ones that satisfy `restrictions`) and returns:
 * - bestMatch: the combination closest to the calorie + protein targets
 * - saver: the cheapest combination among those close to that same target
 * Returns nulls if there isn't at least one breakfast and one main-course meal
 * satisfying the restrictions.
 */
export function composeDayPlans(
  meals: MealNutrition[],
  targetKcal: number,
  targetProteinG: number,
  restrictions: Restriction[]
): { bestMatch: DayPlan | null; saver: DayPlan | null } {
  const fits = (m: MealNutrition) => restrictions.every((r) => m.meal.restrictions.includes(r));

  const breakfasts = meals.filter((m) => m.meal.mealType === "breakfast" && fits(m));
  const mains = meals.filter((m) => m.meal.mealType === "main" && fits(m));

  if (breakfasts.length === 0 || mains.length === 0) {
    return { bestMatch: null, saver: null };
  }

  const candidates: DayPlan[] = [];

  for (const breakfast of breakfasts) {
    for (const lunch of mains) {
      for (const dinner of mains) {
        const entries: DayPlanEntry[] = [
          { slot: "breakfast", meal: breakfast },
          { slot: "lunch", meal: lunch },
          { slot: "dinner", meal: dinner },
        ];
        const totalKcal = entries.reduce((acc, e) => acc + e.meal.totals.kcal, 0);
        const totalProteinG = entries.reduce((acc, e) => acc + e.meal.totals.proteinG, 0);
        const totalCostTHB = entries.reduce((acc, e) => acc + e.meal.costTHB, 0);

        const kcalError = Math.abs(totalKcal - targetKcal) / targetKcal;
        const proteinError = Math.abs(totalProteinG - targetProteinG) / targetProteinG;

        candidates.push({
          entries,
          totalKcal: Math.round(totalKcal),
          totalProteinG: Math.round(totalProteinG * 10) / 10,
          totalCostTHB,
          score: kcalError + proteinError,
        });
      }
    }
  }

  const bestMatch = candidates.reduce((best, c) => (c.score < best.score ? c : best));
  const closeEnough = candidates.filter((c) => c.score <= bestMatch.score + SAVER_SCORE_TOLERANCE);
  const saver = closeEnough.reduce((cheapest, c) => (c.totalCostTHB < cheapest.totalCostTHB ? c : cheapest));

  return { bestMatch, saver };
}
