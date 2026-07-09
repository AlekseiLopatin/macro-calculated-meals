import type { Metadata } from "next";
import Link from "next/link";
import { SITE_NAME, CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Terms of Service — ${SITE_NAME}`,
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-24">
      <Link href="/" className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-accent)]">
        ← Back to {SITE_NAME}
      </Link>
      <h1 className="text-3xl font-bold mt-6 mb-2">Terms of Service</h1>
      <p className="text-sm text-[var(--color-text-faint)] mb-10">Last updated: July 9, 2026</p>

      <div className="space-y-8 text-[var(--color-text-muted)] leading-relaxed">
        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">Where things stand</h2>
          <p>
            {SITE_NAME} processes real subscription orders and payments through this site.
            Delivery is limited to the coverage areas we currently operate in; if we can&rsquo;t
            reach your address yet, we&rsquo;ll let you know before charging you.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">
            Orders and payment
          </h2>
          <p>
            When you check out, you&rsquo;re charged the full subscription total shown at checkout
            via our payment processor (card or PromptPay). Meals are assigned to your order based
            on your calorie, protein, and dietary-restriction selections and may repeat across a
            longer subscription depending on menu availability at the time.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">
            Delivery schedule
          </h2>
          <p>
            Meals are delivered in batches of a few days at a time rather than daily, on the
            schedule shown in your order confirmation. Each delivery has a cutoff time; changes
            requested after that cutoff may not be possible for that delivery.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">
            Cancellations and refunds
          </h2>
          <p>
            To cancel or request a refund for an order, contact us at the email below as soon as
            possible. Deliveries already prepared or dispatched before your request generally
            can&rsquo;t be refunded.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">
            Nutrition information
          </h2>
          <p>
            Macro and micronutrient values shown on this site are calculated from USDA FoodData
            Central ingredient data and standard adult daily reference values. They are estimates
            for planning purposes, not medical advice. If you have a medical condition, allergy,
            or specific dietary requirement, please consult a qualified professional before
            relying on this information.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">
            Pricing shown on this site
          </h2>
          <p>
            Prices displayed in the plan configurator and at checkout are in Thai Baht (THB) and
            reflect the total you&rsquo;ll be charged for the subscription length you select.
            Joining the waitlist does not reserve a price or place an order.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">Acceptable use</h2>
          <p>
            Please don&rsquo;t misuse this site — that includes attempting to disrupt it, scrape
            it at scale, or submit false information through the waitlist form.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">No warranty</h2>
          <p>
            This site is provided &ldquo;as is&rdquo; during the pre-launch period, without
            warranties of any kind, express or implied.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">Governing law</h2>
          <p>These terms are governed by the laws of Thailand.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">Changes</h2>
          <p>
            We may update these terms as the service develops. Material changes will be reflected
            by an updated date at the top of this page.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">Contact</h2>
          <p>
            Questions about these terms?{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-[var(--color-accent)]">
              {CONTACT_EMAIL}
            </a>
          </p>
        </section>
      </div>
    </main>
  );
}
