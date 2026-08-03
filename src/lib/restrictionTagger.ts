/**
 * Rules-based restriction tagger.
 *
 * The old fixed-menu library (28 dishes) had every Restriction hand-tagged
 * per dish. That doesn't scale — and manual tagging at that scale already
 * had inconsistencies (e.g. a yogurt+honey snack correctly missing
 * lactose-free/honey-free, but also missing nut-free despite having no nuts
 * in it). A recipe library with hundreds of dishes needs restrictions
 * *derived* from the ingredient list, not typed by hand each time.
 *
 * Approach: each Restriction has a list of keyword patterns. If any
 * ingredient's description or label matches a pattern, the dish violates
 * that restriction (does NOT get the "-free" tag). A dish is tagged
 * "X-free" only if none of its ingredients trip X's patterns.
 *
 * `spicy-free` is the one restriction that can't be reliably read off a
 * plain ingredient list (spiciness is usually a seasoning/prep detail, not
 * a base ingredient) — it defaults to true unless an explicit heat keyword
 * shows up, and dish authors can override it via `manualOverrides`.
 */
import { MealIngredient } from "./meals";
import { Restriction } from "./nutrition";

type KeywordRule = { restriction: Restriction; keywords: RegExp[] };

// Word-boundary-ish matching on lowercased "label description" text.
// Kept as plain substring regexes (not \b-anchored) so things like
// "sweetened" still match "sugar"-adjacent terms, but each pattern is
// specific enough in practice (checked against the existing 28-dish library
// as a regression check — see restrictionTagger.dev-check below).
const RULES: KeywordRule[] = [
  {
    restriction: "gluten-free",
    keywords: [/wheat/, /\bbread\b/, /\bflour\b/, /\bpasta\b/, /\bnoodle/, /barley/, /\brye\b/, /cracker/, /tortilla/, /\bwrap\b/, /couscous/, /breadcrumb/, /\bbeer\b/, /\btoast/],
  },
  {
    restriction: "lactose-free",
    keywords: [/\bmilk\b/, /cheese/, /yogurt/, /\bcream\b/, /(?<!peanut )(?<!almond )\bbutter\b/, /\bwhey\b/, /casein/],
  },
  { restriction: "eggs-free", keywords: [/\begg/] },
  {
    restriction: "nut-free",
    keywords: [/almond/, /peanut/, /walnut/, /cashew/, /pecan/, /pistachio/, /hazelnut/, /macadamia/, /pine nut/],
  },
  { restriction: "honey-free", keywords: [/\bhoney\b/] },
  {
    restriction: "seafood-free",
    keywords: [/\bfish\b/, /salmon/, /\bcod\b/, /tilapia/, /shrimp/, /\bcrab\b/, /lobster/, /scallop/, /\btuna\b/, /sardine/, /anchovy/, /crustacean/, /mollusk/],
  },
  { restriction: "mustard-free", keywords: [/mustard/] },
  { restriction: "sugar-free", keywords: [/\bsugar\b/, /\bhoney\b/, /\bsyrup\b/, /sweetened/] },
  { restriction: "dessert-free", keywords: [/\bsugar\b/, /\bhoney\b/, /\bsyrup\b/, /sweetened/, /chocolate/] },
  {
    restriction: "meat-free",
    keywords: [/chicken/, /\bbeef\b/, /\bpork\b/, /turkey/, /bacon/, /sausage/, /steak/, /\blamb\b/, /\bduck\b/, /\bveal\b/, /\bham\b/],
  },
  { restriction: "pork-free", keywords: [/\bpork\b/, /bacon/, /\bham\b/] },
  { restriction: "red-meat-free", keywords: [/\bbeef\b/, /\bpork\b/, /\blamb\b/, /\bveal\b/, /bacon/, /\bham\b/, /steak/] },
  { restriction: "poultry-free", keywords: [/chicken/, /turkey/, /\bduck\b/, /poultry/] },
  { restriction: "fish-free", keywords: [/\bfish\b/, /salmon/, /\bcod\b/, /tilapia/, /\btuna\b/, /sardine/, /anchovy/] },
  { restriction: "mushroom-free", keywords: [/mushroom/] },
  { restriction: "onion-free", keywords: [/\bonion/, /scallion/, /shallot/, /\bleek/] },
  { restriction: "rice-free", keywords: [/\brice\b/] },
  { restriction: "pasta-free", keywords: [/\bpasta\b/, /noodle/, /macaroni/, /spaghetti/] },
  { restriction: "potato-free", keywords: [/potato/] }, // deliberately also matches "sweet potato"
  { restriction: "bread-free", keywords: [/\bbread\b/, /\btoast/, /\bwrap\b/, /tortilla/, /\bbun\b/] },
];

const SPICY_KEYWORDS = [/chili/, /jalape/, /cayenne/, /hot sauce/, /sriracha/, /chili powder/, /\bspicy\b/];

function ingredientText(ing: MealIngredient): string {
  return `${ing.label} ${ing.description}`.toLowerCase();
}

/**
 * Derives the full Restriction[] tag list for a dish from its ingredients.
 * `manualOverrides` lets a dish author force a specific restriction on/off
 * when the keyword rules get it wrong (most commonly spicy-free, or an
 * ingredient whose description doesn't obviously say what it is).
 */
export function deriveRestrictions(
  ingredients: MealIngredient[],
  manualOverrides: Partial<Record<Restriction, boolean>> = {}
): Restriction[] {
  const texts = ingredients.map(ingredientText);
  const result: Restriction[] = [];

  for (const rule of RULES) {
    if (manualOverrides[rule.restriction] !== undefined) {
      if (manualOverrides[rule.restriction]) result.push(rule.restriction);
      continue;
    }
    const violated = texts.some((t) => rule.keywords.some((kw) => kw.test(t)));
    if (!violated) result.push(rule.restriction);
  }

  const spicyOverride = manualOverrides["spicy-free"];
  if (spicyOverride !== undefined) {
    if (spicyOverride) result.push("spicy-free");
  } else {
    const isSpicy = texts.some((t) => SPICY_KEYWORDS.some((kw) => kw.test(t)));
    if (!isSpicy) result.push("spicy-free");
  }

  return result;
}
