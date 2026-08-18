import type { Metadata } from "next";
import { PageShell } from "@/components/shared/PageShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { aboutStats, aboutValues } from "@/lib/pages-data";

export const metadata: Metadata = {
  title: "About Us | Nepali Khana",
  description:
    "Learn about Nepali Khana — authentic home-style Nepali food, cooked fresh daily and delivered across Dubai.",
};

export default function AboutPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Our Story"
        title="About Nepali Khana"
        subtitle="Bringing the warmth of a Nepali kitchen to Dubai — one fresh meal at a time."
      />
      <div className="np-page__body">
        <div className="np-page__container">
          <div className="np-page__grid-4" style={{ marginBottom: "2.5rem" }}>
            {aboutStats.map((stat) => (
              <div key={stat.label} className="np-page-about__stat">
                <p className="np-page-about__stat-value">{stat.value}</p>
                <p className="np-page-about__stat-label">{stat.label}</p>
              </div>
            ))}
          </div>

          <section className="np-page__section">
            <div className="np-page__card np-page__prose">
              <h2>Who We Are</h2>
              <p>
                Nepali Khana was founded with a simple mission: serve authentic, home-style Nepali
                food to the Nepali community and food lovers across Dubai. Our chefs cook
                traditional recipes passed down through generations — dal bhat, momo, thakali
                sets, and curries made with the same care as a family kitchen.
              </p>
              <p>
                Whether you need a daily meal plan or a one-time order, we deliver fresh,
                affordable Nepali cuisine straight to your door.
              </p>
            </div>
          </section>

          <section className="np-page__section">
            <h2 className="np-page__section-title">What We Stand For</h2>
            <div className="np-page__grid-2">
              {aboutValues.map((value) => (
                <div key={value.title} className="np-page-about__value-card">
                  <h3 className="np-page-about__value-title">{value.title}</h3>
                  <p className="np-page-about__value-text">{value.text}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
