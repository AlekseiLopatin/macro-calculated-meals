import { getIngredientNutrientsByFdcId, IngredientNutrients, NUTRIENT_KEYS, NutrientKey } from "./usda";
import { Restriction } from "./nutrition";
import { INGREDIENT_COST_THB_PER_100G } from "./ingredientCosts";

export interface MealIngredient {
  fdcId: number; // USDA FoodData Central ID — verified against `description` below
  description: string; // the exact USDA description, for auditing the match
  label: string; // display name shown on the site
  grams: number;
}

export type MealType = "breakfast" | "main";

export interface Meal {
  id: string;
  name: string;
  image: string; // path under /public
  mealType: MealType; // which daily slot(s) this meal can fill
  ingredients: MealIngredient[];
  // Restrictions this meal satisfies, based on its actual ingredient list above.
  // "meat-free" means no red meat/poultry (a pescatarian dish can still be meat-free
  // but not fish-free — the two tags are independent, matching the configurator).
  restrictions: Restriction[];
}

export const SAMPLE_MEALS: Meal[] = [
  {
    id: "grilled-chicken-bowl",
    name: "Grilled Chicken & Brown Rice Bowl",
    image: "/images/meals/grilled-chicken-bowl.jpg",
    mealType: "main",
    ingredients: [
      {
        fdcId: 171477,
        description: "Chicken, broilers or fryers, breast, meat only, cooked, roasted",
        label: "Grilled chicken breast",
        grams: 180,
      },
      {
        fdcId: 169704,
        description: "Rice, brown, long-grain, cooked",
        label: "Brown rice",
        grams: 150,
      },
      {
        fdcId: 169967,
        description: "Broccoli, cooked, boiled, drained, without salt",
        label: "Steamed broccoli",
        grams: 100,
      },
      { fdcId: 171413, description: "Oil, olive, salad or cooking", label: "Olive oil", grams: 10 },
    ],
    restrictions: [
      "gluten-free",
      "lactose-free",
      "sugar-free",
      "eggs-free",
      "fish-free",
      "spicy-free",
      "nut-free",
      "honey-free",
      "seafood-free",
      "mustard-free",
      "dessert-free",
      "pork-free",
      "red-meat-free",
      "mushroom-free",
      "onion-free",
      "pasta-free",
      "potato-free",
      "bread-free",
    ],
  },
  {
    id: "salmon-sweet-potato",
    name: "Salmon & Sweet Potato",
    image: "/images/meals/salmon-sweet-potato.jpg",
    mealType: "main",
    ingredients: [
      {
        fdcId: 171999,
        description: "Fish, salmon, chinook, cooked, dry heat",
        label: "Baked salmon",
        grams: 150,
      },
      {
        fdcId: 168483,
        description: "Sweet potato, cooked, baked in skin, flesh, without salt",
        label: "Roasted sweet potato",
        grams: 180,
      },
      {
        fdcId: 168463,
        description: "Spinach, cooked, boiled, drained, without salt",
        label: "Sauteed spinach",
        grams: 80,
      },
    ],
    restrictions: [
      "gluten-free",
      "lactose-free",
      "sugar-free",
      "meat-free",
      "eggs-free",
      "spicy-free",
      "nut-free",
      "honey-free",
      "seafood-free",
      "mustard-free",
      "dessert-free",
      "pork-free",
      "red-meat-free",
      "poultry-free",
      "mushroom-free",
      "onion-free",
      "rice-free",
      "pasta-free",
      "bread-free",
    ],
  },
  {
    id: "egg-veggie-scramble",
    name: "Egg & Veggie Scramble",
    image: "/images/meals/egg-veggie-scramble.jpg",
    mealType: "breakfast",
    ingredients: [
      {
        fdcId: 172187,
        description: "Egg, whole, cooked, scrambled",
        label: "Scrambled eggs",
        grams: 150,
      },
      {
        fdcId: 168463,
        description: "Spinach, cooked, boiled, drained, without salt",
        label: "Spinach",
        grams: 60,
      },
      {
        fdcId: 171705,
        description: "Avocados, raw, all commercial varieties",
        label: "Avocado",
        grams: 50,
      },
    ],
    restrictions: [
      "gluten-free",
      "lactose-free",
      "sugar-free",
      "meat-free",
      "fish-free",
      "spicy-free",
      "nut-free",
      "honey-free",
      "seafood-free",
      "mustard-free",
      "dessert-free",
      "pork-free",
      "red-meat-free",
      "poultry-free",
      "mushroom-free",
      "onion-free",
      "rice-free",
      "pasta-free",
      "potato-free",
      "bread-free",
    ],
  },
  {
    id: "quinoa-black-bean-bowl",
    name: "Quinoa & Black Bean Power Bowl",
    image: "/images/meals/quinoa-black-bean-bowl.jpg",
    mealType: "main",
    ingredients: [
      { fdcId: 168917, description: "Quinoa, cooked", label: "Quinoa", grams: 150 },
      {
        fdcId: 173735,
        description: "Beans, black, mature seeds, cooked, boiled, without salt",
        label: "Black beans",
        grams: 130,
      },
      {
        fdcId: 170108,
        description: "Peppers, sweet, red, raw",
        label: "Red bell pepper",
        grams: 80,
      },
      {
        fdcId: 171705,
        description: "Avocados, raw, all commercial varieties",
        label: "Avocado",
        grams: 40,
      },
    ],
    restrictions: [
      "gluten-free",
      "lactose-free",
      "sugar-free",
      "meat-free",
      "eggs-free",
      "fish-free",
      "spicy-free",
      "nut-free",
      "honey-free",
      "seafood-free",
      "mustard-free",
      "dessert-free",
      "pork-free",
      "red-meat-free",
      "poultry-free",
      "mushroom-free",
      "onion-free",
      "rice-free",
      "pasta-free",
      "potato-free",
      "bread-free",
    ],
  },
];

export interface IngredientResult {
  label: string;
  grams: number;
  nutrients: IngredientNutrients | null; // null if the USDA lookup failed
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

function estimateCostTHB(ingredients: MealIngredient[]): number {
  const total = ingredients.reduce((acc, ing) => {
    const per100g = INGREDIENT_COST_THB_PER_100G[ing.fdcId] ?? 0;
    return acc + (per100g * ing.grams) / 100;
  }, 0);
  return Math.round(total);
}

/**
 * Resolves a list of ingredients (fdcId + grams) into totals + per-ingredient
 * breakdown + estimated cost. Shared by sample meals, the dish constructor's
 * ingredient library, and the fixed weekly menu (weeklyMenu.ts) so all three
 * compute nutrition the same way.
 */
export async function computeIngredientsNutrition(
  ingredients: MealIngredient[]
): Promise<{ totals: IngredientNutrients; ingredients: IngredientResult[]; costTHB: number }> {
  const resolvedIngredients = await Promise.all(
    ingredients.map(async (ing): Promise<IngredientResult> => {
      try {
        const per100g = await getIngredientNutrientsByFdcId(ing.fdcId);
        return { label: ing.label, grams: ing.grams, nutrients: scale(per100g, ing.grams) };
      } catch {
        return { label: ing.label, grams: ing.grams, nutrients: null };
      }
    })
  );

  const resolved = resolvedIngredients.map((i) => i.nutrients).filter((n): n is IngredientNutrients => n !== null);
  const totals = sum(resolved);

  return { totals, ingredients: resolvedIngredients, costTHB: estimateCostTHB(ingredients) };
}
