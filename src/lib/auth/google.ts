import { getSiteUrl } from "@/lib/site";

export const GOOGLE_STATE_COOKIE = "np_google_oauth_state";
export const GOOGLE_VERIFIER_COOKIE = "np_google_oauth_verifier";
export const GOOGLE_OAUTH_COOKIE_MAX_AGE = 60 * 10;

export function getGoogleOAuthConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Google OAuth is not configured.");
  }

  return {
    clientId,
    clientSecret,
    redirectUri: `${getSiteUrl()}/api/auth/google/callback`,
  };
}

export function googleOAuthErrorUrl(code: string) {
  return `${getSiteUrl()}/login?oauth_error=${encodeURIComponent(code)}`;
}
