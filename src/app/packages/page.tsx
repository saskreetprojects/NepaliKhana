import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarCheck,
  ChefHat,
  Leaf,
  MessageCircle,
  Repeat,
  Truck,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { PageShell } from "@/components/shared/PageShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { PackageCard } from "@/components/shared/PackageCard";
import {
  SubscriptionManager,
  type ManagedSubscription,
} from "@/components/dashboard/SubscriptionManager";
import { packages, siteConfig } from "@/lib/landing-data";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Monthly Packages | Nepali Khana",
  description:
    "Subscribe to affordable monthly meal plans — breakfast, lunch, and dinner delivered fresh across Dubai.",
};

const steps = [
  {
    title: "Pick your plan",
    description:
      "Choose the meals and schedule that match your routine. Switch plans at the start of any month.",
  },
  {
    title: "Confirm on WhatsApp",
    description:
      "We message you to set your delivery window, address, and any spice or dietary preferences.",
  },
  {
    title: "Eat fresh daily",
    description:
      "Cooked the same morning and delivered hot. Pause or cancel anytime with a day's notice.",
  },
];

const included = [
  {
    icon: ChefHat,
    title: "Nepali chefs",
    description: "Every dish is cooked by Nepali cooks using home-style recipes.",
  },
  {
    icon: UtensilsCrossed,
    title: "Rotating menu",
    description: "A different curry and side each day so meals never get repetitive.",
  },
  {
    icon: Truck,
    title: "Free delivery",
    description: "Delivered across Dubai at no extra charge, every day of the week.",
  },
  {
    icon: Leaf,
    title: "Fresh ingredients",
    description: "Cooked the same day it is delivered — nothing frozen, nothing reheated.",
  },
  {
    icon: Repeat,
    title: "Pause anytime",
    description: "Travelling or eating out? Skip days and we extend your plan instead.",
  },
  {
    icon: Wallet,
    title: "No hidden fees",
    description: "One monthly price covers food, packaging, and delivery.",
  },
];

const faqs = [
  {
    question: "When do deliveries arrive?",
    answer: `Lunch arrives between 12:00 and 2:00 PM and dinner between 7:00 and 9:00 PM. Our kitchen runs ${siteConfig.deliveryHours.toLowerCase()}.`,
  },
  {
    question: "Can I change my plan mid-month?",
    answer:
      "Yes. Upgrade at any time and we adjust the balance. Downgrades take effect from the next billing cycle.",
  },
  {
    question: "Do you cater to vegetarians?",
    answer:
      "Every plan has a full vegetarian version, and you can tell us your spice level when you set up delivery.",
  },
  {
    question: "Which areas do you deliver to?",
    answer:
      "We deliver across Dubai including Deira, Bur Dubai, Al Barsha, Marina, JLT, Silicon Oasis, and International City.",
  },
];

export default async function PackagesPage() {
  const user = await getSessionUser();
  let managed: ManagedSubscription | null = null;

  if (user && user.role !== "ADMIN") {
    const subscription = await prisma.subscription.findUnique({
      where: { userId: user.id },
    });
    if (
      subscription &&
      (subscription.status === "ACTIVE" || subscription.status === "PENDING")
    ) {
      managed = {
        id: subscription.id,
        packageId: subscription.packageId,
        packageName: subscription.packageName,
        packagePrice: Number(subscription.packagePrice),
        status: subscription.status,
        requestedAt: subscription.requestedAt.toISOString(),
        approvedAt: subscription.approvedAt?.toISOString() ?? null,
      };
    }
  }

  return (
    <PageShell showFooter={false}>
      <PageHeader
        eyebrow="Meal Plans"
        title="Monthly Packages"
        subtitle="Choose a plan that fits your routine with fresh Nepali meals delivered on schedule across Dubai."
      />
      <div className="np-page__body">
        <div className="np-page__container">
          <div className="np-pkg-grid">
            {packages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} headingLevel="h2" />
            ))}
          </div>

          {managed ? (
            <section className="np-plans__section">
              <SubscriptionManager subscription={managed} embedded />
            </section>
          ) : (
            <>
          <section className="np-plans__section">
            <div className="np-plans__section-head">
              <h2 className="np-plans__section-title">How subscribing works</h2>
              <p className="np-plans__section-text">
                Three steps from picking a plan to your first hot meal.
              </p>
            </div>
            <ol className="np-plans__steps">
              {steps.map((step, index) => (
                <li key={step.title} className="np-plans__step">
                  <span className="np-plans__step-num">{index + 1}</span>
                  <h3 className="np-plans__step-title">{step.title}</h3>
                  <p className="np-plans__step-text">{step.description}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="np-plans__section">
            <div className="np-plans__section-head">
              <h2 className="np-plans__section-title">Included in every plan</h2>
              <p className="np-plans__section-text">
                The same standard whether you order one meal a day or three.
              </p>
            </div>
            <div className="np-plans__features">
              {included.map(({ icon: Icon, title, description }) => (
                <div key={title} className="np-plans__feature">
                  <span className="np-plans__feature-icon">
                    <Icon aria-hidden />
                  </span>
                  <div>
                    <h3 className="np-plans__feature-title">{title}</h3>
                    <p className="np-plans__feature-text">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="np-plans__section">
            <div className="np-plans__section-head">
              <h2 className="np-plans__section-title">Common questions</h2>
              <p className="np-plans__section-text">
                Anything else, message us on WhatsApp and we will answer the same day.
              </p>
            </div>
            <div className="np-plans__faqs">
              {faqs.map((faq) => (
                <details key={faq.question} className="np-plans__faq">
                  <summary className="np-plans__faq-q">
                    {faq.question}
                    <span className="np-plans__faq-mark" aria-hidden />
                  </summary>
                  <p className="np-plans__faq-a">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="np-plans__cta">
            <div className="np-plans__cta-text">
              <span className="np-plans__cta-eyebrow">
                <CalendarCheck aria-hidden />
                Start this week
              </span>
              <h2 className="np-plans__cta-title">Not sure which plan suits you?</h2>
              <p className="np-plans__cta-sub">
                Tell us your schedule and appetite — we will recommend the right plan and set up
                your first delivery.
              </p>
            </div>
            <div className="np-plans__cta-actions">
              <a
                className="np-plans__cta-btn np-plans__cta-btn--primary"
                href={`https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(
                  "Hi Nepali Khana! I want help choosing a monthly meal plan.",
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle aria-hidden />
                Chat on WhatsApp
              </a>
              <Link className="np-plans__cta-btn" href="/menu">
                Browse the menu
              </Link>
            </div>
          </section>
            </>
          )}
        </div>
      </div>
    </PageShell>
  );
}
