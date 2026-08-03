/**
 * SUPERSEDED — this file models a fixed physical delivery schedule (a
 * kitchen cooking the same 7-day rotation every week) from the old
 * meal-delivery version of this product. The asset-light pivot replaced it
 * with recipes.ts (a flat, filterable recipe library) + mealPlanGenerator.ts
 * (generates a plan from that library per customer, restrictions properly
 * excluding non-compliant dishes instead of just flagging them).
 *
 * Still imported by the pre-pivot UI (PlanConfigurator, WeeklyMenuView,
 * CheckoutView, api/checkout/route.ts, admin page) — left in place rather
 * than deleted so the app keeps building until that UI layer is rewired
 * onto the new engine. Don't add anything new here; add it to recipes.ts /
 * mealPlanGenerator.ts instead.
 */
import { computeIngredientsNutrition, IngredientResult, MealIngredient, SAMPLE_MEALS } from "./meals";
import { IngredientNutrients } from "./usda";
import { Restriction } from "./nutrition";

export type WeekDay = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type WeeklySlot = "breakfast" | "lunch" | "snack" | "dinner";

export const WEEK_DAYS: WeekDay[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
export const WEEKLY_SLOTS: WeeklySlot[] = ["breakfast", "lunch", "snack", "dinner"];

export interface WeeklyDish {
  id: string;
  name: string;
  slot: WeeklySlot;
  ingredients: MealIngredient[];
  restrictions: Restriction[];
  image?: string; // path under /public — only the 4 reused sample meals have one so far
}

export interface WeeklyDishNutrition {
  dish: WeeklyDish;
  totals: IngredientNutrients;
  ingredients: IngredientResult[];
  costTHB: number;
}

// Reuse the 4 verified sample-menu meals' real ingredient lists so we don't
// duplicate/drift from their already-checked USDA data.
const byId = (id: string) => SAMPLE_MEALS.find((m) => m.id === id)!;
const chickenBowl = byId("grilled-chicken-bowl");
const salmonSweetPotato = byId("salmon-sweet-potato");
const eggScramble = byId("egg-veggie-scramble");
const quinoaBowl = byId("quinoa-black-bean-bowl");

const ALLERGEN_FREE_BASE: Restriction[] = [
  "nut-free",
  "honey-free",
  "seafood-free",
  "mustard-free",
  "dessert-free",
];

// Fixed 7-day menu — same recipes every week, portions scaled per customer's
// calorie plan at render time. Kept fixed (rather than dynamically composed)
// so the kitchen preps a known, repeatable weekly schedule.
export const WEEKLY_MENU: Record<WeekDay, WeeklyDish[]> = {
  mon: [
    { id: "mon-breakfast", name: eggScramble.name, slot: "breakfast", ingredients: eggScramble.ingredients, restrictions: eggScramble.restrictions, image: eggScramble.image },
    { id: "mon-lunch", name: chickenBowl.name, slot: "lunch", ingredients: chickenBowl.ingredients, restrictions: chickenBowl.restrictions, image: chickenBowl.image },
    {
      id: "mon-snack",
      name: "Greek Yogurt with Blueberries & Honey",
      slot: "snack",
      ingredients: [
        { fdcId: 330137, description: "Yogurt, Greek, plain, nonfat", label: "Greek yogurt", grams: 150 },
        { fdcId: 171711, description: "Blueberries, raw", label: "Blueberries", grams: 60 },
        { fdcId: 169640, description: "Honey", label: "Honey", grams: 10 },
      ],
      restrictions: [
        "gluten-free", "eggs-free", "meat-free", "fish-free", "spicy-free",
        "seafood-free", "mustard-free", "pork-free", "red-meat-free", "poultry-free",
        "mushroom-free", "onion-free", "rice-free", "pasta-free", "potato-free", "bread-free",
      ],
    },
    { id: "mon-dinner", name: salmonSweetPotato.name, slot: "dinner", ingredients: salmonSweetPotato.ingredients, restrictions: salmonSweetPotato.restrictions, image: salmonSweetPotato.image },
  ],
  tue: [
    {
      id: "tue-breakfast",
      name: "Oatmeal with Banana & Almond Butter",
      slot: "breakfast",
      ingredients: [
        { fdcId: 173905, description: "Cereals, oats, regular and quick, unenriched, cooked with water, without salt", label: "Oatmeal", grams: 200 },
        { fdcId: 173944, description: "Bananas, raw", label: "Banana", grams: 100 },
        { fdcId: 168588, description: "Nuts, almond butter, plain, without salt added", label: "Almond butter", grams: 15 },
      ],
      restrictions: [
        "gluten-free", "lactose-free", "eggs-free", "meat-free", "fish-free", "spicy-free",
        "honey-free", "seafood-free", "mustard-free", "dessert-free", "pork-free", "red-meat-free",
        "poultry-free", "mushroom-free", "onion-free", "rice-free", "pasta-free", "potato-free", "bread-free",
      ],
    },
    {
      id: "tue-lunch",
      name: "Beef Stir-Fry with Broccoli & Rice",
      slot: "lunch",
      ingredients: [
        { fdcId: 168635, description: "Beef, top sirloin, steak, separable lean only, trimmed to 0\" fat, choice, cooked, broiled", label: "Beef sirloin", grams: 150 },
        { fdcId: 169967, description: "Broccoli, cooked, boiled, drained, without salt", label: "Steamed broccoli", grams: 100 },
        { fdcId: 169704, description: "Rice, brown, long-grain, cooked", label: "Brown rice", grams: 150 },
      ],
      restrictions: [
        "gluten-free", "lactose-free", "eggs-free", "fish-free", "spicy-free", "nut-free",
        "honey-free", "seafood-free", "mustard-free", "dessert-free", "pork-free",
        "mushroom-free", "onion-free", "pasta-free", "potato-free", "bread-free",
      ],
    },
    {
      id: "tue-snack",
      name: "Hummus with Carrot & Cucumber Sticks",
      slot: "snack",
      ingredients: [
        { fdcId: 174289, description: "Hummus, commercial", label: "Hummus", grams: 60 },
        { fdcId: 170393, description: "Carrots, raw", label: "Carrot sticks", grams: 80 },
        { fdcId: 168409, description: "Cucumber, with peel, raw", label: "Cucumber sticks", grams: 80 },
      ],
      restrictions: [
        "gluten-free", "lactose-free", "eggs-free", "meat-free", "fish-free", "spicy-free", "nut-free",
        "honey-free", "seafood-free", "dessert-free", "pork-free", "red-meat-free", "poultry-free",
        "mushroom-free", "rice-free", "pasta-free", "potato-free", "bread-free",
      ],
    },
    {
      id: "tue-dinner",
      name: "Baked Cod with Roasted Potatoes & Green Beans",
      slot: "dinner",
      ingredients: [
        { fdcId: 171956, description: "Fish, cod, Atlantic, cooked, dry heat", label: "Baked cod", grams: 180 },
        { fdcId: 170033, description: "Potatoes, baked, flesh, without salt", label: "Roasted potatoes", grams: 200 },
        { fdcId: 169141, description: "Beans, snap, green, cooked, boiled, drained, without salt", label: "Green beans", grams: 100 },
      ],
      restrictions: [
        "gluten-free", "lactose-free", "eggs-free", "spicy-free", "nut-free", "honey-free",
        "seafood-free", "mustard-free", "dessert-free", "pork-free", "red-meat-free", "poultry-free",
        "mushroom-free", "onion-free", "rice-free", "pasta-free", "bread-free",
      ],
    },
  ],
  wed: [
    {
      id: "wed-breakfast",
      name: "Cottage Cheese with Pineapple",
      slot: "breakfast",
      ingredients: [
        { fdcId: 173417, description: "Cheese, cottage, lowfat, 1% milkfat", label: "Cottage cheese", grams: 200 },
        { fdcId: 169124, description: "Pineapple, raw, all varieties", label: "Pineapple", grams: 100 },
      ],
      restrictions: [
        "gluten-free", "eggs-free", "meat-free", "fish-free", "spicy-free", "nut-free",
        "honey-free", "seafood-free", "mustard-free", "dessert-free", "pork-free", "red-meat-free",
        "poultry-free", "mushroom-free", "onion-free", "rice-free", "pasta-free", "potato-free", "bread-free",
      ],
    },
    { id: "wed-lunch", name: quinoaBowl.name, slot: "lunch", ingredients: quinoaBowl.ingredients, restrictions: quinoaBowl.restrictions, image: quinoaBowl.image },
    {
      id: "wed-snack",
      name: "Almonds & Dried Cranberries",
      slot: "snack",
      ingredients: [
        { fdcId: 170158, description: "Nuts, almonds, dry roasted, without salt added", label: "Almonds", grams: 30 },
        { fdcId: 171723, description: "Cranberries, dried, sweetened", label: "Dried cranberries", grams: 20 },
      ],
      restrictions: [
        "gluten-free", "lactose-free", "eggs-free", "meat-free", "fish-free", "spicy-free",
        "honey-free", "seafood-free", "mustard-free", "pork-free", "red-meat-free", "poultry-free",
        "mushroom-free", "onion-free", "rice-free", "pasta-free", "potato-free", "bread-free",
      ],
    },
    {
      id: "wed-dinner",
      name: "Turkey Meatballs with Zucchini Noodles",
      slot: "dinner",
      ingredients: [
        { fdcId: 171506, description: "Turkey, Ground, cooked", label: "Turkey meatballs", grams: 180 },
        { fdcId: 169292, description: "Squash, summer, zucchini, includes skin, cooked, boiled, drained, without salt", label: "Zucchini noodles", grams: 200 },
        { fdcId: 170054, description: "Tomato products, canned, sauce", label: "Tomato sauce", grams: 100 },
      ],
      restrictions: [
        "gluten-free", "lactose-free", "eggs-free", "fish-free", "spicy-free", "nut-free",
        "honey-free", "seafood-free", "mustard-free", "dessert-free", "pork-free", "red-meat-free",
        "mushroom-free", "rice-free", "pasta-free", "potato-free", "bread-free",
      ],
    },
  ],
  thu: [
    {
      id: "thu-breakfast",
      name: "Turkey Bacon & Egg Wrap",
      slot: "breakfast",
      ingredients: [
        { fdcId: 171639, description: "Bacon, turkey, microwaved", label: "Turkey bacon", grams: 60 },
        { fdcId: 172187, description: "Egg, whole, cooked, scrambled", label: "Scrambled egg", grams: 100 },
        { fdcId: 172688, description: "Bread, whole-wheat, commercially prepared", label: "Whole wheat wrap", grams: 60 },
      ],
      restrictions: [
        "lactose-free", "meat-free", "fish-free", "spicy-free", "nut-free", "honey-free",
        "seafood-free", "mustard-free", "dessert-free", "red-meat-free", "mushroom-free", "onion-free",
        "rice-free", "pasta-free", "potato-free",
      ],
    },
    {
      id: "thu-lunch",
      name: "Grilled Pork Chop with Sweet Potato Mash",
      slot: "lunch",
      ingredients: [
        { fdcId: 168240, description: "Pork, fresh, loin, center loin (chops), bone-in, separable lean only, cooked, broiled", label: "Grilled pork chop", grams: 180 },
        { fdcId: 168483, description: "Sweet potato, cooked, baked in skin, flesh, without salt", label: "Sweet potato mash", grams: 180 },
        { fdcId: 169141, description: "Beans, snap, green, cooked, boiled, drained, without salt", label: "Green beans", grams: 100 },
      ],
      restrictions: [
        "gluten-free", "lactose-free", "eggs-free", "fish-free", "spicy-free", "nut-free",
        "honey-free", "seafood-free", "mustard-free", "dessert-free", "red-meat-free", "poultry-free",
        "mushroom-free", "onion-free", "rice-free", "pasta-free", "bread-free",
      ],
    },
    {
      id: "thu-snack",
      name: "Cottage Cheese with Cucumber",
      slot: "snack",
      ingredients: [
        { fdcId: 173417, description: "Cheese, cottage, lowfat, 1% milkfat", label: "Cottage cheese", grams: 150 },
        { fdcId: 168409, description: "Cucumber, with peel, raw", label: "Cucumber", grams: 100 },
      ],
      restrictions: [
        "gluten-free", "eggs-free", "meat-free", "fish-free", "spicy-free", "nut-free",
        "honey-free", "seafood-free", "mustard-free", "dessert-free", "pork-free", "red-meat-free",
        "poultry-free", "mushroom-free", "onion-free", "rice-free", "pasta-free", "potato-free", "bread-free",
      ],
    },
    {
      id: "thu-dinner",
      name: "Shrimp & Rice Noodle Bowl with Cabbage",
      slot: "dinner",
      ingredients: [
        { fdcId: 171971, description: "Crustaceans, shrimp, mixed species, cooked, moist heat", label: "Shrimp", grams: 150 },
        { fdcId: 168914, description: "Rice noodles, cooked", label: "Rice noodles", grams: 150 },
        { fdcId: 169975, description: "Cabbage, raw", label: "Cabbage", grams: 100 },
      ],
      restrictions: [
        "gluten-free", "lactose-free", "eggs-free", "meat-free", "spicy-free", "nut-free",
        "honey-free", "mustard-free", "dessert-free", "pork-free", "red-meat-free", "poultry-free",
        "mushroom-free", "onion-free", "pasta-free", "potato-free", "bread-free",
      ],
    },
  ],
  fri: [
    {
      id: "fri-breakfast",
      name: "Smoked Salmon & Avocado Toast",
      slot: "breakfast",
      ingredients: [
        { fdcId: 171985, description: "Fish, salmon, chinook, smoked, (lox), regular", label: "Smoked salmon", grams: 80 },
        { fdcId: 171705, description: "Avocados, raw, all commercial varieties", label: "Avocado", grams: 60 },
        { fdcId: 172688, description: "Bread, whole-wheat, commercially prepared", label: "Whole wheat toast", grams: 60 },
      ],
      restrictions: [
        "lactose-free", "eggs-free", "meat-free", "spicy-free", "nut-free", "honey-free",
        "seafood-free", "mustard-free", "dessert-free", "pork-free", "red-meat-free", "poultry-free",
        "mushroom-free", "onion-free", "rice-free", "pasta-free", "potato-free",
      ],
    },
    {
      id: "fri-lunch",
      name: "Chicken Caesar-Style Salad",
      slot: "lunch",
      ingredients: [
        { fdcId: 171477, description: "Chicken, broilers or fryers, breast, meat only, cooked, roasted", label: "Grilled chicken", grams: 150 },
        { fdcId: 169247, description: "Lettuce, cos or romaine, raw", label: "Romaine lettuce", grams: 150 },
        { fdcId: 171247, description: "Cheese, parmesan, grated", label: "Parmesan", grams: 20 },
      ],
      restrictions: [
        "gluten-free", "eggs-free", "fish-free", "spicy-free", "nut-free", "honey-free",
        "seafood-free", "mustard-free", "dessert-free", "pork-free", "red-meat-free",
        "mushroom-free", "onion-free", "rice-free", "pasta-free", "potato-free", "bread-free",
      ],
    },
    {
      id: "fri-snack",
      name: "Hard-Boiled Eggs with Cherry Tomatoes",
      slot: "snack",
      ingredients: [
        { fdcId: 173424, description: "Egg, whole, cooked, hard-boiled", label: "Hard-boiled eggs", grams: 100 },
        { fdcId: 170457, description: "Tomatoes, red, ripe, raw, year round average", label: "Cherry tomatoes", grams: 80 },
      ],
      restrictions: [
        "gluten-free", "lactose-free", "meat-free", "fish-free", "spicy-free", "nut-free",
        "honey-free", "seafood-free", "mustard-free", "dessert-free", "pork-free", "red-meat-free",
        "poultry-free", "mushroom-free", "onion-free", "rice-free", "pasta-free", "potato-free", "bread-free",
      ],
    },
    {
      id: "fri-dinner",
      name: "Grilled Tofu & Vegetable Stir-Fry",
      slot: "dinner",
      ingredients: [
        { fdcId: 172475, description: "Tofu, raw, firm, prepared with calcium sulfate", label: "Grilled tofu", grams: 200 },
        { fdcId: 169967, description: "Broccoli, cooked, boiled, drained, without salt", label: "Broccoli", grams: 100 },
        { fdcId: 170108, description: "Peppers, sweet, red, raw", label: "Red bell pepper", grams: 80 },
      ],
      restrictions: [
        "gluten-free", "lactose-free", "eggs-free", "meat-free", "fish-free", "spicy-free", "nut-free",
        "honey-free", "seafood-free", "mustard-free", "dessert-free", "pork-free", "red-meat-free",
        "poultry-free", "mushroom-free", "onion-free", "rice-free", "pasta-free", "potato-free", "bread-free",
      ],
    },
  ],
  sat: [
    {
      id: "sat-breakfast",
      name: "Tofu Scramble with Spinach & Tomato",
      slot: "breakfast",
      ingredients: [
        { fdcId: 172475, description: "Tofu, raw, firm, prepared with calcium sulfate", label: "Tofu scramble", grams: 180 },
        { fdcId: 168463, description: "Spinach, cooked, boiled, drained, without salt", label: "Spinach", grams: 60 },
        { fdcId: 170457, description: "Tomatoes, red, ripe, raw, year round average", label: "Tomato", grams: 80 },
      ],
      restrictions: ALLERGEN_FREE_BASE.concat([
        "gluten-free", "lactose-free", "eggs-free", "meat-free", "fish-free", "spicy-free",
        "pork-free", "red-meat-free", "poultry-free", "mushroom-free", "onion-free",
        "rice-free", "pasta-free", "potato-free", "bread-free",
      ]),
    },
    {
      id: "sat-lunch",
      name: "Lentil & Vegetable Curry with Rice",
      slot: "lunch",
      ingredients: [
        { fdcId: 172421, description: "Lentils, mature seeds, cooked, boiled, without salt", label: "Lentil curry", grams: 200 },
        { fdcId: 170394, description: "Carrots, cooked, boiled, drained, without salt", label: "Carrots", grams: 100 },
        { fdcId: 169704, description: "Rice, brown, long-grain, cooked", label: "Brown rice", grams: 150 },
      ],
      restrictions: [
        "gluten-free", "lactose-free", "eggs-free", "meat-free", "fish-free", "spicy-free", "nut-free",
        "honey-free", "seafood-free", "mustard-free", "dessert-free", "pork-free", "red-meat-free",
        "poultry-free", "mushroom-free", "onion-free", "pasta-free", "potato-free", "bread-free",
      ],
    },
    {
      id: "sat-snack",
      name: "Peanut Butter Banana Protein Shake",
      slot: "snack",
      ingredients: [
        { fdcId: 173177, description: "Beverages, Whey protein powder isolate", label: "Whey protein", grams: 30 },
        { fdcId: 173944, description: "Bananas, raw", label: "Banana", grams: 120 },
        { fdcId: 172470, description: "Peanut butter, smooth style, without salt", label: "Peanut butter", grams: 15 },
      ],
      restrictions: [
        "gluten-free", "lactose-free", "eggs-free", "meat-free", "fish-free", "spicy-free",
        "honey-free", "seafood-free", "mustard-free", "dessert-free", "pork-free", "red-meat-free",
        "poultry-free", "mushroom-free", "onion-free", "rice-free", "pasta-free", "potato-free", "bread-free",
      ],
    },
    {
      id: "sat-dinner",
      name: "Baked Tilapia with Quinoa & Asparagus",
      slot: "dinner",
      ingredients: [
        { fdcId: 175177, description: "Fish, tilapia, cooked, dry heat", label: "Baked tilapia", grams: 180 },
        { fdcId: 168917, description: "Quinoa, cooked", label: "Quinoa", grams: 150 },
        { fdcId: 168390, description: "Asparagus, cooked, boiled, drained", label: "Asparagus", grams: 100 },
      ],
      restrictions: [
        "gluten-free", "lactose-free", "eggs-free", "spicy-free", "nut-free", "honey-free",
        "seafood-free", "mustard-free", "dessert-free", "pork-free", "red-meat-free", "poultry-free",
        "mushroom-free", "onion-free", "rice-free", "pasta-free", "potato-free", "bread-free",
      ],
    },
  ],
  sun: [
    {
      id: "sun-breakfast",
      name: "Rice Cakes with Peanut Butter & Banana",
      slot: "breakfast",
      ingredients: [
        { fdcId: 170250, description: "Snacks, rice cakes, brown rice, plain, unsalted", label: "Rice cakes", grams: 40 },
        { fdcId: 172470, description: "Peanut butter, smooth style, without salt", label: "Peanut butter", grams: 20 },
        { fdcId: 173944, description: "Bananas, raw", label: "Banana", grams: 100 },
      ],
      restrictions: [
        "gluten-free", "lactose-free", "eggs-free", "meat-free", "fish-free", "spicy-free",
        "honey-free", "seafood-free", "mustard-free", "dessert-free", "pork-free", "red-meat-free",
        "poultry-free", "mushroom-free", "onion-free", "pasta-free", "potato-free", "bread-free",
      ],
    },
    {
      id: "sun-lunch",
      name: "Turkey & Vegetable Meatloaf with Mashed Potato",
      slot: "lunch",
      ingredients: [
        { fdcId: 171506, description: "Turkey, Ground, cooked", label: "Turkey meatloaf", grams: 180 },
        { fdcId: 170033, description: "Potatoes, baked, flesh, without salt", label: "Mashed potato", grams: 180 },
        { fdcId: 170394, description: "Carrots, cooked, boiled, drained, without salt", label: "Carrots", grams: 100 },
      ],
      restrictions: [
        "gluten-free", "lactose-free", "eggs-free", "fish-free", "spicy-free", "nut-free",
        "honey-free", "seafood-free", "mustard-free", "dessert-free", "pork-free", "red-meat-free",
        "mushroom-free", "onion-free", "rice-free", "pasta-free", "bread-free",
      ],
    },
    {
      id: "sun-snack",
      name: "Greek Yogurt with Blueberries",
      slot: "snack",
      ingredients: [
        { fdcId: 330137, description: "Yogurt, Greek, plain, nonfat", label: "Greek yogurt", grams: 150 },
        { fdcId: 171711, description: "Blueberries, raw", label: "Blueberries", grams: 80 },
      ],
      restrictions: [
        "gluten-free", "eggs-free", "meat-free", "fish-free", "spicy-free", "nut-free",
        "honey-free", "seafood-free", "mustard-free", "dessert-free", "pork-free", "red-meat-free",
        "poultry-free", "mushroom-free", "onion-free", "rice-free", "pasta-free", "potato-free", "bread-free",
      ],
    },
    {
      id: "sun-dinner",
      name: "Pork Tenderloin with Mashed Potato & Green Beans",
      slot: "dinner",
      ingredients: [
        { fdcId: 168250, description: "Pork, fresh, loin, tenderloin, separable lean only, cooked, roasted", label: "Pork tenderloin", grams: 180 },
        { fdcId: 170033, description: "Potatoes, baked, flesh, without salt", label: "Mashed potato", grams: 180 },
        { fdcId: 169141, description: "Beans, snap, green, cooked, boiled, drained, without salt", label: "Green beans", grams: 100 },
      ],
      restrictions: [
        "gluten-free", "lactose-free", "eggs-free", "fish-free", "spicy-free", "nut-free",
        "honey-free", "seafood-free", "mustard-free", "dessert-free", "red-meat-free", "poultry-free",
        "mushroom-free", "onion-free", "rice-free", "pasta-free", "bread-free",
      ],
    },
  ],
};

export async function computeWeeklyDishNutrition(dish: WeeklyDish): Promise<WeeklyDishNutrition> {
  const { totals, ingredients, costTHB } = await computeIngredientsNutrition(dish.ingredients);
  return { dish, totals, ingredients, costTHB };
}

export async function getWeeklyMenuNutrition(): Promise<Record<WeekDay, WeeklyDishNutrition[]>> {
  const entries = await Promise.all(
    WEEK_DAYS.map(async (day) => [day, await Promise.all(WEEKLY_MENU[day].map(computeWeeklyDishNutrition))] as const)
  );
  return Object.fromEntries(entries) as Record<WeekDay, WeeklyDishNutrition[]>;
}

/** Looks up a fixed-menu dish by id (as stored in order_day_plans.dishes) — used by the admin order view. */
export function getDishById(id: string): WeeklyDish | undefined {
  for (const day of WEEK_DAYS) {
    const found = WEEKLY_MENU[day].find((d) => d.id === id);
    if (found) return found;
  }
  return undefined;
}
