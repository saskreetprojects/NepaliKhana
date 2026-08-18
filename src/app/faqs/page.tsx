import type { Metadata } from "next";
import { PageShell } from "@/components/shared/PageShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { FaqList } from "@/components/pages/FaqList";

export const metadata: Metadata = {
  title: "FAQs | Nepali Khana",
  description: "Frequently asked questions about Nepali Khana orders, delivery, and meal packages in Dubai.",
};

export default function FaqsPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Help Center"
        title="Frequently Asked Questions"
        subtitle="Quick answers about orders, delivery, packages, and more."
      />
      <FaqList />
    </PageShell>
  );
}
