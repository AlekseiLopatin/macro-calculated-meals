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

  // Added for the fixed weekly menu (7-day kitchen schedule)
  330137: 25, // Greek yogurt, plain nonfat
  171711: 60, // Blueberries, raw (imported)
  169640: 40, // Honey
  173905: 8, // Oats, cooked
  173944: 5, // Banana, raw
  172470: 25, // Peanut butter, smooth
  168588: 60, // Almond butter (imported)
  171639: 35, // Turkey bacon, cooked (imported)
  173417: 30, // Cottage cheese, lowfat (imported dairy)
  169124: 8, // Pineapple, raw
  171985: 100, // Salmon, smoked (lox) (premium imported)
  172688: 12, // Bread, whole wheat
  172475: 8, // Tofu, firm, raw
  170457: 6, // Tomato, raw
  168635: 45, // Beef, top sirloin, cooked
  169292: 7, // Zucchini, cooked
  170054: 8, // Tomato sauce, canned
  171956: 60, // Cod, cooked (imported)
  170033: 4, // Potato, baked
  169141: 8, // Green beans, cooked
  168250: 25, // Pork tenderloin, cooked
  171971: 45, // Shrimp, cooked
  168914: 4, // Rice noodles, cooked
  170393: 5, // Carrots, raw
  169975: 4, // Cabbage, raw
  169247: 10, // Romaine lettuce, raw
  171247: 70, // Parmesan cheese, grated (imported)
  172421: 6, // Lentils, cooked
  168240: 30, // Pork chop, cooked
  175177: 40, // Tilapia, cooked
  168390: 50, // Asparagus, cooked (imported)
  174289: 25, // Hummus, commercial
  168409: 4, // Cucumber, raw
  170158: 55, // Almonds, dry roasted (imported)
  171723: 45, // Cranberries, dried (imported)
  173177: 90, // Whey protein powder (imported)
  170250: 20, // Rice cakes, brown rice
  170394: 5, // Carrots, cooked
  173424: 9, // Egg, hard-boiled
  171506: 30, // Turkey, ground, cooked
};
