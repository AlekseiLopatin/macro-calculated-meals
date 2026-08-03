/**
 * The recipe library — replaces the old meals.ts (4 "sample meals") +
 * weeklyMenu.ts (24 more dishes locked into a fixed Mon-Sun physical
 * delivery schedule). There is no physical kitchen anymore, so "which day
 * is this dish assigned to" is a meaningless question — every dish is just
 * a library entry the plan generator (mealPlanGenerator.ts) can pick from
 * for any day, filtered by the customer's restrictions.
 *
 * All ingredients are fdcIds already verified against USDA FoodData
 * Central by hand in the original build (carried over unchanged — same
 * ids, same descriptions). The 20 new dishes below (marked NEW) are built
 * entirely by recombining that already-verified ingredient pool in new
 * ways, rather than pinning fresh fdcIds — the live USDA API isn't
 * reachable from this session to verify new ones, and an unverified fdcId
 * would silently produce wrong nutrition data. Adding genuinely new
 * ingredients is a follow-up once that's possible again.
 *
 * Restrictions are NOT hand-typed here (the old files typed out up to 20
 * restriction strings per dish, which already had inconsistencies at only
 * 28 dishes — see restrictionTagger.ts). They're derived automatically
 * from each dish's ingredient list at the bottom of this file.
 */
import { deriveRestrictions } from "./restrictionTagger";
import { Restriction } from "./nutrition";

export type RecipeSlot = "breakfast" | "lunch" | "snack" | "dinner";

export interface RecipeIngredient {
  fdcId: number; // USDA FoodData Central ID — verified against `description`
  description: string; // exact USDA description, for auditing the match
  label: string; // display name shown on the site
  grams: number;
}

export interface RecipeInput {
  id: string;
  name: string;
  image?: string; // path under /public — most dishes don't have one yet
  slot: RecipeSlot;
  ingredients: RecipeIngredient[];
  // Only needed when the keyword tagger can't infer something correctly
  // (most commonly spicy-free, or a description that doesn't say what an
  // ingredient obviously is in plain English).
  restrictionOverrides?: Partial<Record<Restriction, boolean>>;
}

export interface Recipe extends RecipeInput {
  restrictions: Restriction[];
}

// ---------------------------------------------------------------------
// Original 4 "sample" dishes (unchanged ingredients/ids from meals.ts)
// ---------------------------------------------------------------------
const ORIGINAL_SAMPLE_DISHES: RecipeInput[] = [
  {
    id: "grilled-chicken-bowl",
    name: "Grilled Chicken & Brown Rice Bowl",
    image: "/images/meals/grilled-chicken-bowl.jpg",
    slot: "lunch",
    ingredients: [
      { fdcId: 171477, description: "Chicken, broilers or fryers, breast, meat only, cooked, roasted", label: "Grilled chicken breast", grams: 180 },
      { fdcId: 169704, description: "Rice, brown, long-grain, cooked", label: "Brown rice", grams: 150 },
      { fdcId: 169967, description: "Broccoli, cooked, boiled, drained, without salt", label: "Steamed broccoli", grams: 100 },
      { fdcId: 171413, description: "Oil, olive, salad or cooking", label: "Olive oil", grams: 10 },
    ],
  },
  {
    id: "salmon-sweet-potato",
    name: "Salmon & Sweet Potato",
    image: "/images/meals/salmon-sweet-potato.jpg",
    slot: "dinner",
    ingredients: [
      { fdcId: 171999, description: "Fish, salmon, chinook, cooked, dry heat", label: "Baked salmon", grams: 150 },
      { fdcId: 168483, description: "Sweet potato, cooked, baked in skin, flesh, without salt", label: "Roasted sweet potato", grams: 180 },
      { fdcId: 168463, description: "Spinach, cooked, boiled, drained, without salt", label: "Sauteed spinach", grams: 80 },
    ],
  },
  {
    id: "egg-veggie-scramble",
    name: "Egg & Veggie Scramble",
    image: "/images/meals/egg-veggie-scramble.jpg",
    slot: "breakfast",
    ingredients: [
      { fdcId: 172187, description: "Egg, whole, cooked, scrambled", label: "Scrambled eggs", grams: 150 },
      { fdcId: 168463, description: "Spinach, cooked, boiled, drained, without salt", label: "Spinach", grams: 60 },
      { fdcId: 171705, description: "Avocados, raw, all commercial varieties", label: "Avocado", grams: 50 },
    ],
  },
  {
    id: "quinoa-black-bean-bowl",
    name: "Quinoa & Black Bean Power Bowl",
    image: "/images/meals/quinoa-black-bean-bowl.jpg",
    slot: "lunch",
    ingredients: [
      { fdcId: 168917, description: "Quinoa, cooked", label: "Quinoa", grams: 150 },
      { fdcId: 173735, description: "Beans, black, mature seeds, cooked, boiled, without salt", label: "Black beans", grams: 130 },
      { fdcId: 170108, description: "Peppers, sweet, red, raw", label: "Red bell pepper", grams: 80 },
      { fdcId: 171705, description: "Avocados, raw, all commercial varieties", label: "Avocado", grams: 40 },
    ],
  },
];

// ---------------------------------------------------------------------
// The other 24 dishes from the old fixed weekly menu, de-scheduled
// (day-prefixed ids like "mon-breakfast" dropped in favor of descriptive
// ids — they were never day-specific in any meaningful way, just parked
// on a calendar slot for the old physical-delivery model)
// ---------------------------------------------------------------------
const FORMER_WEEKLY_MENU_DISHES: RecipeInput[] = [
  {
    id: "greek-yogurt-blueberries-honey",
    name: "Greek Yogurt with Blueberries & Honey",
    slot: "snack",
    ingredients: [
      { fdcId: 330137, description: "Yogurt, Greek, plain, nonfat", label: "Greek yogurt", grams: 150 },
      { fdcId: 171711, description: "Blueberries, raw", label: "Blueberries", grams: 60 },
      { fdcId: 169640, description: "Honey", label: "Honey", grams: 10 },
    ],
  },
  {
    id: "oatmeal-banana-almond-butter",
    name: "Oatmeal with Banana & Almond Butter",
    slot: "breakfast",
    ingredients: [
      { fdcId: 173905, description: "Cereals, oats, regular and quick, unenriched, cooked with water, without salt", label: "Oatmeal", grams: 200 },
      { fdcId: 173944, description: "Bananas, raw", label: "Banana", grams: 100 },
      { fdcId: 168588, description: "Nuts, almond butter, plain, without salt added", label: "Almond butter", grams: 15 },
    ],
  },
  {
    id: "beef-stir-fry-broccoli-rice",
    name: "Beef Stir-Fry with Broccoli & Rice",
    slot: "lunch",
    ingredients: [
      { fdcId: 168635, description: "Beef, top sirloin, steak, separable lean only, trimmed to 0\" fat, choice, cooked, broiled", label: "Beef sirloin", grams: 150 },
      { fdcId: 169967, description: "Broccoli, cooked, boiled, drained, without salt", label: "Steamed broccoli", grams: 100 },
      { fdcId: 169704, description: "Rice, brown, long-grain, cooked", label: "Brown rice", grams: 150 },
    ],
  },
  {
    id: "hummus-carrot-cucumber",
    name: "Hummus with Carrot & Cucumber Sticks",
    slot: "snack",
    ingredients: [
      { fdcId: 174289, description: "Hummus, commercial", label: "Hummus", grams: 60 },
      { fdcId: 170393, description: "Carrots, raw", label: "Carrot sticks", grams: 80 },
      { fdcId: 168409, description: "Cucumber, with peel, raw", label: "Cucumber sticks", grams: 80 },
    ],
  },
  {
    id: "baked-cod-potatoes-green-beans",
    name: "Baked Cod with Roasted Potatoes & Green Beans",
    slot: "dinner",
    ingredients: [
      { fdcId: 171956, description: "Fish, cod, Atlantic, cooked, dry heat", label: "Baked cod", grams: 180 },
      { fdcId: 170033, description: "Potatoes, baked, flesh, without salt", label: "Roasted potatoes", grams: 200 },
      { fdcId: 169141, description: "Beans, snap, green, cooked, boiled, drained, without salt", label: "Green beans", grams: 100 },
    ],
  },
  {
    id: "cottage-cheese-pineapple",
    name: "Cottage Cheese with Pineapple",
    slot: "breakfast",
    ingredients: [
      { fdcId: 173417, description: "Cheese, cottage, lowfat, 1% milkfat", label: "Cottage cheese", grams: 200 },
      { fdcId: 169124, description: "Pineapple, raw, all varieties", label: "Pineapple", grams: 100 },
    ],
  },
  {
    id: "almonds-dried-cranberries",
    name: "Almonds & Dried Cranberries",
    slot: "snack",
    ingredients: [
      { fdcId: 170158, description: "Nuts, almonds, dry roasted, without salt added", label: "Almonds", grams: 30 },
      { fdcId: 171723, description: "Cranberries, dried, sweetened", label: "Dried cranberries", grams: 20 },
    ],
  },
  {
    id: "turkey-meatballs-zucchini-noodles",
    name: "Turkey Meatballs with Zucchini Noodles",
    slot: "dinner",
    ingredients: [
      { fdcId: 171506, description: "Turkey, Ground, cooked", label: "Turkey meatballs", grams: 180 },
      { fdcId: 169292, description: "Squash, summer, zucchini, includes skin, cooked, boiled, drained, without salt", label: "Zucchini noodles", grams: 200 },
      { fdcId: 170054, description: "Tomato products, canned, sauce", label: "Tomato sauce", grams: 100 },
    ],
  },
  {
    id: "turkey-bacon-egg-wrap",
    name: "Turkey Bacon & Egg Wrap",
    slot: "breakfast",
    ingredients: [
      { fdcId: 171639, description: "Bacon, turkey, microwaved", label: "Turkey bacon", grams: 60 },
      { fdcId: 172187, description: "Egg, whole, cooked, scrambled", label: "Scrambled egg", grams: 100 },
      { fdcId: 172688, description: "Bread, whole-wheat, commercially prepared", label: "Whole wheat wrap", grams: 60 },
    ],
  },
  {
    id: "pork-chop-sweet-potato-mash",
    name: "Grilled Pork Chop with Sweet Potato Mash",
    slot: "lunch",
    ingredients: [
      { fdcId: 168240, description: "Pork, fresh, loin, center loin (chops), bone-in, separable lean only, cooked, broiled", label: "Grilled pork chop", grams: 180 },
      { fdcId: 168483, description: "Sweet potato, cooked, baked in skin, flesh, without salt", label: "Sweet potato mash", grams: 180 },
      { fdcId: 169141, description: "Beans, snap, green, cooked, boiled, drained, without salt", label: "Green beans", grams: 100 },
    ],
  },
  {
    id: "cottage-cheese-cucumber",
    name: "Cottage Cheese with Cucumber",
    slot: "snack",
    ingredients: [
      { fdcId: 173417, description: "Cheese, cottage, lowfat, 1% milkfat", label: "Cottage cheese", grams: 150 },
      { fdcId: 168409, description: "Cucumber, with peel, raw", label: "Cucumber", grams: 100 },
    ],
  },
  {
    id: "shrimp-rice-noodle-cabbage",
    name: "Shrimp & Rice Noodle Bowl with Cabbage",
    slot: "dinner",
    ingredients: [
      { fdcId: 171971, description: "Crustaceans, shrimp, mixed species, cooked, moist heat", label: "Shrimp", grams: 150 },
      { fdcId: 168914, description: "Rice noodles, cooked", label: "Rice noodles", grams: 150 },
      { fdcId: 169975, description: "Cabbage, raw", label: "Cabbage", grams: 100 },
    ],
  },
  {
    id: "smoked-salmon-avocado-toast",
    name: "Smoked Salmon & Avocado Toast",
    slot: "breakfast",
    ingredients: [
      { fdcId: 171985, description: "Fish, salmon, chinook, smoked, (lox), regular", label: "Smoked salmon", grams: 80 },
      { fdcId: 171705, description: "Avocados, raw, all commercial varieties", label: "Avocado", grams: 60 },
      { fdcId: 172688, description: "Bread, whole-wheat, commercially prepared", label: "Whole wheat toast", grams: 60 },
    ],
  },
  {
    id: "chicken-caesar-style-salad",
    name: "Chicken Caesar-Style Salad",
    slot: "lunch",
    ingredients: [
      { fdcId: 171477, description: "Chicken, broilers or fryers, breast, meat only, cooked, roasted", label: "Grilled chicken", grams: 150 },
      { fdcId: 169247, description: "Lettuce, cos or romaine, raw", label: "Romaine lettuce", grams: 150 },
      { fdcId: 171247, description: "Cheese, parmesan, grated", label: "Parmesan", grams: 20 },
    ],
  },
  {
    id: "hard-boiled-eggs-cherry-tomatoes",
    name: "Hard-Boiled Eggs with Cherry Tomatoes",
    slot: "snack",
    ingredients: [
      { fdcId: 173424, description: "Egg, whole, cooked, hard-boiled", label: "Hard-boiled eggs", grams: 100 },
      { fdcId: 170457, description: "Tomatoes, red, ripe, raw, year round average", label: "Cherry tomatoes", grams: 80 },
    ],
  },
  {
    id: "grilled-tofu-vegetable-stir-fry",
    name: "Grilled Tofu & Vegetable Stir-Fry",
    slot: "dinner",
    ingredients: [
      { fdcId: 172475, description: "Tofu, raw, firm, prepared with calcium sulfate", label: "Grilled tofu", grams: 200 },
      { fdcId: 169967, description: "Broccoli, cooked, boiled, drained, without salt", label: "Broccoli", grams: 100 },
      { fdcId: 170108, description: "Peppers, sweet, red, raw", label: "Red bell pepper", grams: 80 },
    ],
  },
  {
    id: "tofu-scramble-spinach-tomato",
    name: "Tofu Scramble with Spinach & Tomato",
    slot: "breakfast",
    ingredients: [
      { fdcId: 172475, description: "Tofu, raw, firm, prepared with calcium sulfate", label: "Tofu scramble", grams: 180 },
      { fdcId: 168463, description: "Spinach, cooked, boiled, drained, without salt", label: "Spinach", grams: 60 },
      { fdcId: 170457, description: "Tomatoes, red, ripe, raw, year round average", label: "Tomato", grams: 80 },
    ],
  },
  {
    id: "lentil-vegetable-curry-rice",
    name: "Lentil & Vegetable Curry with Rice",
    slot: "lunch",
    ingredients: [
      { fdcId: 172421, description: "Lentils, mature seeds, cooked, boiled, without salt", label: "Lentil curry", grams: 200 },
      { fdcId: 170394, description: "Carrots, cooked, boiled, drained, without salt", label: "Carrots", grams: 100 },
      { fdcId: 169704, description: "Rice, brown, long-grain, cooked", label: "Brown rice", grams: 150 },
    ],
  },
  {
    id: "peanut-butter-banana-protein-shake",
    name: "Peanut Butter Banana Protein Shake",
    slot: "snack",
    ingredients: [
      { fdcId: 173177, description: "Beverages, Whey protein powder isolate", label: "Whey protein", grams: 30 },
      { fdcId: 173944, description: "Bananas, raw", label: "Banana", grams: 120 },
      { fdcId: 172470, description: "Peanut butter, smooth style, without salt", label: "Peanut butter", grams: 15 },
    ],
  },
  {
    id: "baked-tilapia-quinoa-asparagus",
    name: "Baked Tilapia with Quinoa & Asparagus",
    slot: "dinner",
    ingredients: [
      { fdcId: 175177, description: "Fish, tilapia, cooked, dry heat", label: "Baked tilapia", grams: 180 },
      { fdcId: 168917, description: "Quinoa, cooked", label: "Quinoa", grams: 150 },
      { fdcId: 168390, description: "Asparagus, cooked, boiled, drained", label: "Asparagus", grams: 100 },
    ],
  },
  {
    id: "rice-cakes-peanut-butter-banana",
    name: "Rice Cakes with Peanut Butter & Banana",
    slot: "breakfast",
    ingredients: [
      { fdcId: 170250, description: "Snacks, rice cakes, brown rice, plain, unsalted", label: "Rice cakes", grams: 40 },
      { fdcId: 172470, description: "Peanut butter, smooth style, without salt", label: "Peanut butter", grams: 20 },
      { fdcId: 173944, description: "Bananas, raw", label: "Banana", grams: 100 },
    ],
  },
  {
    id: "turkey-meatloaf-mashed-potato",
    name: "Turkey & Vegetable Meatloaf with Mashed Potato",
    slot: "lunch",
    ingredients: [
      { fdcId: 171506, description: "Turkey, Ground, cooked", label: "Turkey meatloaf", grams: 180 },
      { fdcId: 170033, description: "Potatoes, baked, flesh, without salt", label: "Mashed potato", grams: 180 },
      { fdcId: 170394, description: "Carrots, cooked, boiled, drained, without salt", label: "Carrots", grams: 100 },
    ],
  },
  {
    id: "greek-yogurt-blueberries",
    name: "Greek Yogurt with Blueberries",
    slot: "snack",
    ingredients: [
      { fdcId: 330137, description: "Yogurt, Greek, plain, nonfat", label: "Greek yogurt", grams: 150 },
      { fdcId: 171711, description: "Blueberries, raw", label: "Blueberries", grams: 80 },
    ],
  },
  {
    id: "pork-tenderloin-mashed-potato-green-beans",
    name: "Pork Tenderloin with Mashed Potato & Green Beans",
    slot: "dinner",
    ingredients: [
      { fdcId: 168250, description: "Pork, fresh, loin, tenderloin, separable lean only, cooked, roasted", label: "Pork tenderloin", grams: 180 },
      { fdcId: 170033, description: "Potatoes, baked, flesh, without salt", label: "Mashed potato", grams: 180 },
      { fdcId: 169141, description: "Beans, snap, green, cooked, boiled, drained, without salt", label: "Green beans", grams: 100 },
    ],
  },
];

// ---------------------------------------------------------------------
// NEW dishes — new combinations of the same 51 already-verified
// ingredients above, not new fdcIds. Genuinely new ingredients are a
// follow-up once USDA lookups are actually reachable again.
// ---------------------------------------------------------------------
const NEW_DISHES: RecipeInput[] = [
  {
    id: "beef-quinoa-asparagus-bowl",
    name: "Beef & Quinoa Power Bowl",
    slot: "lunch",
    ingredients: [
      { fdcId: 168635, description: "Beef, top sirloin, steak, separable lean only, trimmed to 0\" fat, choice, cooked, broiled", label: "Beef sirloin", grams: 150 },
      { fdcId: 168917, description: "Quinoa, cooked", label: "Quinoa", grams: 150 },
      { fdcId: 168390, description: "Asparagus, cooked, boiled, drained", label: "Asparagus", grams: 100 },
      { fdcId: 171413, description: "Oil, olive, salad or cooking", label: "Olive oil", grams: 10 },
    ],
  },
  {
    id: "cod-spinach-sweet-potato-mash",
    name: "Cod & Spinach with Sweet Potato Mash",
    slot: "dinner",
    ingredients: [
      { fdcId: 171956, description: "Fish, cod, Atlantic, cooked, dry heat", label: "Baked cod", grams: 180 },
      { fdcId: 168483, description: "Sweet potato, cooked, baked in skin, flesh, without salt", label: "Sweet potato mash", grams: 180 },
      { fdcId: 168463, description: "Spinach, cooked, boiled, drained, without salt", label: "Spinach", grams: 80 },
    ],
  },
  {
    id: "turkey-black-bean-pepper-rice-bowl",
    name: "Turkey & Black Bean Bowl",
    slot: "lunch",
    ingredients: [
      { fdcId: 171506, description: "Turkey, Ground, cooked", label: "Ground turkey", grams: 180 },
      { fdcId: 173735, description: "Beans, black, mature seeds, cooked, boiled, without salt", label: "Black beans", grams: 130 },
      { fdcId: 170108, description: "Peppers, sweet, red, raw", label: "Red bell pepper", grams: 80 },
      { fdcId: 169704, description: "Rice, brown, long-grain, cooked", label: "Brown rice", grams: 100 },
    ],
  },
  {
    id: "tofu-lentil-carrot-rice-bowl",
    name: "Tofu & Lentil Curry Bowl",
    slot: "dinner",
    ingredients: [
      { fdcId: 172475, description: "Tofu, raw, firm, prepared with calcium sulfate", label: "Tofu", grams: 180 },
      { fdcId: 172421, description: "Lentils, mature seeds, cooked, boiled, without salt", label: "Lentils", grams: 150 },
      { fdcId: 170394, description: "Carrots, cooked, boiled, drained, without salt", label: "Carrots", grams: 100 },
      { fdcId: 169704, description: "Rice, brown, long-grain, cooked", label: "Brown rice", grams: 100 },
    ],
  },
  {
    id: "shrimp-zucchini-marinara-noodles",
    name: "Shrimp & Zucchini Marinara",
    slot: "dinner",
    ingredients: [
      { fdcId: 171971, description: "Crustaceans, shrimp, mixed species, cooked, moist heat", label: "Shrimp", grams: 150 },
      { fdcId: 169292, description: "Squash, summer, zucchini, includes skin, cooked, boiled, drained, without salt", label: "Zucchini noodles", grams: 150 },
      { fdcId: 170054, description: "Tomato products, canned, sauce", label: "Tomato sauce", grams: 100 },
      { fdcId: 168914, description: "Rice noodles, cooked", label: "Rice noodles", grams: 100 },
    ],
  },
  {
    id: "pork-tenderloin-asparagus-quinoa",
    name: "Pork Tenderloin with Asparagus & Quinoa",
    slot: "lunch",
    ingredients: [
      { fdcId: 168250, description: "Pork, fresh, loin, tenderloin, separable lean only, cooked, roasted", label: "Pork tenderloin", grams: 180 },
      { fdcId: 168390, description: "Asparagus, cooked, boiled, drained", label: "Asparagus", grams: 100 },
      { fdcId: 168917, description: "Quinoa, cooked", label: "Quinoa", grams: 150 },
    ],
  },
  {
    id: "tilapia-cabbage-avocado-rice-bowl",
    name: "Tilapia Bowl with Cabbage & Avocado",
    slot: "dinner",
    ingredients: [
      { fdcId: 175177, description: "Fish, tilapia, cooked, dry heat", label: "Baked tilapia", grams: 180 },
      { fdcId: 169975, description: "Cabbage, raw", label: "Cabbage", grams: 100 },
      { fdcId: 171705, description: "Avocados, raw, all commercial varieties", label: "Avocado", grams: 60 },
      { fdcId: 169704, description: "Rice, brown, long-grain, cooked", label: "Brown rice", grams: 100 },
    ],
  },
  {
    id: "chicken-hummus-cucumber-romaine-plate",
    name: "Chicken & Hummus Power Plate",
    slot: "lunch",
    ingredients: [
      { fdcId: 171477, description: "Chicken, broilers or fryers, breast, meat only, cooked, roasted", label: "Grilled chicken", grams: 150 },
      { fdcId: 174289, description: "Hummus, commercial", label: "Hummus", grams: 80 },
      { fdcId: 168409, description: "Cucumber, with peel, raw", label: "Cucumber", grams: 100 },
      { fdcId: 169247, description: "Lettuce, cos or romaine, raw", label: "Romaine lettuce", grams: 100 },
    ],
  },
  {
    id: "cottage-cheese-banana-almonds",
    name: "Cottage Cheese & Banana Bowl",
    slot: "breakfast",
    ingredients: [
      { fdcId: 173417, description: "Cheese, cottage, lowfat, 1% milkfat", label: "Cottage cheese", grams: 200 },
      { fdcId: 173944, description: "Bananas, raw", label: "Banana", grams: 100 },
      { fdcId: 170158, description: "Nuts, almonds, dry roasted, without salt added", label: "Almonds", grams: 20 },
    ],
  },
  {
    id: "protein-oat-bowl-peanut-butter",
    name: "Protein Oat Bowl with Peanut Butter",
    slot: "breakfast",
    ingredients: [
      { fdcId: 173905, description: "Cereals, oats, regular and quick, unenriched, cooked with water, without salt", label: "Oatmeal", grams: 200 },
      { fdcId: 172470, description: "Peanut butter, smooth style, without salt", label: "Peanut butter", grams: 20 },
      { fdcId: 173944, description: "Bananas, raw", label: "Banana", grams: 80 },
    ],
  },
  {
    id: "scrambled-eggs-avocado-toast",
    name: "Scrambled Eggs & Avocado Toast",
    slot: "breakfast",
    ingredients: [
      { fdcId: 172187, description: "Egg, whole, cooked, scrambled", label: "Scrambled eggs", grams: 150 },
      { fdcId: 171705, description: "Avocados, raw, all commercial varieties", label: "Avocado", grams: 60 },
      { fdcId: 172688, description: "Bread, whole-wheat, commercially prepared", label: "Whole wheat toast", grams: 60 },
    ],
  },
  {
    id: "greek-yogurt-almond-pineapple-parfait",
    name: "Greek Yogurt Parfait with Almonds & Pineapple",
    slot: "snack",
    ingredients: [
      { fdcId: 330137, description: "Yogurt, Greek, plain, nonfat", label: "Greek yogurt", grams: 150 },
      { fdcId: 169124, description: "Pineapple, raw, all varieties", label: "Pineapple", grams: 100 },
      { fdcId: 170158, description: "Nuts, almonds, dry roasted, without salt added", label: "Almonds", grams: 20 },
    ],
  },
  {
    id: "turkey-bacon-sweet-potato-hash",
    name: "Turkey Bacon & Sweet Potato Hash",
    slot: "breakfast",
    ingredients: [
      { fdcId: 171639, description: "Bacon, turkey, microwaved", label: "Turkey bacon", grams: 60 },
      { fdcId: 168483, description: "Sweet potato, cooked, baked in skin, flesh, without salt", label: "Sweet potato", grams: 150 },
      { fdcId: 168463, description: "Spinach, cooked, boiled, drained, without salt", label: "Spinach", grams: 60 },
    ],
  },
  {
    id: "smoked-salmon-cottage-cheese-plate",
    name: "Smoked Salmon & Cottage Cheese Plate",
    slot: "breakfast",
    ingredients: [
      { fdcId: 171985, description: "Fish, salmon, chinook, smoked, (lox), regular", label: "Smoked salmon", grams: 80 },
      { fdcId: 173417, description: "Cheese, cottage, lowfat, 1% milkfat", label: "Cottage cheese", grams: 150 },
      { fdcId: 168409, description: "Cucumber, with peel, raw", label: "Cucumber", grams: 80 },
    ],
  },
  {
    id: "rice-cakes-almond-butter-blueberries",
    name: "Rice Cakes with Almond Butter & Blueberries",
    slot: "snack",
    ingredients: [
      { fdcId: 170250, description: "Snacks, rice cakes, brown rice, plain, unsalted", label: "Rice cakes", grams: 40 },
      { fdcId: 168588, description: "Nuts, almond butter, plain, without salt added", label: "Almond butter", grams: 20 },
      { fdcId: 171711, description: "Blueberries, raw", label: "Blueberries", grams: 60 },
    ],
  },
  {
    id: "whey-banana-oat-shake",
    name: "Whey Protein & Banana Oat Shake",
    slot: "snack",
    ingredients: [
      { fdcId: 173177, description: "Beverages, Whey protein powder isolate", label: "Whey protein", grams: 30 },
      { fdcId: 173944, description: "Bananas, raw", label: "Banana", grams: 120 },
      { fdcId: 173905, description: "Cereals, oats, regular and quick, unenriched, cooked with water, without salt", label: "Oats", grams: 40 },
    ],
  },
  {
    id: "hummus-veggie-plate",
    name: "Hummus & Veggie Plate",
    slot: "snack",
    ingredients: [
      { fdcId: 174289, description: "Hummus, commercial", label: "Hummus", grams: 80 },
      { fdcId: 170393, description: "Carrots, raw", label: "Carrot sticks", grams: 80 },
      { fdcId: 168409, description: "Cucumber, with peel, raw", label: "Cucumber sticks", grams: 80 },
      { fdcId: 169247, description: "Lettuce, cos or romaine, raw", label: "Romaine lettuce", grams: 40 },
    ],
  },
  {
    id: "salmon-asparagus-quinoa-bowl",
    name: "Salmon & Asparagus with Quinoa",
    slot: "dinner",
    ingredients: [
      { fdcId: 171999, description: "Fish, salmon, chinook, cooked, dry heat", label: "Baked salmon", grams: 150 },
      { fdcId: 168390, description: "Asparagus, cooked, boiled, drained", label: "Asparagus", grams: 100 },
      { fdcId: 168917, description: "Quinoa, cooked", label: "Quinoa", grams: 150 },
    ],
  },
  {
    id: "chicken-sweet-potato-green-bean-bowl",
    name: "Chicken & Sweet Potato Power Bowl",
    slot: "lunch",
    ingredients: [
      { fdcId: 171477, description: "Chicken, broilers or fryers, breast, meat only, cooked, roasted", label: "Grilled chicken breast", grams: 180 },
      { fdcId: 168483, description: "Sweet potato, cooked, baked in skin, flesh, without salt", label: "Sweet potato", grams: 180 },
      { fdcId: 169141, description: "Beans, snap, green, cooked, boiled, drained, without salt", label: "Green beans", grams: 100 },
    ],
  },
  {
    id: "lentil-spinach-tomato-rice-bowl",
    name: "Lentil & Spinach Dal-Style Bowl",
    slot: "lunch",
    ingredients: [
      { fdcId: 172421, description: "Lentils, mature seeds, cooked, boiled, without salt", label: "Lentils", grams: 200 },
      { fdcId: 168463, description: "Spinach, cooked, boiled, drained, without salt", label: "Spinach", grams: 80 },
      { fdcId: 170054, description: "Tomato products, canned, sauce", label: "Tomato sauce", grams: 80 },
      { fdcId: 169704, description: "Rice, brown, long-grain, cooked", label: "Brown rice", grams: 100 },
    ],
  },
];

const RECIPE_INPUTS: RecipeInput[] = [
  ...ORIGINAL_SAMPLE_DISHES,
  ...FORMER_WEEKLY_MENU_DISHES,
  ...NEW_DISHES,
];

export const RECIPES: Recipe[] = RECIPE_INPUTS.map((r) => ({
  ...r,
  restrictions: deriveRestrictions(r.ingredients, r.restrictionOverrides),
}));

export function getRecipeById(id: string): Recipe | undefined {
  return RECIPES.find((r) => r.id === id);
}

export function recipesForSlot(slot: RecipeSlot): Recipe[] {
  return RECIPES.filter((r) => r.slot === slot);
}
