import { timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth/session";
import {
  GOOGLE_STATE_COOKIE,
  GOOGLE_VERIFIER_COOKIE,
  getGoogleOAuthConfig,
  googleOAuthErrorUrl,
} from "@/lib/auth/google";
import { normalizeEmail } from "@/lib/auth/validation";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/site";
import { notifyAdmins } from "@/lib/notifications";

type GoogleTokenResponse = {
  access_token?: string;
  error?: string;
};

type GoogleUserInfo = {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
};

function statesMatch(returnedState: string, expectedState: string) {
  const returned = Buffer.from(returnedState);
  const expected = Buffer.from(expectedState);
  return returned.length === expected.length && timingSafeEqual(returned, expected);
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const returnedState = requestUrl.searchParams.get("state");
  const providerError = requestUrl.searchParams.get("error");
  const cookieStore = await cookies();
  const expectedState = cookieStore.get(GOOGLE_STATE_COOKIE)?.value;
  const verifier = cookieStore.get(GOOGLE_VERIFIER_COOKIE)?.value;

  cookieStore.delete(GOOGLE_STATE_COOKIE);
  cookieStore.delete(GOOGLE_VERIFIER_COOKIE);

  if (providerError) {
    return NextResponse.redirect(googleOAuthErrorUrl("cancelled"));
  }

  if (
    !code ||
    !returnedState ||
    !expectedState ||
    !statesMatch(returnedState, expectedState) ||
    !verifier
  ) {
    return NextResponse.redirect(googleOAuthErrorUrl("invalid_state"));
  }

  try {
    const { clientId, clientSecret, redirectUri } = getGoogleOAuthConfig();
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        code_verifier: verifier,
        grant_type: "authorization_code",
        redirect_uri: redirectUri,
      }),
      cache: "no-store",
    });
    const tokens = (await tokenResponse.json()) as GoogleTokenResponse;

    if (!tokenResponse.ok || !tokens.access_token) {
      throw new Error(`Google token exchange failed: ${tokens.error ?? tokenResponse.status}`);
    }

    const profileResponse = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
        cache: "no-store",
      },
    );
    const profile = (await profileResponse.json()) as GoogleUserInfo;

    if (
      !profileResponse.ok ||
      !profile.sub ||
      !profile.email ||
      profile.email_verified !== true
    ) {
      throw new Error("Google did not return a verified email address.");
    }

    const email = normalizeEmail(profile.email);
    const name = profile.name?.trim() || email.split("@")[0] || "Customer";

    const result = await prisma.$transaction(async (tx) => {
      const account = await tx.oAuthAccount.findUnique({
        where: {
          provider_providerAccountId: {
            provider: "google",
            providerAccountId: profile.sub!,
          },
        },
        include: { user: true },
      });
      if (account) return { user: account.user, isNew: false };

      const existingUser = await tx.user.findUnique({ where: { email } });
      if (existingUser) {
        const linkedUser = existingUser.emailVerified
          ? existingUser
          : await tx.user.update({
              where: { id: existingUser.id },
              data: { emailVerified: new Date() },
            });

        await tx.oAuthAccount.create({
          data: {
            userId: linkedUser.id,
            provider: "google",
            providerAccountId: profile.sub!,
          },
        });
        return { user: linkedUser, isNew: false };
      }

      const user = await tx.user.create({
        data: {
          email,
          name,
          passwordHash: null,
          emailVerified: new Date(),
          oauthAccounts: {
            create: {
              provider: "google",
              providerAccountId: profile.sub!,
            },
          },
        },
      });
      return { user, isNew: true };
    });
    const { user } = result;

    if (result.isNew) {
      await notifyAdmins(
        "New Google customer",
        `${user.name} joined with ${user.email}.`,
        "/admin/users",
      );
    }

    await createSession(user.id);
    return NextResponse.redirect(
      `${getSiteUrl()}${user.role === "ADMIN" ? "/admin" : "/dashboard"}`,
    );
  } catch (error) {
    console.error("[auth/google/callback]", error);
    return NextResponse.redirect(googleOAuthErrorUrl("failed"));
  }
}
