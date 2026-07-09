import type { Metadata } from "next";
import Link from "next/link";
import { SITE_NAME, CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Privacy Policy — ${SITE_NAME}`,
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-24">
      <Link href="/" className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-accent)]">
        ← Back to {SITE_NAME}
      </Link>
      <h1 className="text-3xl font-bold mt-6 mb-2">Privacy Policy</h1>
      <p className="text-sm text-[var(--color-text-faint)] mb-10">Last updated: July 2, 2026</p>

      <div className="space-y-8 text-[var(--color-text-muted)] leading-relaxed">
        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">Who we are</h2>
          <p>
            {SITE_NAME} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) is a meal delivery service based in
            Thailand, currently in pre-launch. This policy explains what information we collect
            through this website and how we use it.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">What we collect</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong className="text-[var(--foreground)]">Waitlist email address</strong> — when
              you join the waitlist, we store your email and your selected language so we can
              contact you at launch.
            </li>
            <li>
              <strong className="text-[var(--foreground)]">Language preference</strong> — stored
              only in your browser (local storage), never sent to our servers.
            </li>
          </ul>
          <p className="mt-2">
            We do not collect payment information, health data, or precise location through this
            site today. That will change once ordering and delivery are live, and this policy
            will be updated before that happens.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">How we use it</h2>
          <p>
            We use your email solely to notify you about {SITE_NAME}&rsquo;s launch, delivery
            availability in your area, and founding-member offers. We do not sell or share your
            email with third parties for marketing.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">
            Third-party services
          </h2>
          <p>We rely on a small number of service providers to run this site:</p>
          <ul className="list-disc pl-5 space-y-1 mt-2">
            <li>Hosting: Vercel</li>
            <li>Waitlist storage: Supabase (once connected)</li>
            <li>
              Nutrition data: USDA FoodData Central (a public U.S. government database — no
              personal data is shared with or received from this source)
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">Your rights</h2>
          <p>
            You can ask us to access, correct, or delete your waitlist email at any time by
            emailing{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-[var(--color-accent)]">
              {CONTACT_EMAIL}
            </a>
            . If you are in the EU/EEA, you have rights under GDPR; if you are in Thailand, you
            have rights under the Personal Data Protection Act (PDPA) — both are honored the same
            way, through the contact above.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">Children</h2>
          <p>This site is not directed at children, and we do not knowingly collect data from anyone under 16.</p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">Changes</h2>
          <p>
            We may update this policy as the service grows — especially once ordering, payments,
            and delivery are introduced. Material changes will be reflected by an updated date at
            the top of this page.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-2">Contact</h2>
          <p>
            Questions about this policy?{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-[var(--color-accent)]">
              {CONTACT_EMAIL}
            </a>
          </p>
        </section>
      </div>
    </main>
  );
}
