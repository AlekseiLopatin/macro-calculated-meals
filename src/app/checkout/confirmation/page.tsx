"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useI18n } from "@/i18n/LocaleProvider";
import { formatTemplate } from "@/i18n/types";
import { formatTHB } from "@/lib/pricing";

interface DeliveryDrop {
  dropNumber: number;
  dayNumbers: number[];
  deliveryDate: string;
}

interface CheckoutResult {
  orderId: string;
  paymentStatus: "paid" | "pending" | "failed";
  referralCode: string;
  total: number;
  days: number;
  deliveries: DeliveryDrop[];
  promptPayQrUrl: string | null;
}

function dayRangeLabel(dayNumbers: number[]): string {
  if (dayNumbers.length === 1) return String(dayNumbers[0]);
  return `${dayNumbers[0]}–${dayNumbers[dayNumbers.length - 1]}`;
}

export default function ConfirmationPage() {
  const { t } = useI18n();
  const [order, setOrder] = useState<CheckoutResult | null | undefined>(undefined);

  useEffect(() => {
    const raw = sessionStorage.getItem("mk_last_order");
    setOrder(raw ? (JSON.parse(raw) as CheckoutResult) : null);
  }, []);

  if (order === undefined) return null;

  if (order === null) {
    return (
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <Link href="/" className="text-[var(--color-accent)] font-medium">
          {t.checkout.backToHome}
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-6 py-24 text-center">
      <h1 className="text-3xl font-bold mb-3">{t.checkout.confirmationHeading}</h1>
      <p className="text-[var(--color-text-muted)] mb-8">{t.checkout.confirmationSubhead}</p>

      <div className="rounded-3xl border border-[var(--color-border-light)] bg-[var(--color-elevated-light)] p-6 text-left">
        <div className="flex justify-between text-sm mb-4">
          <span className="text-[var(--color-text-muted)]">{t.checkout.orderNumber}</span>
          <span className="font-mono font-medium" dir="ltr">
            {order.orderId.slice(0, 8)}
          </span>
        </div>
        <div className="flex justify-between text-sm mb-4">
          <span className="text-[var(--color-text-muted)]">{t.checkout.totalDueToday}</span>
          <span className="font-bold text-[var(--color-accent)]" dir="ltr">
            {formatTHB(order.total)}
          </span>
        </div>
        <div className="flex justify-between text-sm mb-4">
          <span className="text-[var(--color-text-muted)]">{t.checkout.paymentHeading}</span>
          <span className="font-medium">
            {order.paymentStatus === "paid" ? t.checkout.paymentPaid : t.checkout.paymentPending}
          </span>
        </div>

        {order.promptPayQrUrl && (
          <div className="mb-4 text-center">
            <p className="text-sm text-[var(--color-text-muted)] mb-3">
              {t.checkout.promptPayInstructions}
            </p>
            <Image
              src={order.promptPayQrUrl}
              alt="PromptPay QR code"
              width={220}
              height={220}
              className="mx-auto rounded-xl border border-[var(--color-border-light)]"
              unoptimized
            />
          </div>
        )}

        <p className="text-sm font-semibold tracking-wide text-[var(--color-text-faint)] uppercase mb-2">
          {t.checkout.deliveryScheduleHeading}
        </p>
        <ul className="space-y-1.5 text-sm">
          {order.deliveries.map((drop) => (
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
      </div>

      <Link href="/" className="mt-8 inline-block text-[var(--color-accent)] font-medium">
        {t.checkout.backToHome}
      </Link>
    </main>
  );
}
