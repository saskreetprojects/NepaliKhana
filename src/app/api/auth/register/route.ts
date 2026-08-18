import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";
import { createAuthToken } from "@/lib/auth/tokens";
import { sendVerificationEmail } from "@/lib/auth/emails";
import {
  isValidEmail,
  normalizeEmail,
  validateName,
  validatePassword,
} from "@/lib/auth/validation";
import {
  checkRateLimit,
  getRequestIp,
  rateLimitResponse,
} from "@/lib/security/rate-limit";
import { validateMutationRequest } from "@/lib/security/request";
import { notifyAdmins } from "@/lib/notifications";

export async function POST(request: Request) {
  const requestError = validateMutationRequest(request);
  if (requestError) return requestError;

  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name : "";
    const email = typeof body.email === "string" ? body.email : "";
    const password = typeof body.password === "string" ? body.password : "";

    const nameError = validateName(name);
    if (nameError) {
      return NextResponse.json({ error: nameError }, { status: 400 });
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      return NextResponse.json({ error: passwordError }, { status: 400 });
    }

    const normalizedEmail = normalizeEmail(email);
    const [ipLimit, accountLimit] = await Promise.all([
      checkRateLimit({
        scope: "auth:register:ip",
        identifier: getRequestIp(request),
        limit: 20,
        windowMs: 60 * 60 * 1000,
      }),
      checkRateLimit({
        scope: "auth:register:account",
        identifier: normalizedEmail,
        limit: 8,
        windowMs: 60 * 60 * 1000,
      }),
    ]);
    if (!ipLimit.allowed || !accountLimit.allowed) {
      return rateLimitResponse(Math.max(ipLimit.retryAfter, accountLimit.retryAfter));
    }

    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      if (!existing.emailVerified) {
        const token = await createAuthToken(existing.id, "EMAIL_VERIFICATION");
        await sendVerificationEmail(existing.email, token);
      }
      return NextResponse.json({
        success: true,
        message:
          "If this email can be registered, verification instructions have been sent.",
      });
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
      },
    });

    await notifyAdmins(
      "New customer account",
      `${user.name} registered with ${user.email}.`,
      "/admin/users",
    );

    const token = await createAuthToken(user.id, "EMAIL_VERIFICATION");
    await sendVerificationEmail(user.email, token);

    return NextResponse.json({
      success: true,
      message: "Account created. Please check your email to verify your account.",
    });
  } catch (error) {
    console.error("[auth/register]", error);
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
    return NextResponse.json({ error: "Registration failed. Please try again." }, { status: 500 });
  }
}
