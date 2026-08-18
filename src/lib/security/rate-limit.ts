import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RateLimitOptions = {
  scope: string;
  identifier: string;
  limit: number;
  windowMs: number;
};

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function getRequestIp(request: Request) {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}

export async function checkRateLimit({
  scope,
  identifier,
  limit,
  windowMs,
}: RateLimitOptions) {
  const key = digest(`${scope}:${identifier}`);
  const now = new Date();
  const nextReset = new Date(now.getTime() + windowMs);

  const entry = await prisma.$transaction(async (tx) => {
    const current = await tx.rateLimitEntry.findUnique({ where: { key } });

    if (!current || current.resetAt <= now) {
      return tx.rateLimitEntry.upsert({
        where: { key },
        create: { key, count: 1, resetAt: nextReset },
        update: { count: 1, resetAt: nextReset },
      });
    }

    return tx.rateLimitEntry.update({
      where: { key },
      data: { count: { increment: 1 } },
    });
  });

  return {
    allowed: entry.count <= limit,
    remaining: Math.max(0, limit - entry.count),
    retryAfter: Math.max(1, Math.ceil((entry.resetAt.getTime() - now.getTime()) / 1000)),
  };
}

export function rateLimitResponse(retryAfter: number) {
  return NextResponse.json(
    { error: "Too many attempts. Please wait and try again." },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfter) },
    },
  );
}
