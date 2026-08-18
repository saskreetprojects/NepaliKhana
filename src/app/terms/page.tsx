import type { Metadata } from "next";
import { PageShell } from "@/components/shared/PageShell";
import { PageHeader } from "@/components/shared/PageHeader";

export const metadata: Metadata = {
  title: "Terms of Service | Nepali Khana",
  description: "Terms and conditions for using Nepali Khana food delivery and subscription services in Dubai.",
};

export default function TermsPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Legal"
        title="Terms of Service"
        subtitle="Last updated: June 2026"
      />
      <div className="np-page__body">
        <div className="np-page__container" style={{ maxWidth: "48rem" }}>
          <div className="np-page__card np-page__prose">
            <h2>Acceptance of Terms</h2>
            <p>
              By using Nepali Khana&apos;s website, placing orders, or subscribing to meal plans,
              you agree to these Terms of Service.
            </p>
            <h2>Orders and Delivery</h2>
            <p>
              All orders are subject to availability. Delivery times are estimates and may vary
              due to traffic or high demand. You must provide an accurate delivery address and
              contact number.
            </p>
            <h2>Monthly Packages</h2>
            <p>
              Subscriptions renew monthly unless cancelled with at least 3 days notice before
              the next billing date. Menu items may vary based on seasonal availability.
            </p>
            <h2>Pricing and Payment</h2>
            <p>
              Prices are listed in AED and include applicable charges unless stated otherwise.
              We reserve the right to update prices with reasonable notice to subscribers.
            </p>
            <h2>Food Quality</h2>
            <p>
              We prepare food fresh daily. If you receive an incorrect or unsatisfactory order,
              contact us within 2 hours of delivery for resolution.
            </p>
            <h2>Limitation of Liability</h2>
            <p>
              Nepali Khana is not liable for delays caused by factors outside our control. Our
              liability is limited to the value of the affected order.
            </p>
            <h2>Contact</h2>
            <p>
              Questions about these terms? Reach us via our{" "}
              <a href="/contact" className="font-semibold text-nav-primary hover:underline">
                contact page
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
