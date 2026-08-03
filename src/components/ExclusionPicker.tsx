"use client";

import { useState } from "react";
import { RESTRICTION_CATEGORIES, RestrictionCategoryId, Restriction } from "@/lib/nutrition";
import { formatTemplate } from "@/i18n/types";
import { useI18n } from "@/i18n/LocaleProvider";
import { usePlanSelection } from "@/lib/PlanSelectionContext";

export default function ExclusionPicker() {
  const { t } = useI18n();
  const { restrictions, toggleRestriction, clearRestrictions } = usePlanSelection();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<Set<RestrictionCategoryId>>(
    new Set(RESTRICTION_CATEGORIES.map((c) => c.id))
  );

  const toggleExpanded = (id: RestrictionCategoryId) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const count = restrictions.size;

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full sm:w-auto rounded-full border border-[var(--color-border-light)] px-4 py-2 text-sm font-medium text-[var(--color-text-muted)] hover:border-[var(--color-accent)] transition-colors"
      >
        {count > 0 ? formatTemplate(t.configurator.restrictionsButton, { count }) : t.configurator.dietaryRestrictions}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 overflow-y-auto" onClick={() => setOpen(false)}>
          <div
            className="w-full max-w-md rounded-3xl bg-[var(--color-elevated-light)] mt-8 mb-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--color-border-light)]">
              <h3 className="text-lg font-bold">
                {formatTemplate(t.configurator.restrictionsHeading, { count })}
              </h3>
              <div className="flex items-center gap-3">
                {count > 0 && (
                  <button
                    type="button"
                    onClick={clearRestrictions}
                    aria-label={t.configurator.clearAll}
                    className="text-[var(--color-text-faint)] hover:text-[var(--color-error)] transition-colors"
                  >
                    {t.configurator.clearAll}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="text-xl leading-none text-[var(--color-text-faint)] hover:text-[var(--foreground)]"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="max-h-[60vh] overflow-y-auto px-6 py-2 divide-y divide-[var(--color-border-light)]">
              {RESTRICTION_CATEGORIES.map((category) => {
                const isExpanded = expanded.has(category.id);
                const selectedInCategory = category.restrictions.filter((r) => restrictions.has(r)).length;
                return (
                  <div key={category.id} className="py-3">
                    <button
                      type="button"
                      onClick={() => toggleExpanded(category.id)}
                      className="w-full flex items-center justify-between text-left"
                    >
                      <span className="font-semibold">
                        {t.configurator.restrictionCategories[category.id]}
                        {selectedInCategory > 0 && (
                          <span className="ml-2 text-xs font-normal text-[var(--color-accent)]">
                            ({selectedInCategory})
                          </span>
                        )}
                      </span>
                      <span className="text-[var(--color-text-faint)]">{isExpanded ? "▲" : "▼"}</span>
                    </button>

                    {isExpanded && (
                      <div className="mt-3 space-y-2.5">
                        {category.restrictions.map((r: Restriction) => (
                          <label
                            key={r}
                            className="flex items-center justify-between cursor-pointer text-sm"
                          >
                            <span>{t.configurator.restrictions[r]}</span>
                            <input
                              type="checkbox"
                              checked={restrictions.has(r)}
                              onChange={() => toggleRestriction(r)}
                              className="h-4 w-4 accent-[var(--color-accent)]"
                            />
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="p-6 pt-4">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-full rounded-full bg-[var(--color-accent)] text-[var(--color-on-accent)] font-semibold px-6 py-3 hover:bg-[var(--color-accent-hover)] transition-colors"
              >
                {t.configurator.applySettings}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
