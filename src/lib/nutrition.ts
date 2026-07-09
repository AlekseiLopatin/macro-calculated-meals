export type CaloriePlan = 1800 | 2000 | 2200 | 2500 | 3000;
export type ProteinPlan = 1 | 1.5 | 2; // grams per kg bodyweight
export type Duration = "1week" | "2weeks" | "3weeks" | "1month" | "2months";
export type Restriction =
  | "gluten-free"
  | "lactose-free"
  | "sugar-free"
  | "meat-free"
  | "eggs-free"
  | "fish-free"
  | "spicy-free";

export const CALORIE_PLANS: CaloriePlan[] = [1800, 2000, 2200, 2500, 3000];
export const PROTEIN_PLANS: ProteinPlan[] = [1, 1.5, 2];

export const DURATIONS: { id: Duration; days: number }[] = [
  { id: "1week", days: 7 },
  { id: "2weeks", days: 14 },
  { id: "3weeks", days: 21 },
  { id: "1month", days: 30 },
  { id: "2months", days: 60 },
];

export const RESTRICTIONS: { id: Restriction }[] = [
  { id: "gluten-free" },
  { id: "lactose-free" },
  { id: "sugar-free" },
  { id: "meat-free" },
  { id: "eggs-free" },
  { id: "fish-free" },
  { id: "spicy-free" },
];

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

const FAT_CALORIE_SHARE = 0.3; // 30% of total calories, standard moderate-fat target
const FIBER_PER_1000_KCAL = 14; // Institute of Medicine guideline

export function calculateMacros(
  calories: CaloriePlan,
  proteinPlan: ProteinPlan,
  bodyWeightKg: number
): MacroBreakdown {
  const proteinG = Math.round(proteinPlan * bodyWeightKg);
  const proteinKcal = proteinG * 4;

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
