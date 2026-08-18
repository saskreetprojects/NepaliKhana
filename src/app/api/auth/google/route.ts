import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  GOOGLE_OAUTH_COOKIE_MAX_AGE,
  GOOGLE_STATE_COOKIE,
  GOOGLE_VERIFIER_COOKIE,
  getGoogleOAuthConfig,
  googleOAuthErrorUrl,
} from "@/lib/auth/google";
import { checkRateLimit, getRequestIp } from "@/lib/security/rate-limit";

export async function GET(request: Request) {
  try {
    const limit = await checkRateLimit({
      scope: "auth:google",
      identifier: getRequestIp(request),
      limit: 20,
      windowMs: 15 * 60 * 1000,
    });
    if (!limit.allowed) {
      return NextResponse.redirect(googleOAuthErrorUrl("rate_limited"));
    }

    const { clientId, redirectUri } = getGoogleOAuthConfig();
    const state = randomBytes(32).toString("base64url");
    const verifier = randomBytes(64).toString("base64url");
    const challenge = createHash("sha256").update(verifier).digest("base64url");
    const cookieStore = await cookies();
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      path: "/api/auth/google",
      maxAge: GOOGLE_OAUTH_COOKIE_MAX_AGE,
    };

    cookieStore.set(GOOGLE_STATE_COOKIE, state, cookieOptions);
    cookieStore.set(GOOGLE_VERIFIER_COOKIE, verifier, cookieOptions);

    const authorizationUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authorizationUrl.searchParams.set("client_id", clientId);
    authorizationUrl.searchParams.set("redirect_uri", redirectUri);
    authorizationUrl.searchParams.set("response_type", "code");
    authorizationUrl.searchParams.set("scope", "openid email profile");
    authorizationUrl.searchParams.set("state", state);
    authorizationUrl.searchParams.set("code_challenge", challenge);
    authorizationUrl.searchParams.set("code_challenge_method", "S256");
    authorizationUrl.searchParams.set("prompt", "select_account");

    return NextResponse.redirect(authorizationUrl);
  } catch (error) {
    console.error("[auth/google]", error);
    return NextResponse.redirect(googleOAuthErrorUrl("not_configured"));
  }
}
