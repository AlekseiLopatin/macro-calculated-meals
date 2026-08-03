export type CaloriePlan = 1800 | 2000 | 2200 | 2500 | 3000;
export type Duration = "1week" | "2weeks" | "3weeks" | "1month" | "2months";
export type MenuType = "full" | "lunchOnly";
export type Restriction =
  // allergens
  | "gluten-free"
  | "lactose-free"
  | "eggs-free"
  | "nut-free"
  | "honey-free"
  | "seafood-free"
  | "mustard-free"
  // desserts, baking & sugar
  | "sugar-free"
  | "dessert-free"
  // meat & fish
  | "meat-free"
  | "pork-free"
  | "red-meat-free"
  | "poultry-free"
  | "fish-free"
  // vegetables
  | "spicy-free"
  | "mushroom-free"
  | "onion-free"
  // staples
  | "rice-free"
  | "pasta-free"
  | "potato-free"
  | "bread-free";

export type RestrictionCategoryId = "allergens" | "desserts" | "meatFish" | "vegetables" | "staples";

export interface RestrictionCategory {
  id: RestrictionCategoryId;
  restrictions: Restriction[];
}

// Grouping used by the categorized exclusion picker — mirrors how a kitchen
// actually organizes "things to leave out" (allergens vs. staple swaps vs.
// meat/fish specifics) rather than one flat list.
export const RESTRICTION_CATEGORIES: RestrictionCategory[] = [
  {
    id: "allergens",
    restrictions: ["gluten-free", "lactose-free", "eggs-free", "nut-free", "honey-free", "seafood-free", "mustard-free"],
  },
  { id: "desserts", restrictions: ["sugar-free", "dessert-free"] },
  { id: "meatFish", restrictions: ["meat-free", "pork-free", "red-meat-free", "poultry-free", "fish-free"] },
  { id: "vegetables", restrictions: ["spicy-free", "mushroom-free", "onion-free"] },
  { id: "staples", restrictions: ["rice-free", "pasta-free", "potato-free", "bread-free"] },
];

export const CALORIE_PLANS: CaloriePlan[] = [1800, 2000, 2200, 2500, 3000];

// Weeks rather than raw days — the fixed weekly menu (and the optional
// Sunday day-off) means "how many weeks" is the meaningful unit now.
export const DURATIONS: { id: Duration; weeks: number }[] = [
  { id: "1week", weeks: 1 },
  { id: "2weeks", weeks: 2 },
  { id: "3weeks", weeks: 3 },
  { id: "1month", weeks: 4 },
  { id: "2months", weeks: 8 },
];

export const RESTRICTIONS: { id: Restriction }[] = RESTRICTION_CATEGORIES.flatMap((c) =>
  c.restrictions.map((id) => ({ id }))
);

export interface MacroBreakdown {
  calories: number;
  proteinG: number;
  proteinKcal: number;
  fatG: number;
  fatKcal: number;
  carbsG: number;
  carbsKcal: number;
  fiberG: number;
}

export interface MicronutrientTargets {
  calciumMg: number;
  ironMg: number;
  potassiumMg: number;
  magnesiumMg: number;
  zincMg: number;
  vitaminDMcg: number;
  vitaminCMg: number;
  vitaminAMcg: number;
  vitaminB12Mcg: number;
  folateMcg: number;
}

// Reference daily values at a 2000 kcal diet (FDA/NIH adult reference intakes),
// scaled linearly with the chosen calorie plan since micronutrient needs track
// overall energy/food intake for a whole-food meal delivery service.
const MICRO_REFERENCE_AT_2000KCAL: MicronutrientTargets = {
  calciumMg: 1300,
  ironMg: 18,
  potassiumMg: 4700,
  magnesiumMg: 420,
  zincMg: 11,
  vitaminDMcg: 20,
  vitaminCMg: 90,
  vitaminAMcg: 900,
  vitaminB12Mcg: 2.4,
  folateMcg: 400,
};

// A high-protein split that doesn't need a bodyweight input: protein and fat
// each get a fixed share of calories, carbs fill the remainder. Removes the
// g/kg-bodyweight decision from the customer entirely while still reading as
// "high protein" at every calorie tier.
const PROTEIN_CALORIE_SHARE = 0.3;
const FAT_CALORIE_SHARE = 0.3; // 30% of total calories, standard moderate-fat target
const FIBER_PER_1000_KCAL = 14; // Institute of Medicine guideline

export function calculateMacros(calories: CaloriePlan): MacroBreakdown {
  const proteinKcal = Math.round(calories * PROTEIN_CALORIE_SHARE);
  const proteinG = Math.round(proteinKcal / 4);

  const fatKcal = Math.round(calories * FAT_CALORIE_SHARE);
  const fatG = Math.round(fatKcal / 9);

  const carbsKcal = Math.max(calories - proteinKcal - fatKcal, 0);
  const carbsG = Math.round(carbsKcal / 4);

  const fiberG = Math.round((calories / 1000) * FIBER_PER_1000_KCAL);

  return { calories, proteinG, proteinKcal, fatG, fatKcal, carbsG, carbsKcal, fiberG };
}

export function calculateMicronutrients(calories: CaloriePlan): MicronutrientTargets {
  const scale = calories / 2000;
  const round = (n: number) => Math.round(n * scale * 10) / 10;
  return {
    calciumMg: round(MICRO_REFERENCE_AT_2000KCAL.calciumMg),
    ironMg: round(MICRO_REFERENCE_AT_2000KCAL.ironMg),
    potassiumMg: round(MICRO_REFERENCE_AT_2000KCAL.potassiumMg),
    magnesiumMg: round(MICRO_REFERENCE_AT_2000KCAL.magnesiumMg),
    zincMg: round(MICRO_REFERENCE_AT_2000KCAL.zincMg),
    vitaminDMcg: round(MICRO_REFERENCE_AT_2000KCAL.vitaminDMcg),
    vitaminCMg: round(MICRO_REFERENCE_AT_2000KCAL.vitaminCMg),
    vitaminAMcg: round(MICRO_REFERENCE_AT_2000KCAL.vitaminAMcg),
    vitaminB12Mcg: round(MICRO_REFERENCE_AT_2000KCAL.vitaminB12Mcg),
    folateMcg: round(MICRO_REFERENCE_AT_2000KCAL.folateMcg),
  };
}
