import { NextResponse } from "next/server";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import {
  MAX_PASSWORD_LENGTH,
  isValidEmail,
  normalizeEmail,
} from "@/lib/auth/validation";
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
    const password = typeof body.password === "string" ? body.password : "";

    if (!isValidEmail(email) || !password || password.length > MAX_PASSWORD_LENGTH) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 400 });
    }

    const normalizedEmail = normalizeEmail(email);
    const [ipLimit, accountLimit] = await Promise.all([
      checkRateLimit({
        scope: "auth:login:ip",
        identifier: getRequestIp(request),
        limit: 20,
        windowMs: 15 * 60 * 1000,
      }),
      checkRateLimit({
        scope: "auth:login:account",
        identifier: normalizedEmail,
        limit: 15,
        windowMs: 15 * 60 * 1000,
      }),
    ]);
    if (!ipLimit.allowed || !accountLimit.allowed) {
      return rateLimitResponse(Math.max(ipLimit.retryAfter, accountLimit.retryAfter));
    }

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || !user.passwordHash || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    if (!user.emailVerified) {
      return NextResponse.json(
        {
          error: "Please verify your email before signing in.",
          code: "EMAIL_NOT_VERIFIED",
        },
        { status: 403 },
      );
    }

    await createSession(user.id);

    return NextResponse.json({
      success: true,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error("[auth/login]", error);
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
    return NextResponse.json({ error: "Sign in failed. Please try again." }, { status: 500 });
  }
}
