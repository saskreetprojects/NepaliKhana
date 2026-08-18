import type { Metadata } from "next";
import { PageShell } from "@/components/shared/PageShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { deliveryAreas } from "@/lib/pages-data";

export const metadata: Metadata = {
  title: "Delivery Areas | Nepali Khana",
  description: "See where Nepali Khana delivers fresh Nepali food across Dubai.",
};

export default function DeliveryAreasPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Coverage"
        title="Delivery Areas"
        subtitle="We deliver across most of Dubai. Message us on WhatsApp to confirm your exact location."
      />
      <div className="np-page__body">
        <div className="np-page__container">
          <div className="np-page__grid-2">
            {deliveryAreas.map((area) => (
              <div key={area} className="np-page-delivery__area">
                <span className="np-page-delivery__dot" aria-hidden />
                {area}
              </div>
            ))}
          </div>
          <p className="np-page__prose" style={{ marginTop: "2rem", textAlign: "center" }}>
            Don&apos;t see your area?{" "}
            <a href="/contact" className="font-semibold text-nav-primary hover:underline">
              Contact us
            </a>{" "}
            — we are always expanding our delivery network.
          </p>
        </div>
      </div>
    </PageShell>
  );
}
