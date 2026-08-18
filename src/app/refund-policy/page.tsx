import type { Metadata } from "next";
import { PageShell } from "@/components/shared/PageShell";
import { PageHeader } from "@/components/shared/PageHeader";

export const metadata: Metadata = {
  title: "Refund Policy | Nepali Khana",
  description: "Nepali Khana refund and cancellation policy for orders and monthly meal packages.",
};

export default function RefundPolicyPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Legal"
        title="Refund Policy"
        subtitle="Last updated: June 2026"
      />
      <div className="np-page__body">
        <div className="np-page__container" style={{ maxWidth: "48rem" }}>
          <div className="np-page__card np-page__prose">
            <h2>One-Time Orders</h2>
            <p>
              If your order is incorrect, missing items, or below our quality standards, contact
              us within 2 hours of delivery. We will offer a replacement, credit, or full
              refund at our discretion.
            </p>
            <h2>Monthly Meal Packages</h2>
            <p>
              Subscriptions can be cancelled before the next billing cycle with at least 3 days
              written notice via WhatsApp or email. Partial refunds for unused days within a
              billing period are not guaranteed but may be considered on a case-by-case basis.
            </p>
            <h2>Non-Refundable Situations</h2>
            <ul>
              <li>Orders marked as delivered with correct items</li>
              <li>Failure to be available at the delivery address</li>
              <li>Change of mind after food has been prepared</li>
              <li>Incorrect address provided by the customer</li>
            </ul>
            <h2>How to Request a Refund</h2>
            <p>
              Contact us on WhatsApp or through our{" "}
              <a href="/contact" className="font-semibold text-nav-primary hover:underline">
                contact page
              </a>{" "}
              with your order number, a description of the issue, and photos if applicable.
              Refunds are processed within 5-7 business days.
            </p>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
