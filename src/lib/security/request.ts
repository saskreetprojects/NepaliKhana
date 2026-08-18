import { NextResponse } from "next/server";
import { getSiteUrl } from "@/lib/site";

export function validateMutationRequest(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    return NextResponse.json(
      { error: "Unsupported request format." },
      { status: 415 },
    );
  }

  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
    return null;
  }

  const allowedOrigins = new Set([
    new URL(request.url).origin,
    new URL(getSiteUrl()).origin,
  ]);

  if (!allowedOrigins.has(origin)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  return null;
}

export function validateSameOrigin(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
    return null;
  }

  const allowedOrigins = new Set([
    new URL(request.url).origin,
    new URL(getSiteUrl()).origin,
  ]);
  return allowedOrigins.has(origin)
    ? null
    : NextResponse.json({ error: "Forbidden." }, { status: 403 });
}
