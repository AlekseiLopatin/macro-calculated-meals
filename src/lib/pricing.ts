import { CaloriePlan, Duration, DURATIONS, MenuType } from "./nutrition";

// Base price per meal-day (THB) for the full menu, scales with calorie plan.
// Benchmarked against Thai premium meal-prep delivery pricing (~200-350 THB/meal, 3-4 meals/day).
const PRICE_PER_DAY: Record<CaloriePlan, number> = {
  1800: 650,
  2000: 700,
  2200: 750,
  2500: 850,
  3000: 950,
};

// Lunch-only is a single standalone meal, not a quarter of the full menu's
// cost — priced as a share of the full-menu per-day price.
const LUNCH_ONLY_SHARE = 0.4;

// Longer commitments earn a per-day discount.
const DURATION_DISCOUNT: Record<Duration, number> = {
  "1week": 0,
  "2weeks": 0.03,
  "3weeks": 0.05,
  "1month": 0.08,
  "2months": 0.12,
};

export function calculatePrice(calories: CaloriePlan, duration: Duration, menuType: MenuType, includeSunday: boolean) {
  const weeks = DURATIONS.find((d) => d.id === duration)!.weeks;
  const mealDaysPerWeek = includeSunday ? 7 : 6;
  const days = weeks * mealDaysPerWeek;

  const perDay = Math.round(PRICE_PER_DAY[calories] * (menuType === "lunchOnly" ? LUNCH_ONLY_SHARE : 1));
  const discount = DURATION_DISCOUNT[duration];
  const total = perDay * days * (1 - discount);

  return {
    perDay,
    discountPct: Math.round(discount * 100),
    total: Math.round(total / 10) * 10,
    days,
  };
}

export function formatTHB(amount: number) {
  return `฿${amount.toLocaleString("en-US")}`;
}
