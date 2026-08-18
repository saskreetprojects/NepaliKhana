import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageShell } from "@/components/shared/PageShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Login | Nepali Khana",
};

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) {
    redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");
  }

  return (
    <PageShell showFooter={false}>
      <div className="np-page-auth">
        <div className="np-page-auth__card">
          <h1 className="np-page-auth__title">Welcome back</h1>
          <p className="np-page-auth__subtitle">
            Sign in to manage your meal subscriptions and orders.
          </p>
          <Suspense fallback={<p className="np-auth-hint">Loading...</p>}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </PageShell>
  );
}
