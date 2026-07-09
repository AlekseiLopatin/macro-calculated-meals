"use client";

import { useI18n } from "@/i18n/LocaleProvider";

export default function HowItWorks() {
  const { t } = useI18n();

  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <div className="mb-12 text-center">
        <p className="mb-2 text-sm font-semibold tracking-[0.3em] text-[var(--color-text-faint)] uppercase">
          {t.howItWorks.eyebrow}
        </p>
        <h2 className="text-3xl sm:text-4xl font-bold">{t.howItWorks.heading}</h2>
      </div>
      <div className="grid sm:grid-cols-3 gap-8">
        {t.howItWorks.steps.map((step, i) => (
          <div
            key={step.title}
            className="rounded-2xl border border-[var(--color-border-light)] p-6"
          >
            <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-accent)] text-[var(--color-on-accent)] font-semibold">
              {i + 1}
            </div>
            <h3 className="font-semibold mb-2">{step.title}</h3>
            <p className="text-sm text-[var(--color-text-muted)]">{step.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
