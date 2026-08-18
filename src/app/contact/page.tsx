import type { Metadata } from "next";
import { PageShell } from "@/components/shared/PageShell";
import { ContactForm } from "@/components/pages/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us | Nepali Khana",
  description: "Get in touch with Nepali Khana for orders, meal plans, and delivery across Dubai.",
};

export default function ContactPage() {
  return (
    <PageShell showFooter={false}>
      <header className="np-page-contact__page-header">
        <div className="np-page__container">
          <span className="np-page__eyebrow">Get in Touch</span>
          <h1 className="np-page-contact__page-title">Contact Us</h1>
          <p className="np-page-contact__page-subtitle">
            Questions about orders, packages, or delivery? We are here to help.
          </p>
        </div>
      </header>
      <ContactForm />
    </PageShell>
  );
}
