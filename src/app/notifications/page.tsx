import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageShell } from "@/components/shared/PageShell";
import { NotificationsList } from "@/components/shared/NotificationsList";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Notifications | Nepali Khana",
};

export default async function NotificationsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role === "ADMIN") redirect("/admin/notifications");

  return (
    <PageShell showFooter={false}>
      <div className="np-page__body">
        <div className="np-page__container">
          <NotificationsList />
        </div>
      </div>
    </PageShell>
  );
}
