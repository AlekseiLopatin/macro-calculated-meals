"use client";

import { useI18n } from "@/i18n/LocaleProvider";
import LanguageSwitcher from "./LanguageSwitcher";
import Logo from "./Logo";

export default function SiteHeader() {
  const { t } = useI18n();

  return (
    <header className="absolute top-0 z-20 w-full">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-white">
        <div className="flex items-center gap-2">
          <Logo className="h-7 w-7 shrink-0" />
          <span className="font-bold tracking-tight text-lg">{t.nav.brand}</span>
        </div>
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <a
            href="#waitlist"
            className="rounded-full bg-[var(--color-accent)] text-[var(--color-on-accent)] px-4 py-2 text-sm font-medium hover:bg-[var(--color-accent-hover)] transition-colors"
          >
            {t.nav.joinWaitlist}
          </a>
        </div>
      </div>
    </header>
  );
}
