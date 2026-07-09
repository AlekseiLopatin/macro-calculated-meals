"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/LocaleProvider";
import Logo from "./Logo";

export default function Footer() {
  const { t } = useI18n();

  return (
    <footer className="border-t border-[var(--color-border-light)]">
      <div className="mx-auto max-w-6xl px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-[var(--color-text-faint)]">
        <span className="flex items-center gap-2">
          <Logo className="h-5 w-5 shrink-0" />
          &copy; {new Date().getFullYear()} {t.footer.rights}
        </span>
        <span>{t.footer.nutrientNote}</span>
        <div className="flex items-center gap-4">
          <Link href="/privacy" className="hover:text-[var(--color-accent)]">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-[var(--color-accent)]">
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}
