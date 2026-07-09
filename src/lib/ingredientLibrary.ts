import { getIngredientNutrientsByFdcId, IngredientNutrients, NUTRIENT_KEYS, NutrientKey } from "./usda";
import { INGREDIENT_COST_THB_PER_100G } from "./ingredientCosts";
import { Restriction } from "./nutrition";

export type ComponentCategory = "protein" | "base" | "vegetable" | "extra";

export interface LibraryIngredient {
  id: string;
  fdcId: number;
  description: string; // exact USDA description, for auditing the match
  label: string;
  category: ComponentCategory;
  grams: number;
  // Restrictions this ingredient does NOT satisfy (used to filter the picker).
  violates: Restriction[];
}

export const INGREDIENT_LIBRARY: LibraryIngredient[] = [
  {
    id: "chicken",
    fdcId: 171477,
    description: "Chicken, broilers or fryers, breast, meat only, cooked, roasted",
    label: "Grilled Chicken Breast",
    category: "protein",
    grams: 180,
    violates: ["meat-free"],
  },
  {
    id: "salmon",
    fdcId: 171999,
    description: "Fish, salmon, chinook, cooked, dry heat",
    label: "Baked Salmon",
    category: "protein",
    grams: 150,
    violates: ["fish-free"],
  },
  {
    id: "eggs",
    fdcId: 172187,
    description: "Egg, whole, cooked, scrambled",
    label: "Scrambled Eggs",
    category: "protein",
    grams: 150,
    violates: ["eggs-free"],
  },
  {
    id: "black-beans-protein",
    fdcId: 173735,
    description: "Beans, black, mature seeds, cooked, boiled, without salt",
    label: "Black Beans",
    category: "protein",
    grams: 150,
    violates: [],
  },
  {
    id: "brown-rice",
    fdcId: 169704,
    description: "Rice, brown, long-grain, cooked",
    label: "Brown Rice",
    category: "base",
    grams: 150,
    violates: [],
  },
  {
    id: "quinoa",
    fdcId: 168917,
    description: "Quinoa, cooked",
    label: "Quinoa",
    category: "base",
    grams: 150,
    violates: [],
  },
  {
    id: "sweet-potato",
    fdcId: 168483,
    description: "Sweet potato, cooked, baked in skin, flesh, without salt",
    label: "Sweet Potato",
    category: "base",
    grams: 180,
    violates: [],
  },
  {
    id: "broccoli",
    fdcId: 169967,
    description: "Broccoli, cooked, boiled, drained, without salt",
    label: "Steamed Broccoli",
    category: "vegetable",
    grams: 100,
    violates: [],
  },
  {
    id: "spinach",
    fdcId: 168463,
    description: "Spinach, cooked, boiled, drained, without salt",
    label: "Sauteed Spinach",
    category: "vegetable",
    grams: 80,
    violates: [],
  },
  {
    id: "bell-pepper",
    fdcId: 170108,
    description: "Peppers, sweet, red, raw",
    label: "Red Bell Pepper",
    category: "vegetable",
    grams: 80,
    violates: [],
  },
  {
    id: "avocado",
    fdcId: 171705,
    description: "Avocados, raw, all commercial varieties",
    label: "Avocado",
    category: "vegetable",
    grams: 50,
    violates: [],
  },
  {
    id: "olive-oil",
    fdcId: 171413,
    description: "Oil, olive, salad or cooking",
    label: "Olive Oil Drizzle",
    category: "extra",
    grams: 10,
    violates: [],
  },
];

export interface LibraryItemNutrition {
  item: LibraryIngredient;
  nutrients: IngredientNutrients;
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

export async function getIngredientLibraryNutrition(): Promise<LibraryItemNutrition[]> {
  return Promise.all(
    INGREDIENT_LIBRARY.map(async (item): Promise<LibraryItemNutrition> => {
      try {
        const per100g = await getIngredientNutrientsByFdcId(item.fdcId);
        const costTHB = Math.round(((INGREDIENT_COST_THB_PER_100G[item.fdcId] ?? 0) * item.grams) / 100);
        return { item, nutrients: scale(per100g, item.grams), costTHB };
      } catch {
        const zero = Object.fromEntries(NUTRIENT_KEYS.map((k) => [k, 0])) as IngredientNutrients;
        return { item, nutrients: zero, costTHB: 0 };
      }
    })
  );
}
