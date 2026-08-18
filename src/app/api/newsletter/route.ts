import { NextResponse } from "next/server";
import { isMailConfigured, sendEmail } from "@/lib/mail";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json({ error: "Valid email required" }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (process.env.DATABASE_URL) {
      try {
        const { prisma } = await import("@/lib/prisma");
        const existing = await prisma.newsletterSubscriber.findUnique({
          where: { email: normalizedEmail },
        });
        await prisma.newsletterSubscriber.upsert({
          where: { email: normalizedEmail },
          update: {},
          create: { email: normalizedEmail },
        });
        if (!existing) {
          const { notifyAdmins } = await import("@/lib/notifications");
          await notifyAdmins(
            "New newsletter subscriber",
            `${normalizedEmail} joined the newsletter.`,
            "/admin/newsletter",
          );
        }
      } catch {
        // Continue even if DB write fails
      }
    }

    if (isMailConfigured()) {
      await sendEmail({
        to: normalizedEmail,
        subject: "Welcome to Nepali Khana!",
        html: `
          <h2>Thank you for subscribing!</h2>
          <p>You'll receive our latest offers, daily specials, and Nepali food updates.</p>
          <p>— Team Nepali Khana, Dubai</p>
        `,
        text: "Thank you for subscribing to Nepali Khana! You'll receive our latest offers and updates.",
      });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to subscribe" }, { status: 500 });
  }
}
