/**
 * SUPERSEDED — see the deprecation note at the top of weeklyMenu.ts. This
 * file's DeliveryDrop/buildDeliverySchedule/DROP_SIZE_DAYS model a courier
 * schedule for a physical meal-delivery business that no longer exists in
 * the asset-light pivot. composeSubscriptionPlan's restriction handling
 * (flag-and-block instead of filter-and-substitute) is the exact bug that
 * motivated mealPlanGenerator.ts's design — don't extend this file, use
 * generateMealPlan() instead.
 *
 * Still imported by the pre-pivot UI (CheckoutView, api/checkout/route.ts)
 * — left in place until that layer is rewired onto the new engine.
 */
import { MenuType, Restriction } from "./nutrition";
import { WeekDay, WeeklyDishNutrition, WeeklySlot, WEEKLY_SLOTS } from "./weeklyMenu";

export interface SubscriptionDayEntry {
  slot: WeeklySlot;
  dish: WeeklyDishNutrition;
  scaledKcal: number;
  scaledProteinG: number;
  scaledGrams: number;
}

export interface SubscriptionDayPlan {
  dayNumber: number; // 1-indexed from the start of the subscription
  weekDay: WeekDay;
  date: string; // ISO calendar date this meal-day is actually delivered
  entries: SubscriptionDayEntry[];
  totalKcal: number;
  totalProteinG: number;
  totalCostTHB: number;
  hasExcludedIngredient: boolean;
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
  hasConflicts: boolean; // true if any day contains a dish the customer excluded
}

// Days per delivery drop — batches meals into a handful of drop-offs per
// week (growfood-style) instead of one delivery every single day, which
// keeps courier trips economical for a Thailand launch.
const DROP_SIZE_DAYS = 3;

// A lunch-only day is one standalone meal, not the full day's calorie
// target — sized as a generous but realistic single sitting. Independent of
// pricing.ts's LUNCH_ONLY_SHARE, which is a cost decision, not a nutrition one.
export const LUNCH_SHARE_OF_DAILY_CALORIES = 0.37;

// Date.getDay() is 0=Sunday..6=Saturday; WEEK_DAYS in weeklyMenu.ts is Monday-first.
const JS_DAY_TO_WEEKDAY: WeekDay[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

function buildDeliverySchedule(days: SubscriptionDayPlan[]): DeliveryDrop[] {
  const drops: DeliveryDrop[] = [];
  let cursor = 0;
  let dropNumber = 1;

  while (cursor < days.length) {
    const size = Math.min(DROP_SIZE_DAYS, days.length - cursor);
    const chunk = days.slice(cursor, cursor + size);
    const dayNumbers = chunk.map((d) => d.dayNumber);

    const deliveryDate = new Date(chunk[0].date);
    const cutoffAt = new Date(deliveryDate);
    cutoffAt.setDate(cutoffAt.getDate() - 1);
    cutoffAt.setHours(18, 0, 0, 0);

    drops.push({
      dropNumber,
      dayNumbers,
      deliveryDate: deliveryDate.toISOString().slice(0, 10),
      cutoffAt: cutoffAt.toISOString(),
    });

    cursor += size;
    dropNumber += 1;
  }

  return drops;
}

/**
 * Builds a subscription's worth of day plans by walking the fixed weekly
 * menu (weeklyMenu.ts) starting from the actual weekday of `startDate`,
 * skipping Sunday unless `includeSunday` is set, until `totalMealDays` days
 * are filled. `menuType === "lunchOnly"` includes just the lunch slot,
 * scaled to a single-meal-sized share of the calorie target rather than the
 * full day. Flags `hasExcludedIngredient` per day (and `hasConflicts`
 * overall) instead of searching for a substitute, since the fixed menu has
 * no per-customer swaps yet.
 */
export function composeSubscriptionPlan(
  weeklyMenu: Record<WeekDay, WeeklyDishNutrition[]>,
  targetKcal: number,
  restrictions: Restriction[],
  totalMealDays: number,
  menuType: MenuType,
  includeSunday: boolean,
  startDate: Date = new Date()
): SubscriptionPlan {
  let hasConflicts = false;
  const days: SubscriptionDayPlan[] = [];
  let calendarOffset = 0;

  while (days.length < totalMealDays) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + calendarOffset);
    const weekDay = JS_DAY_TO_WEEKDAY[date.getDay()];
    calendarOffset++;

    if (weekDay === "sun" && !includeSunday) continue;

    const dayDishes = weeklyMenu[weekDay];
    const bySlot = {} as Record<WeeklySlot, WeeklyDishNutrition>;
    for (const d of dayDishes) bySlot[d.dish.slot] = d;

    const slotsForDay: WeeklySlot[] = menuType === "lunchOnly" ? ["lunch"] : WEEKLY_SLOTS;
    const dayTargetKcal = menuType === "lunchOnly" ? targetKcal * LUNCH_SHARE_OF_DAILY_CALORIES : targetKcal;

    const baseDayKcal = slotsForDay.reduce((acc, slot) => acc + (bySlot[slot]?.totals.kcal ?? 0), 0);
    const scaleFactor = baseDayKcal > 0 ? dayTargetKcal / baseDayKcal : 1;

    const entries: SubscriptionDayEntry[] = slotsForDay
      .filter((slot) => bySlot[slot])
      .map((slot) => {
        const dish = bySlot[slot];
        const grams = dish.dish.ingredients.reduce((acc, ing) => acc + ing.grams, 0);
        return {
          slot,
          dish,
          scaledKcal: Math.round(dish.totals.kcal * scaleFactor),
          scaledProteinG: Math.round(dish.totals.proteinG * scaleFactor * 10) / 10,
          scaledGrams: Math.round(grams * scaleFactor),
        };
      });

    const dayHasConflict = entries.some((e) => !restrictions.every((r) => e.dish.dish.restrictions.includes(r)));
    if (dayHasConflict) hasConflicts = true;

    const totalCostTHB = entries.reduce((acc, e) => {
      const baseGrams = e.dish.dish.ingredients.reduce((a, ing) => a + ing.grams, 0) || 1;
      return acc + e.dish.costTHB * (e.scaledGrams / baseGrams);
    }, 0);

    days.push({
      dayNumber: days.length + 1,
      weekDay,
      date: date.toISOString().slice(0, 10),
      entries,
      totalKcal: Math.round(entries.reduce((acc, e) => acc + e.scaledKcal, 0)),
      totalProteinG: Math.round(entries.reduce((acc, e) => acc + e.scaledProteinG, 0) * 10) / 10,
      totalCostTHB: Math.round(totalCostTHB),
      hasExcludedIngredient: dayHasConflict,
    });
  }

  const totalCostTHB = days.reduce((acc, d) => acc + d.totalCostTHB, 0);
  const deliveries = buildDeliverySchedule(days);

  return { days, deliveries, totalCostTHB, hasConflicts };
}
