import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/shared/PageShell";
import { AuthAlert } from "@/components/auth/AuthAlert";
import { AuthSpamHint } from "@/components/auth/AuthSpamHint";

export const metadata: Metadata = {
  title: "Email Verification | Nepali Khana",
};

const MESSAGES: Record<string, { type: "error" | "info"; text: string }> = {
  invalid: {
    type: "error",
    text: "This verification link is invalid or has expired.",
  },
  error: {
    type: "error",
    text: "We could not verify your email. Please try again or request a new link.",
  },
};

export default function VerifyEmailPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const status = searchParams.status;
  const message = status ? MESSAGES[status] : null;

  return (
    <PageShell showFooter={false}>
      <div className="np-page-auth">
        <div className="np-page-auth__card">
          <h1 className="np-page-auth__title">Email verification</h1>
          {message ? (
            <>
              <AuthAlert type={message.type} message={message.text} />
              <p className="np-page-auth__footer">
                <Link href="/login">Back to sign in</Link>
                {" · "}
                <Link href="/check-email">Resend email</Link>
              </p>
            </>
          ) : (
            <>
              <p className="np-page-auth__subtitle">
                Verifying your email… If you are not redirected, use the link from your
                inbox or sign in after verifying.
              </p>
              <AuthSpamHint />
            </>
          )}
        </div>
      </div>
    </PageShell>
  );
}
