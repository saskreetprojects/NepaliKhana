import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageShell } from "@/components/shared/PageShell";
import { SignupForm } from "@/components/auth/SignupForm";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Sign Up | Nepali Khana",
};

export default async function SignupPage() {
  const user = await getSessionUser();
  if (user) {
    redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");
  }

  return (
    <PageShell showFooter={false}>
      <div className="np-page-auth">
        <div className="np-page-auth__card">
          <h1 className="np-page-auth__title">Create your account</h1>
          <p className="np-page-auth__subtitle">
            Join Nepali Khana to subscribe to meal plans and order fresh Nepali food.
          </p>
          <SignupForm />
        </div>
      </div>
    </PageShell>
  );
}
