import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageShell } from "@/components/shared/PageShell";
import {
  SubscriptionManager,
  type ManagedSubscription,
} from "@/components/dashboard/SubscriptionManager";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "My Subscription | Nepali Khana",
};

export default async function SubscriptionPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role === "ADMIN") redirect("/admin/subscriptions");

  const subscription = await prisma.subscription.findUnique({
    where: { userId: user.id },
  });

  const managed: ManagedSubscription | null = subscription
    ? {
        id: subscription.id,
        packageId: subscription.packageId,
        packageName: subscription.packageName,
        packagePrice: Number(subscription.packagePrice),
        status: subscription.status,
        requestedAt: subscription.requestedAt.toISOString(),
        approvedAt: subscription.approvedAt?.toISOString() ?? null,
      }
    : null;

  return (
    <PageShell showFooter={false}>
      <div className="np-page__body">
        <div className="np-page__container">
          <SubscriptionManager subscription={managed} />
        </div>
      </div>
    </PageShell>
  );
}
