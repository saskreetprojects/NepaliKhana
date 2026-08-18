import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createAuthToken } from "@/lib/auth/tokens";
import { sendVerificationEmail } from "@/lib/auth/emails";
import { isValidEmail, normalizeEmail } from "@/lib/auth/validation";
import {
  checkRateLimit,
  getRequestIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { validateMutationRequest } from "@/lib/security/request";

export async function POST(request: Request) {
  const requestError = validateMutationRequest(request);
  if (requestError) return requestError;

  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email : "";

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
    }

    const normalizedEmail = normalizeEmail(email);
    const limit = await checkRateLimit({
      scope: "auth:resend-verification",
      identifier: `${getRequestIp(request)}:${normalizedEmail}`,
      limit: 8,
      windowMs: 60 * 60 * 1000,
    });
    if (!limit.allowed) return rateLimitResponse(limit.retryAfter);

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (user && !user.emailVerified) {
      const token = await createAuthToken(user.id, "EMAIL_VERIFICATION");
      await sendVerificationEmail(user.email, token);
    }

    return NextResponse.json({
      success: true,
      message: "If an unverified account exists, a verification email has been sent.",
    });
  } catch (error) {
    console.error("[auth/resend-verification]", error);
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to send email. Please try again." }, { status: 500 });
  }
}
