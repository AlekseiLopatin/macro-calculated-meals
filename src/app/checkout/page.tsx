import { getAllSampleMealsNutrition } from "@/lib/meals";
import CheckoutView from "@/components/CheckoutView";

export default async function CheckoutPage() {
  const meals = await getAllSampleMealsNutrition();
  return <CheckoutView meals={meals} />;
}
