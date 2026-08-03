import { NextRequest, NextResponse } from "next/server";
import Omise from "omise";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { calculatePrice } from "@/lib/pricing";
import { getWeeklyMenuNutrition } from "@/lib/weeklyMenu";
import { composeSubscriptionPlan } from "@/lib/weekPlan";
import type { CaloriePlan, Duration, MenuType, Restriction } from "@/lib/nutrition";

interface CheckoutBody {
  fullName: string;
  email: string;
  phone: string;
  address: {
    line1: string;
    line2?: string;
    city: string;
    province: string;
    postalCode: string;
    notes?: string;
  };
  duration: Duration;
  calories: CaloriePlan;
  menuType: MenuType;
  includeSunday: boolean;
  restrictions: Restriction[];
  paymentMethod: "card" | "promptpay";
  omiseToken?: string; // required when paymentMethod === "card"
  referralCode?: string;
}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

function validate(body: Partial<CheckoutBody>): string | null {
  if (!isNonEmptyString(body.fullName)) return "Full name is required.";
  if (!isNonEmptyString(body.email)) return "Email is required.";
  if (!isNonEmptyString(body.phone)) return "Phone number is required.";
  if (!body.address || !isNonEmptyString(body.address.line1)) return "Delivery address is required.";
  if (!isNonEmptyString(body.address?.city)) return "City is required.";
  if (!isNonEmptyString(body.address?.province)) return "Province is required.";
  if (!isNonEmptyString(body.address?.postalCode)) return "Postal code is required.";
  if (!body.duration || !body.calories) {
    return "Plan selection is incomplete.";
  }
  if (body.menuType !== "full" && body.menuType !== "lunchOnly") return "Invalid menu type.";
  if (typeof body.includeSunday !== "boolean") return "Invalid Sunday preference.";
  if (body.paymentMethod !== "card" && body.paymentMethod !== "promptpay") return "Invalid payment method.";
  if (body.paymentMethod === "card" && !isNonEmptyString(body.omiseToken)) {
    return "Missing card token.";
  }
  return null;
}

export async function POST(req: NextRequest) {
  if (!supabaseAdmin) {
    return NextResponse.json({ error: "Backend is not configured yet." }, { status: 503 });
  }
  const omiseSecretKey = process.env.OMISE_SECRET_KEY;
  if (!omiseSecretKey) {
    return NextResponse.json({ error: "Payment gateway is not configured yet." }, { status: 503 });
  }

  let body: Partial<CheckoutBody>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const validationError = validate(body);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }
  const checkout = body as CheckoutBody;

  const { total, discountPct, days } = calculatePrice(
    checkout.calories,
    checkout.duration,
    checkout.menuType,
    checkout.includeSunday
  );

  const weeklyMenu = await getWeeklyMenuNutrition();
  const plan = composeSubscriptionPlan(
    weeklyMenu,
    checkout.calories,
    checkout.restrictions,
    days,
    checkout.menuType,
    checkout.includeSunday
  );

  if (plan.hasConflicts) {
    return NextResponse.json(
      { error: "This week's fixed menu includes a dish that conflicts with your restrictions — try relaxing one." },
      { status: 422 }
    );
  }

  const omise = Omise({ secretKey: omiseSecretKey });
  const amountSatang = Math.round(total * 100);

  let charge;
  try {
    if (checkout.paymentMethod === "promptpay") {
      const source = await omise.sources.create({
        amount: amountSatang,
        currency: "thb",
        type: "promptpay",
      });
      charge = await omise.charges.create({
        amount: amountSatang,
        currency: "thb",
        source: source.id,
      });
    } else {
      charge = await omise.charges.create({
        amount: amountSatang,
        currency: "thb",
        card: checkout.omiseToken,
      });
    }
  } catch (err) {
    return NextResponse.json({ error: "Payment could not be processed.", detail: `${err}` }, { status: 402 });
  }

  if (charge.status === "failed" || charge.status === "expired") {
    return NextResponse.json({ error: "Payment was declined." }, { status: 402 });
  }

  const referralCode = `MK-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  const { data: customer, error: customerErr } = await supabaseAdmin
    .from("customers")
    .insert({
      full_name: checkout.fullName,
      email: checkout.email,
      phone: checkout.phone,
      referral_code: referralCode,
      referred_by_code: checkout.referralCode ?? null,
    })
    .select()
    .single();
  if (customerErr || !customer) {
    return NextResponse.json({ error: "Could not save customer details." }, { status: 500 });
  }

  const { data: address, error: addressErr } = await supabaseAdmin
    .from("delivery_addresses")
    .insert({
      customer_id: customer.id,
      address_line1: checkout.address.line1,
      address_line2: checkout.address.line2 ?? null,
      city: checkout.address.city,
      province: checkout.address.province,
      postal_code: checkout.address.postalCode,
      delivery_notes: checkout.address.notes ?? null,
    })
    .select()
    .single();
  if (addressErr || !address) {
    return NextResponse.json({ error: "Could not save delivery address." }, { status: 500 });
  }

  const { data: order, error: orderErr } = await supabaseAdmin
    .from("orders")
    .insert({
      customer_id: customer.id,
      delivery_address_id: address.id,
      duration: checkout.duration,
      calories: checkout.calories,
      menu_type: checkout.menuType,
      include_sunday: checkout.includeSunday,
      restrictions: checkout.restrictions,
      total_thb: total,
      discount_pct: discountPct,
      referral_code_used: checkout.referralCode ?? null,
      payment_method: checkout.paymentMethod,
      payment_status: charge.status === "successful" ? "paid" : "pending",
      omise_charge_id: charge.id,
    })
    .select()
    .single();
  if (orderErr || !order) {
    return NextResponse.json({ error: "Could not save order." }, { status: 500 });
  }

  await supabaseAdmin.from("order_day_plans").insert(
    plan.days.map((d) => ({
      order_id: order.id,
      day_number: d.dayNumber,
      week_day: d.weekDay,
      dishes: d.entries.map((e) => ({
        slot: e.slot,
        dishId: e.dish.dish.id,
        kcal: e.scaledKcal,
        proteinG: e.scaledProteinG,
        grams: e.scaledGrams,
      })),
      total_kcal: d.totalKcal,
      total_protein_g: d.totalProteinG,
      total_cost_thb: d.totalCostTHB,
    }))
  );

  await supabaseAdmin.from("order_deliveries").insert(
    plan.deliveries.map((drop) => ({
      order_id: order.id,
      drop_number: drop.dropNumber,
      day_numbers: drop.dayNumbers,
      delivery_date: drop.deliveryDate,
      cutoff_at: drop.cutoffAt,
    }))
  );

  return NextResponse.json({
    orderId: order.id,
    paymentStatus: order.payment_status,
    referralCode,
    total,
    days,
    deliveries: plan.deliveries,
    promptPayQrUrl:
      checkout.paymentMethod === "promptpay"
        ? charge.source?.scannable_code?.image?.download_uri ?? null
        : null,
  });
}
