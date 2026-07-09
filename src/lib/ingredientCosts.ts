// Placeholder Thai market cost estimates (THB per 100g of the ingredient as used
// in these recipes — i.e. cooked/prepared weight). These are rough, directionally
// realistic ballpark figures (salmon and quinoa are imported and pricier than
// chicken or rice, for example) meant to make the "Saver" comparison meaningful.
// Swap in real supplier pricing before launch.
export const INGREDIENT_COST_THB_PER_100G: Record<number, number> = {
  171477: 10, // Chicken breast, cooked
  169704: 2, // Brown rice, cooked
  169967: 7, // Broccoli, cooked
  171413: 30, // Olive oil
  171999: 80, // Salmon, cooked (imported)
  168483: 5, // Sweet potato, cooked
  168463: 6, // Spinach, cooked
  172187: 9, // Eggs, cooked
  171705: 20, // Avocado
  168917: 35, // Quinoa, cooked (imported)
  173735: 4, // Black beans, cooked
  170108: 8, // Red bell pepper
};
