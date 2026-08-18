import { NextResponse } from "next/server";
import { verifyEmailWithToken } from "@/lib/auth/tokens";
import { sendWelcomeEmail } from "@/lib/auth/emails";
import { getSiteUrl } from "@/lib/site";

export async function GET(request: Request) {
  try {
    const token = new URL(request.url).searchParams.get("token");
    const siteUrl = getSiteUrl();

    if (!token) {
      return NextResponse.redirect(`${siteUrl}/verify-email?status=invalid`);
    }

    const user = await verifyEmailWithToken(token);
    if (!user) {
      return NextResponse.redirect(`${siteUrl}/verify-email?status=invalid`);
    }

    await sendWelcomeEmail(user.email, user.name);

    return NextResponse.redirect(`${siteUrl}/login?verified=1`);
  } catch (error) {
    console.error("[auth/verify-email]", error);
    return NextResponse.redirect(`${getSiteUrl()}/verify-email?status=error`);
  }
}
