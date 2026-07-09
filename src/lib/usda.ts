// Client for USDA FoodData Central (https://fdc.nal.usda.gov/api-guide.html).
// Requires USDA_API_KEY (free, instant signup) — falls back to the shared
// DEMO_KEY, which is heavily rate-limited and only useful for a quick smoke
// test, not real development or production traffic.

const USDA_BASE = "https://api.nal.usda.gov/fdc/v1";
const API_KEY = process.env.USDA_API_KEY || "DEMO_KEY";

// Standard USDA FoodData Central nutrient IDs — stable across all data types.
const NUTRIENT_IDS = {
  kcal: 1008,
  proteinG: 1003,
  fatG: 1004,
  carbsG: 1005,
  fiberG: 1079,
  calciumMg: 1087,
  ironMg: 1089,
  potassiumMg: 1092,
  magnesiumMg: 1090,
  zincMg: 1095,
  vitaminDMcg: 1114,
  vitaminCMg: 1162,
  vitaminAMcg: 1106,
  vitaminB12Mcg: 1178,
  folateMcg: 1177,
} as const;

export type NutrientKey = keyof typeof NUTRIENT_IDS;

export const NUTRIENT_KEYS = Object.keys(NUTRIENT_IDS) as NutrientKey[];

export type IngredientNutrients = Record<NutrientKey, number>;

const CACHE_OPTIONS = { next: { revalidate: 60 * 60 * 24 * 7 } }; // 7 days

async function searchFoodId(query: string): Promise<number | null> {
  const params = new URLSearchParams({ query, pageSize: "1", api_key: API_KEY });
  params.append("dataType", "Foundation");
  params.append("dataType", "SR Legacy");

  const res = await fetch(`${USDA_BASE}/foods/search?${params}`, CACHE_OPTIONS);
  if (!res.ok) return null;
  const data = await res.json();
  return data.foods?.[0]?.fdcId ?? null;
}

/**
 * Fetches nutrients per 100g for a known, verified fdcId. Prefer this over
 * search-by-name for menu ingredients: USDA's relevance ranking sometimes
 * puts a raw/Foundation entry above the intended cooked/SR Legacy one for
 * the same query (e.g. "rice, brown, long-grain, cooked" top-matched a RAW
 * rice entry), so search results should be manually verified once via
 * `findFdcId` and then pinned by ID rather than re-resolved on every request.
 */
export async function getIngredientNutrientsByFdcId(fdcId: number): Promise<IngredientNutrients> {
  const params = new URLSearchParams({ api_key: API_KEY });
  const res = await fetch(`${USDA_BASE}/food/${fdcId}?${params}`, CACHE_OPTIONS);
  if (!res.ok) {
    throw new Error(`USDA lookup failed for fdcId ${fdcId}: ${res.status}`);
  }
  const data = await res.json();

  // The detail endpoint's foodNutrients entries come in slightly different
  // shapes depending on data type, so read defensively.
  const byId = new Map<number, number>();
  for (const n of data.foodNutrients ?? []) {
    const id = n.nutrient?.id ?? n.nutrientId;
    const amount = n.amount ?? n.value ?? 0;
    if (typeof id === "number") byId.set(id, amount);
  }

  const result = {} as IngredientNutrients;
  for (const key of Object.keys(NUTRIENT_IDS) as NutrientKey[]) {
    result[key] = byId.get(NUTRIENT_IDS[key]) ?? 0;
  }
  return result;
}

/** Discovery helper for finding a candidate fdcId by name — verify the match before pinning it. */
export async function findFdcId(query: string): Promise<number | null> {
  return searchFoodId(query);
}
