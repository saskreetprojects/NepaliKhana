import type { Metadata } from "next";
import { PageShell } from "@/components/shared/PageShell";
import { PageHeader } from "@/components/shared/PageHeader";

export const metadata: Metadata = {
  title: "Privacy Policy | Nepali Khana",
  description: "How Nepali Khana collects, uses, and protects your personal information.",
};

export default function PrivacyPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Legal"
        title="Privacy Policy"
        subtitle="Last updated: June 2026"
      />
      <div className="np-page__body">
        <div className="np-page__container" style={{ maxWidth: "48rem" }}>
          <div className="np-page__card np-page__prose">
            <h2>Information We Collect</h2>
            <p>
              When you place an order, subscribe to a meal plan, or contact us, we may collect
              your name, phone number, email address, delivery address, and order preferences.
            </p>
            <h2>How We Use Your Information</h2>
            <p>We use your information to:</p>
            <ul>
              <li>Process and deliver your orders</li>
              <li>Manage monthly meal subscriptions</li>
              <li>Send order updates and promotional offers (with your consent)</li>
              <li>Improve our menu and service quality</li>
            </ul>
            <h2>Data Sharing</h2>
            <p>
              We do not sell your personal data. We may share limited information with delivery
              partners solely to fulfil your orders.
            </p>
            <h2>Data Security</h2>
            <p>
              We take reasonable measures to protect your information. Payment details are
              processed through secure third-party providers and are not stored on our servers.
            </p>
            <h2>Your Rights</h2>
            <p>
              You may request access, correction, or deletion of your personal data by contacting
              us at info@nepalikhana.ae.
            </p>
            <h2>Contact</h2>
            <p>
              For privacy-related questions, email us at info@nepalikhana.ae or visit our{" "}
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
