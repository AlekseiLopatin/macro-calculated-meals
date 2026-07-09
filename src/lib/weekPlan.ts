import { MealNutrition } from "./meals";
import { Restriction } from "./nutrition";
import { DayPlan, DayPlanEntry } from "./dayPlan";

export type PlanVariant = "recommended" | "saver";

export interface SubscriptionDayPlan extends DayPlan {
  dayNumber: number; // 1-indexed, from the start of the subscription
}

export interface DeliveryDrop {
  dropNumber: number;
  dayNumbers: number[];
  deliveryDate: string; // ISO date (YYYY-MM-DD)
  cutoffAt: string; // ISO datetime — orders lock the evening before delivery
}

export interface SubscriptionPlan {
  days: SubscriptionDayPlan[];
  deliveries: DeliveryDrop[];
  totalCostTHB: number;
}

// How far a plan's score may exceed the best-matching plan's score and still
// be considered a valid "close enough" candidate — mirrors dayPlan.ts.
const SCORE_TOLERANCE = 0.15;

// How many distinct close-fit combinations to rotate through across the
// subscription, so a multi-day order isn't just one meal repeated forever.
const VARIETY_POOL_SIZE = 5;

// Days per delivery drop — batches meals into a handful of drop-offs per
// week (growfood-style) instead of one delivery every single day, which
// keeps courier trips economical for a Thailand launch.
const DROP_SIZE_DAYS = 3;

function rankedCandidates(
  meals: MealNutrition[],
  targetKcal: number,
  targetProteinG: number,
  restrictions: Restriction[]
): DayPlan[] {
  const fits = (m: MealNutrition) => restrictions.every((r) => m.meal.restrictions.includes(r));
  const breakfasts = meals.filter((m) => m.meal.mealType === "breakfast" && fits(m));
  const mains = meals.filter((m) => m.meal.mealType === "main" && fits(m));
  if (breakfasts.length === 0 || mains.length === 0) return [];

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
  return candidates.sort((a, b) => a.score - b.score);
}

function buildDeliverySchedule(totalDays: number, startDate: Date): DeliveryDrop[] {
  const drops: DeliveryDrop[] = [];
  let dayCursor = 1;
  let dropNumber = 1;

  while (dayCursor <= totalDays) {
    const size = Math.min(DROP_SIZE_DAYS, totalDays - dayCursor + 1);
    const dayNumbers = Array.from({ length: size }, (_, j) => dayCursor + j);

    const deliveryDate = new Date(startDate);
    deliveryDate.setDate(deliveryDate.getDate() + dayCursor);

    const cutoffAt = new Date(deliveryDate);
    cutoffAt.setDate(cutoffAt.getDate() - 1);
    cutoffAt.setHours(18, 0, 0, 0);

    drops.push({
      dropNumber,
      dayNumbers,
      deliveryDate: deliveryDate.toISOString().slice(0, 10),
      cutoffAt: cutoffAt.toISOString(),
    });

    dayCursor += size;
    dropNumber += 1;
  }

  return drops;
}

/**
 * Builds a full subscription's worth of day plans (one per day of the
 * chosen duration) plus a batched delivery schedule. Rotates through the
 * top few close-fitting breakfast/lunch/dinner combinations so a longer
 * subscription isn't the exact same day repeated on loop. Returns null if
 * no combination of the given meals satisfies the restrictions at all.
 */
export function composeSubscriptionPlan(
  meals: MealNutrition[],
  targetKcal: number,
  targetProteinG: number,
  restrictions: Restriction[],
  variant: PlanVariant,
  totalDays: number,
  startDate: Date = new Date()
): SubscriptionPlan | null {
  const sorted = rankedCandidates(meals, targetKcal, targetProteinG, restrictions);
  if (sorted.length === 0) return null;

  const bestScore = sorted[0].score;
  const closeEnough = sorted.filter((c) => c.score <= bestScore + SCORE_TOLERANCE);

  const pool =
    variant === "saver"
      ? [...closeEnough].sort((a, b) => a.totalCostTHB - b.totalCostTHB).slice(0, VARIETY_POOL_SIZE)
      : sorted.slice(0, VARIETY_POOL_SIZE);

  const days: SubscriptionDayPlan[] = Array.from({ length: totalDays }, (_, i) => ({
    ...pool[i % pool.length],
    dayNumber: i + 1,
  }));

  const totalCostTHB = days.reduce((acc, d) => acc + d.totalCostTHB, 0);
  const deliveries = buildDeliverySchedule(totalDays, startDate);

  return { days, deliveries, totalCostTHB };
}
