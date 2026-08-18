import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";

export default async function SubscriptionPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role === "ADMIN") redirect("/admin/subscriptions");
  redirect("/packages#my-subscription");
}
