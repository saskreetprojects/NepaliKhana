import { isMailConfigured, sendEmail } from "@/lib/mail";
import { getSiteUrl } from "@/lib/site";

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[character]!,
  );
}

function layout(title: string, body: string) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#2c1810">
      <h2 style="color:#e48a08;margin-bottom:8px">${title}</h2>
      ${body}
      <p style="margin-top:24px;font-size:13px;color:#666">— Team Nepali Khana, Dubai</p>
    </div>
  `;
}

export async function sendVerificationEmail(email: string, token: string) {
  if (!isMailConfigured()) {
    console.warn("[auth] SMTP not configured; verification email was not sent.");
    return;
  }

  const link = `${getSiteUrl()}/api/auth/verify-email?token=${encodeURIComponent(token)}`;

  await sendEmail({
    to: email,
    subject: "Verify your Nepali Khana account",
    html: layout(
      "Verify your email",
      `
        <p>Thanks for signing up with Nepali Khana. Please confirm your email address to activate your account.</p>
        <p><a href="${link}" style="display:inline-block;padding:12px 20px;background:#e48a08;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold">Verify Email</a></p>
        <p style="font-size:13px;color:#666">This link expires in 24 hours. If you did not create an account, you can ignore this email.</p>
        <p style="font-size:13px;color:#666"><strong>Can't find this email?</strong> Check your spam or junk folder — our messages sometimes land there.</p>
        <p style="font-size:12px;color:#999;word-break:break-all">${link}</p>
      `,
    ),
    text: `Verify your Nepali Khana account: ${link}\n\nIf you don't see the email, check your spam or junk folder.`,
  });
}

export async function sendPasswordResetEmail(email: string, token: string) {
  if (!isMailConfigured()) {
    console.warn("[auth] SMTP not configured; password reset email was not sent.");
    return;
  }

  const link = `${getSiteUrl()}/reset-password?token=${encodeURIComponent(token)}`;

  await sendEmail({
    to: email,
    subject: "Reset your Nepali Khana password",
    html: layout(
      "Reset your password",
      `
        <p>We received a request to reset your password. Click the button below to choose a new one.</p>
        <p><a href="${link}" style="display:inline-block;padding:12px 20px;background:#e48a08;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold">Reset Password</a></p>
        <p style="font-size:13px;color:#666">This link expires in 1 hour. If you did not request a reset, you can safely ignore this email.</p>
        <p style="font-size:12px;color:#999;word-break:break-all">${link}</p>
      `,
    ),
    text: `Reset your Nepali Khana password: ${link}`,
  });
}

export async function sendWelcomeEmail(email: string, name: string) {
  if (!isMailConfigured()) return;
  const safeName = escapeHtml(name);

  await sendEmail({
    to: email,
    subject: "Welcome to Nepali Khana!",
    html: layout(
      `Welcome, ${safeName}!`,
      `<p>Your email is verified. You can now sign in to manage meal subscriptions and orders.</p>`,
    ),
    text: `Welcome to Nepali Khana, ${name}! Your email is verified.`,
  });
}
