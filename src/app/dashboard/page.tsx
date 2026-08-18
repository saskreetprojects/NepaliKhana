import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Mail,
  Package,
  ShoppingBag,
  UserRound,
  XCircle,
} from "lucide-react";
import { PageShell } from "@/components/shared/PageShell";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { siteConfig } from "@/lib/landing-data";
import "@/styles/np-dashboard.css";

export const metadata: Metadata = {
  title: "Dashboard | Nepali Khana",
};

const quickLinks = [
  {
    href: "/menu",
    label: "Order Food",
    description: "Browse the full menu and add items to your cart.",
    icon: ShoppingBag,
  },
  {
    href: "/packages#my-subscription",
    label: "Manage subscription",
    description: "Change, cancel, or follow up on your monthly meal plan.",
    icon: Package,
  },
];

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role === "ADMIN") {
    redirect("/admin");
  }

  const subscription = await prisma.subscription.findUnique({
    where: { userId: user.id },
  });
  const firstName = user.name.split(" ")[0];
  const status =
    subscription?.status === "ACTIVE"
      ? {
          label: "Subscribed",
          copy: "Your monthly meal plan is active.",
          className: "np-dashboard__status--active",
          icon: CheckCircle2,
        }
      : subscription?.status === "PENDING"
        ? {
            label: "Pending approval",
            copy: "We received your request and the team will confirm it shortly.",
            className: "np-dashboard__status--pending",
            icon: Clock3,
          }
        : subscription?.status === "REJECTED"
          ? {
              label: "Needs attention",
              copy: "This request was not approved. Choose a package or contact us for help.",
              className: "np-dashboard__status--rejected",
              icon: XCircle,
            }
          : subscription?.status === "CANCELLED"
            ? {
                label: "Cancelled",
                copy: "Your plan is cancelled. You can request a new package anytime.",
                className: "np-dashboard__status--rejected",
                icon: XCircle,
              }
            : null;
  const StatusIcon = status?.icon;

  return (
    <PageShell showFooter={false}>
      <div className="np-dashboard">
        <div className="np-page__container">
          <header className="np-dashboard__hero">
            <div>
              <span className="np-dashboard__eyebrow">Customer dashboard</span>
              <h1 className="np-dashboard__title">Namaste, {firstName}</h1>
              <p className="np-dashboard__subtitle">
                Your meals, monthly plan, and account details in one place.
              </p>
            </div>
            <Link href="/menu" className="np-dashboard__hero-action">
              Explore today&apos;s menu
              <ArrowRight aria-hidden />
            </Link>
          </header>

          <div className="np-dashboard__layout">
            <main className="np-dashboard__main">
              <section className="np-dashboard__plan" aria-labelledby="current-plan-title">
                <div className="np-dashboard__section-head">
                  <div>
                    <span className="np-dashboard__section-kicker">Monthly plan</span>
                    <h2 id="current-plan-title" className="np-dashboard__section-title">
                      {subscription ? subscription.packageName : "No package selected"}
                    </h2>
                  </div>
                  {status && StatusIcon && (
                    <span className={`np-dashboard__status ${status.className}`}>
                      <StatusIcon aria-hidden />
                      {status.label}
                    </span>
                  )}
                </div>

                {subscription && status ? (
                  <>
                    <p className="np-dashboard__plan-copy">{status.copy}</p>
                    <div className="np-dashboard__plan-meta">
                      <div>
                        <span>Monthly price</span>
                        <strong>AED {Number(subscription.packagePrice)}</strong>
                      </div>
                      <div>
                        <span>Requested on</span>
                        <strong>{subscription.requestedAt.toLocaleDateString()}</strong>
                      </div>
                      <div>
                        <span>Plan status</span>
                        <strong>{status.label}</strong>
                      </div>
                    </div>
                    <Link href="/packages#my-subscription" className="np-dashboard__plan-manage">
                      Manage subscription
                      <ArrowRight aria-hidden />
                    </Link>
                  </>
                ) : (
                  <div className="np-dashboard__empty-plan">
                    <span className="np-dashboard__empty-icon">
                      <CalendarDays aria-hidden />
                    </span>
                    <div>
                      <p>Choose a monthly package and send your request in a few clicks.</p>
                      <Link href="/packages#my-subscription">
                        Manage subscription <ArrowRight aria-hidden />
                      </Link>
                    </div>
                  </div>
                )}
              </section>

              <section className="np-dashboard__quick" aria-labelledby="quick-actions-title">
                <div className="np-dashboard__section-head">
                  <h2 id="quick-actions-title" className="np-dashboard__section-title">
                    Quick actions
                  </h2>
                </div>
                <div className="np-dashboard__grid">
                  {quickLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link key={item.href} href={item.href} className="np-dashboard__card">
                        <span className="np-dashboard__card-icon">
                          <Icon aria-hidden />
                        </span>
                        <span>
                          <h3 className="np-dashboard__card-title">{item.label}</h3>
                          <p className="np-dashboard__card-text">{item.description}</p>
                        </span>
                        <ArrowRight className="np-dashboard__card-arrow" aria-hidden />
                      </Link>
                    );
                  })}
                </div>
              </section>
            </main>

            <aside className="np-dashboard__account">
              <div className="np-dashboard__account-head">
                <span className="np-dashboard__account-avatar" aria-hidden>
                  {firstName.charAt(0).toUpperCase()}
                </span>
                <div>
                  <h2>{user.name}</h2>
                  <p>Customer account</p>
                </div>
              </div>
              <dl className="np-dashboard__details">
                <div>
                  <dt>
                    <UserRound aria-hidden />
                    Full name
                  </dt>
                  <dd>{user.name}</dd>
                </div>
                <div>
                  <dt>
                    <Mail aria-hidden />
                    Email address
                  </dt>
                  <dd>{user.email}</dd>
                </div>
                <div>
                  <dt>
                    <CheckCircle2 aria-hidden />
                    Email status
                  </dt>
                  <dd>{user.emailVerified ? "Verified" : "Not verified"}</dd>
                </div>
              </dl>
              <a
                className="np-dashboard__support"
                href={`https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(
                  `Hi ${siteConfig.name}! I need help with my account (${user.email}).`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Need help? Chat with us
                <ArrowRight aria-hidden />
              </a>
            </aside>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
