import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/shared/PageShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password | Nepali Khana",
};

export default function ResetPasswordPage() {
  return (
    <PageShell showFooter={false}>
      <div className="np-page-auth">
        <div className="np-page-auth__card">
          <h1 className="np-page-auth__title">Set a new password</h1>
          <p className="np-page-auth__subtitle">
            Choose a strong password for your Nepali Khana account.
          </p>
          <Suspense fallback={<p className="np-auth-hint">Loading...</p>}>
            <ResetPasswordForm />
          </Suspense>
        </div>
      </div>
    </PageShell>
  );
}
