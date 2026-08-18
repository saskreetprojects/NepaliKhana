import type { Metadata } from "next";
import { PageShell } from "@/components/shared/PageShell";
import { ContactForm } from "@/components/pages/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us | Nepali Khana",
  description: "Get in touch with Nepali Khana for orders, meal plans, and delivery across Dubai.",
};

export default function ContactPage() {
  return (
    <PageShell showFooter={false} lockViewport>
      <div className="np-page-contact-screen">
        <header className="np-page-contact__page-header">
          <div className="np-page__container">
            <h1 className="np-page-contact__page-title">Contact Us</h1>
          </div>
        </header>
        <ContactForm />
      </div>
    </PageShell>
  );
}
