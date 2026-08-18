import type { Metadata } from "next";
import { PageShell } from "@/components/shared/PageShell";
import { CheckEmailContent } from "@/components/auth/CheckEmailContent";

export const metadata: Metadata = {
  title: "Check Your Email | Nepali Khana",
};

export default function CheckEmailPage({
  searchParams,
}: {
  searchParams: { email?: string };
}) {
  const email = searchParams.email ?? "";

  return (
    <PageShell showFooter={false}>
      <div className="np-page-auth">
        <div className="np-page-auth__card">
          <h1 className="np-page-auth__title">Check your email</h1>
          <CheckEmailContent email={email} />
        </div>
      </div>
    </PageShell>
  );
}
