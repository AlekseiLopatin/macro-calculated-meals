import { getIngredientLibraryNutrition } from "@/lib/ingredientLibrary";
import DishConstructorView from "./DishConstructorView";

export default async function DishConstructor() {
  const items = await getIngredientLibraryNutrition();
  return <DishConstructorView items={items} />;
}
