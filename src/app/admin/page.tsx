import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { getDishById } from "@/lib/weeklyMenu";
import { formatTHB } from "@/lib/pricing";

export const dynamic = "force-dynamic"; // always read fresh order data, never cache

interface DishLine {
  slot: string;
  dishId: string;
  kcal: number;
  proteinG: number;
  grams: number;
}

interface OrderRow {
  id: string;
  created_at: string;
  duration: string;
  calories: number;
  menu_type: string;
  include_sunday: boolean;
  restrictions: string[];
  total_thb: number;
  discount_pct: number;
  payment_method: string;
  payment_status: string;
  status: string;
  customers: { full_name: string; email: string; phone: string; referral_code: string } | null;
  delivery_addresses: {
    address_line1: string;
    address_line2: string | null;
    city: string;
    province: string;
    postal_code: string;
    delivery_notes: string | null;
  } | null;
  order_day_plans: {
    day_number: number;
    week_day: string;
    dishes: DishLine[];
    total_kcal: number;
    total_protein_g: number;
    total_cost_thb: number;
  }[];
  order_deliveries: {
    drop_number: number;
    day_numbers: number[];
    delivery_date: string;
    cutoff_at: string;
    status: string;
  }[];
}

function dayRangeLabel(dayNumbers: number[]): string {
  if (dayNumbers.length === 1) return String(dayNumbers[0]);
  return `${dayNumbers[0]}–${dayNumbers[dayNumbers.length - 1]}`;
}

export default async function AdminPage() {
  if (!supabaseAdmin) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-red-600">Backend is not configured — set the Supabase env vars.</p>
      </main>
    );
  }

  const { data: orders, error } = await supabaseAdmin
    .from("orders")
    .select(
      `id, created_at, duration, calories, menu_type, include_sunday, restrictions,
       total_thb, discount_pct, payment_method, payment_status, status,
       customers ( full_name, email, phone, referral_code ),
       delivery_addresses ( address_line1, address_line2, city, province, postal_code, delivery_notes ),
       order_day_plans ( day_number, week_day, dishes, total_kcal, total_protein_g, total_cost_thb ),
       order_deliveries ( drop_number, day_numbers, delivery_date, cutoff_at, status )`
    )
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-red-600">Failed to load orders: {error.message}</p>
      </main>
    );
  }

  const rows = (orders ?? []) as unknown as OrderRow[];

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-2xl font-bold mb-1">MacroKin Orders</h1>
      <p className="text-sm text-gray-500 mb-8">{rows.length} order{rows.length === 1 ? "" : "s"}</p>

      {rows.length === 0 && <p className="text-gray-500">No orders yet.</p>}

      <div className="space-y-6">
        {rows.map((order) => (
          <div key={order.id} className="rounded-xl border border-gray-200 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
              <div>
                <p className="font-semibold">{order.customers?.full_name ?? "(unknown customer)"}</p>
                <p className="text-sm text-gray-500">
                  {order.customers?.email} · {order.customers?.phone}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-xs text-gray-400">{order.id.slice(0, 8)}</p>
                <p className="text-xs text-gray-400">{new Date(order.created_at).toLocaleString()}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-3 text-xs">
              <span className="rounded-full bg-gray-100 px-2.5 py-1">{order.duration}</span>
              <span className="rounded-full bg-gray-100 px-2.5 py-1">{order.calories} kcal</span>
              <span className="rounded-full bg-gray-100 px-2.5 py-1">
                {order.menu_type === "lunchOnly" ? "Lunch only" : "Full menu"}
                {order.include_sunday ? " · +Sunday" : ""}
              </span>
              <span
                className={`rounded-full px-2.5 py-1 ${
                  order.payment_status === "paid" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                }`}
              >
                {order.payment_method} · {order.payment_status}
              </span>
              <span className="rounded-full bg-gray-100 px-2.5 py-1">{formatTHB(order.total_thb)}</span>
              {order.restrictions.map((r) => (
                <span key={r} className="rounded-full bg-blue-50 text-blue-700 px-2.5 py-1">
                  {r}
                </span>
              ))}
            </div>

            {order.delivery_addresses && (
              <p className="text-sm text-gray-600 mb-3">
                {order.delivery_addresses.address_line1}
                {order.delivery_addresses.address_line2 ? `, ${order.delivery_addresses.address_line2}` : ""},{" "}
                {order.delivery_addresses.city}, {order.delivery_addresses.province}{" "}
                {order.delivery_addresses.postal_code}
                {order.delivery_addresses.delivery_notes ? ` — ${order.delivery_addresses.delivery_notes}` : ""}
              </p>
            )}

            <details className="text-sm">
              <summary className="cursor-pointer font-medium text-gray-700">
                Delivery schedule ({order.order_deliveries.length} drops) & day plan (
                {order.order_day_plans.length} days)
              </summary>

              <div className="mt-3 space-y-1">
                {[...order.order_deliveries]
                  .sort((a, b) => a.drop_number - b.drop_number)
                  .map((drop) => (
                    <p key={drop.drop_number} className="text-gray-600">
                      Delivery {drop.drop_number} · {drop.delivery_date} · Days {dayRangeLabel(drop.day_numbers)} ·{" "}
                      <span className="text-gray-400">cutoff {new Date(drop.cutoff_at).toLocaleString()}</span> ·{" "}
                      {drop.status}
                    </p>
                  ))}
              </div>

              <div className="mt-4 space-y-3">
                {[...order.order_day_plans]
                  .sort((a, b) => a.day_number - b.day_number)
                  .map((day) => (
                    <div key={day.day_number} className="border-t border-gray-100 pt-2">
                      <p className="font-medium text-gray-700">
                        Day {day.day_number} ({day.week_day}) — {day.total_kcal} kcal · {day.total_protein_g}g
                        protein · {formatTHB(day.total_cost_thb)}
                      </p>
                      <ul className="ml-4 list-disc text-gray-600">
                        {day.dishes.map((d, i) => {
                          const dish = getDishById(d.dishId);
                          return (
                            <li key={i}>
                              {d.slot}: {dish?.name ?? d.dishId} — {d.kcal} kcal, {d.grams}g
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
              </div>
            </details>
          </div>
        ))}
      </div>
    </main>
  );
}
