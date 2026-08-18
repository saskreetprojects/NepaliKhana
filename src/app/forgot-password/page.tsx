import type { Metadata } from "next";
import { PageShell } from "@/components/shared/PageShell";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password | Nepali Khana",
};

export default function ForgotPasswordPage() {
  return (
    <PageShell showFooter={false}>
      <div className="np-page-auth">
        <div className="np-page-auth__card">
          <h1 className="np-page-auth__title">Forgot password?</h1>
          <p className="np-page-auth__subtitle">
            Enter your email and we&apos;ll send you a link to reset your password.
          </p>
          <ForgotPasswordForm />
        </div>
      </div>
    </PageShell>
  );
}
