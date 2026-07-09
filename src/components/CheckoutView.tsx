"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useI18n } from "@/i18n/LocaleProvider";
import { usePlanSelection } from "@/lib/PlanSelectionContext";
import { formatTemplate } from "@/i18n/types";
import { calculateMacros } from "@/lib/nutrition";
import { calculatePrice, formatTHB } from "@/lib/pricing";
import { composeSubscriptionPlan, PlanVariant } from "@/lib/weekPlan";
import { MealNutrition } from "@/lib/meals";

const OMISE_PUBLIC_KEY = process.env.NEXT_PUBLIC_OMISE_PUBLIC_KEY;

type PaymentMethod = "card" | "promptpay";
type Status = "idle" | "submitting" | "error";

function dayRangeLabel(dayNumbers: number[]): string {
  if (dayNumbers.length === 1) return String(dayNumbers[0]);
  return `${dayNumbers[0]}–${dayNumbers[dayNumbers.length - 1]}`;
}

const inputClass =
  "w-full rounded-xl px-4 py-2.5 border border-[var(--color-border-light)] bg-[var(--color-elevated-light)] outline-none focus:border-[var(--color-accent)]";
const labelClass = "block text-sm font-medium mb-1.5";

export default function CheckoutView({ meals }: { meals: MealNutrition[] }) {
  const { t } = useI18n();
  const router = useRouter();
  const { duration, calories, proteinPlan, bodyWeightKg, restrictions } = usePlanSelection();
  const restrictionsArr = useMemo(() => Array.from(restrictions), [restrictions]);

  const [planVariant, setPlanVariant] = useState<PlanVariant>("recommended");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("promptpay");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [referralCode, setReferralCode] = useState("");

  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");

  const price = useMemo(() => calculatePrice(calories, duration), [calories, duration]);
  const targetProteinG = useMemo(
    () => calculateMacros(calories, proteinPlan, bodyWeightKg).proteinG,
    [calories, proteinPlan, bodyWeightKg]
  );
  const plan = useMemo(
    () => composeSubscriptionPlan(meals, calories, targetProteinG, restrictionsArr, planVariant, price.days),
    [meals, calories, targetProteinG, restrictionsArr, planVariant, price.days]
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    try {
      let omiseToken: string | undefined;

      if (paymentMethod === "card") {
        if (!window.Omise) throw new Error("Payment form is still loading — please try again.");
        const [month, yearRaw] = cardExpiry.split("/").map((s) => s.trim());
        const year = yearRaw?.length === 2 ? `20${yearRaw}` : yearRaw;

        omiseToken = await new Promise<string>((resolve, reject) => {
          window.Omise!.createToken(
            "card",
            {
              name: cardName,
              number: cardNumber.replace(/\s+/g, ""),
              expiration_month: month ?? "",
              expiration_year: year ?? "",
              security_code: cardCvc,
            },
            (statusCode, response) => {
              if (statusCode === 200) resolve(response.id);
              else reject(new Error(response.message || "Card was declined."));
            }
          );
        });
      }

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          address: {
            line1: addressLine1,
            line2: addressLine2 || undefined,
            city,
            province,
            postalCode,
            notes: deliveryNotes || undefined,
          },
          duration,
          calories,
          proteinPlan,
          bodyWeightKg,
          restrictions: restrictionsArr,
          planVariant,
          paymentMethod,
          omiseToken,
          referralCode: referralCode || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.checkout.errorGeneric);

      sessionStorage.setItem("mk_last_order", JSON.stringify(data));
      router.push("/checkout/confirmation");
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : t.checkout.errorGeneric);
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-6 py-24">
      <Script
        src="https://cdn.omise.co/omise.js"
        strategy="afterInteractive"
        onLoad={() => {
          if (window.Omise && OMISE_PUBLIC_KEY) window.Omise.setPublicKey(OMISE_PUBLIC_KEY);
        }}
      />

      <div className="mb-12 text-center">
        <p className="mb-2 text-sm font-semibold tracking-[0.3em] text-[var(--color-text-faint)] uppercase">
          {t.checkout.eyebrow}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold mb-3">{t.checkout.heading}</h1>
        <p className="text-[var(--color-text-muted)] max-w-xl mx-auto">{t.checkout.subhead}</p>
      </div>

      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-10">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <h2 className="text-lg font-semibold mb-4">{t.checkout.contactHeading}</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={labelClass}>{t.checkout.fullName}</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{t.checkout.email}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{t.checkout.phone}</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold mb-4">{t.checkout.addressHeading}</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={labelClass}>{t.checkout.addressLine1}</label>
                <input
                  required
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>{t.checkout.addressLine2}</label>
                <input
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{t.checkout.city}</label>
                <input required value={city} onChange={(e) => setCity(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>{t.checkout.province}</label>
                <input
                  required
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{t.checkout.postalCode}</label>
                <input
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>{t.checkout.deliveryNotes}</label>
                <input
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold mb-4">{t.checkout.paymentHeading}</h2>
            <div className="flex gap-3 mb-4">
              <button
                type="button"
                onClick={() => setPaymentMethod("promptpay")}
                className={`flex-1 rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                  paymentMethod === "promptpay"
                    ? "border-[var(--color-accent)] bg-[var(--color-accent-muted)] text-[var(--color-accent)]"
                    : "border-[var(--color-border-light)]"
                }`}
              >
                {t.checkout.payWithPromptPay}
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod("card")}
                className={`flex-1 rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                  paymentMethod === "card"
                    ? "border-[var(--color-accent)] bg-[var(--color-accent-muted)] text-[var(--color-accent)]"
                    : "border-[var(--color-border-light)]"
                }`}
              >
                {t.checkout.payWithCard}
              </button>
            </div>

            {paymentMethod === "card" && (
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className={labelClass}>{t.checkout.cardName}</label>
                  <input
                    required
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>{t.checkout.cardNumber}</label>
                  <input
                    required
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className={labelClass}>{t.checkout.cardExpiry}</label>
                  <input
                    required
                    placeholder="MM/YY"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className={labelClass}>{t.checkout.cardCvc}</label>
                  <input
                    required
                    inputMode="numeric"
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
              </div>
            )}
          </div>

          <div>
            <label className={labelClass}>{t.checkout.referralCodeOptional}</label>
            <input
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value)}
              className={inputClass}
            />
          </div>

          {status === "error" && <p className="text-sm text-[var(--color-error)]">{errorMsg}</p>}

          <button
            type="submit"
            disabled={status === "submitting"}
            className="w-full rounded-full bg-[var(--color-accent)] text-[var(--color-on-accent)] font-semibold px-6 py-3.5 hover:bg-[var(--color-accent-hover)] transition-colors disabled:opacity-60"
          >
            {status === "submitting" ? t.checkout.placingOrder : t.checkout.placeOrder}
          </button>
        </form>

        <div className="rounded-3xl border border-[var(--color-border-light)] bg-[var(--color-elevated-light)] p-6 h-fit sticky top-24">
          <h2 className="text-lg font-semibold mb-4">{t.checkout.orderSummaryHeading}</h2>
          <p className="text-sm text-[var(--color-text-muted)] mb-4" dir="ltr">
            {formatTemplate(t.checkout.planLine, {
              calories,
              protein: proteinPlan,
              duration: t.configurator.durations[duration],
            })}
          </p>

          <div className="flex gap-2 mb-4">
            <button
              type="button"
              onClick={() => setPlanVariant("recommended")}
              className={`flex-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                planVariant === "recommended"
                  ? "bg-[var(--color-accent-muted)] text-[var(--color-accent)]"
                  : "bg-[var(--color-surface-light)] text-[var(--color-text-muted)]"
              }`}
            >
              {t.sampleMenu.recommendedPlan}
            </button>
            <button
              type="button"
              onClick={() => setPlanVariant("saver")}
              className={`flex-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                planVariant === "saver"
                  ? "bg-[var(--color-success)]/15 text-[var(--color-success)]"
                  : "bg-[var(--color-surface-light)] text-[var(--color-text-muted)]"
              }`}
            >
              {t.sampleMenu.saverPlan}
            </button>
          </div>

          {plan ? (
            <>
              <p className="text-sm font-semibold tracking-wide text-[var(--color-text-faint)] uppercase mb-2">
                {t.checkout.deliveryScheduleHeading}
              </p>
              <ul className="space-y-1.5 mb-4 text-sm">
                {plan.deliveries.map((drop) => (
                  <li key={drop.dropNumber} className="flex justify-between">
                    <span className="text-[var(--color-text-muted)]">
                      {formatTemplate(t.checkout.deliveryDropLabel, {
                        number: drop.dropNumber,
                        date: drop.deliveryDate,
                        days: dayRangeLabel(drop.dayNumbers),
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm text-[var(--color-text-faint)] mb-4">{t.sampleMenu.noPlanAvailable}</p>
          )}

          <div className="border-t border-[var(--color-border-light)] pt-4 flex items-baseline justify-between">
            <span className="text-sm text-[var(--color-text-muted)]">{t.checkout.totalDueToday}</span>
            <span className="text-2xl font-bold text-[var(--color-accent)]" dir="ltr">
              {formatTHB(price.total)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
