import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth/password";
import { resetPasswordWithToken } from "@/lib/auth/tokens";
import { validatePassword } from "@/lib/auth/validation";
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
    const token = typeof body.token === "string" ? body.token : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!token) {
      return NextResponse.json({ error: "Invalid or expired reset link." }, { status: 400 });
    }

    const limit = await checkRateLimit({
      scope: "auth:reset-password",
      identifier: getRequestIp(request),
      limit: 8,
      windowMs: 60 * 60 * 1000,
    });
    if (!limit.allowed) return rateLimitResponse(limit.retryAfter);

    const passwordError = validatePassword(password);
    if (passwordError) {
      return NextResponse.json({ error: passwordError }, { status: 400 });
    }

    const passwordHash = await hashPassword(password);
    const user = await resetPasswordWithToken(token, passwordHash);
    if (!user) {
      return NextResponse.json({ error: "Invalid or expired reset link." }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: "Password updated. You can now sign in with your new password.",
    });
  } catch (error) {
    console.error("[auth/reset-password]", error);
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
    return NextResponse.json({ error: "Reset failed. Please try again." }, { status: 500 });
  }
}
