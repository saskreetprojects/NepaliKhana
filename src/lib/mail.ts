import nodemailer from "nodemailer";
import type SMTPTransport from "nodemailer/lib/smtp-transport";

let transporter: nodemailer.Transporter<SMTPTransport.SentMessageInfo> | null =
  null;

export function isMailConfigured() {
  return Boolean(
    process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.SMTP_HOST,
  );
}

export function getMailTransporter() {
  if (!isMailConfigured()) return null;

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST ?? "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  return transporter;
}

export function getMailFromAddress() {
  return (
    process.env.SMTP_FROM ??
    `Nepali Khana <${process.env.SMTP_USER ?? "noreply@nepalikhana.ae"}>`
  );
}

type SendEmailOptions = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

export async function sendEmail({ to, subject, html, text }: SendEmailOptions) {
  const transport = getMailTransporter();
  if (!transport) {
    throw new Error("SMTP is not configured");
  }

  return transport.sendMail({
    from: getMailFromAddress(),
    to,
    subject,
    html,
    text,
  });
}
