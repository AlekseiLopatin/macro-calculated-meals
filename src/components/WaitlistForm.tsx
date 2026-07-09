"use client";

import { FormEvent, useState } from "react";
import { useI18n } from "@/i18n/LocaleProvider";
import { supabase } from "@/lib/supabaseClient";

type Status = "idle" | "submitting" | "submitted" | "error" | "unavailable";

export default function WaitlistForm() {
  const { t, locale } = useI18n();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      return;
    }
    if (!supabase) {
      setStatus("unavailable");
      return;
    }
    setStatus("submitting");
    const { error } = await supabase.from("waitlist").insert({ email, locale });
    // 23505 = unique_violation — they're already on the list, treat as success.
    if (error && error.code !== "23505") {
      setStatus("error");
      return;
    }
    setStatus("submitted");
  };

  return (
    <section
      id="waitlist"
      className="bg-[var(--color-surface-light)] border-y border-[var(--color-border-light)]"
    >
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold mb-3">{t.waitlist.heading}</h2>
        <p className="text-[var(--color-text-muted)] mb-8">{t.waitlist.body}</p>

        {status === "submitted" ? (
          <p className="text-[var(--color-success)] font-medium">{t.waitlist.submitted}</p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 justify-center">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === "error" || status === "unavailable") setStatus("idle");
              }}
              placeholder={t.waitlist.placeholder}
              className="rounded-full px-5 py-3 border border-[var(--color-border-light)] bg-[var(--color-elevated-light)] w-full sm:w-80 outline-none focus:border-[var(--color-accent)]"
            />
            <button
              type="submit"
              disabled={status === "submitting"}
              className="rounded-full bg-[var(--color-accent)] text-[var(--color-on-accent)] font-semibold px-6 py-3 hover:bg-[var(--color-accent-hover)] transition-colors disabled:opacity-60"
            >
              {status === "submitting" ? t.waitlist.submitting : t.waitlist.button}
            </button>
          </form>
        )}
        {status === "error" && (
          <p className="mt-3 text-sm text-[var(--color-error)]">{t.waitlist.error}</p>
        )}
        {status === "unavailable" && (
          <p className="mt-3 text-sm text-[var(--color-text-faint)]">{t.waitlist.unavailable}</p>
        )}
      </div>
    </section>
  );
}
