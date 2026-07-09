import { CaloriePlan, Duration, DURATIONS } from "./nutrition";

// Base price per day (THB) scales with calorie plan (more food = more cost).
// Benchmarked against Thai premium meal-prep delivery pricing (~200-350 THB/meal, 3 meals/day).
const PRICE_PER_DAY: Record<CaloriePlan, number> = {
  1800: 650,
  2000: 700,
  2200: 750,
  2500: 850,
  3000: 950,
};

// Longer commitments earn a per-day discount.
const DURATION_DISCOUNT: Record<Duration, number> = {
  "1week": 0,
  "2weeks": 0.03,
  "3weeks": 0.05,
  "1month": 0.08,
  "2months": 0.12,
};

export function calculatePrice(calories: CaloriePlan, duration: Duration) {
  const days = DURATIONS.find((d) => d.id === duration)!.days;
  const perDay = PRICE_PER_DAY[calories];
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
