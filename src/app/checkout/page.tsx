import { getWeeklyMenuNutrition } from "@/lib/weeklyMenu";
import CheckoutView from "@/components/CheckoutView";

export default async function CheckoutPage() {
  const menu = await getWeeklyMenuNutrition();
  return <CheckoutView menu={menu} />;
}
