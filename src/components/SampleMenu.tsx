import { getAllSampleMealsNutrition } from "@/lib/meals";
import SampleMenuView from "./SampleMenuView";

export default async function SampleMenu() {
  const meals = await getAllSampleMealsNutrition();
  return <SampleMenuView meals={meals} />;
}
