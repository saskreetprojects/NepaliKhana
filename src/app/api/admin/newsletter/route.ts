import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/require-admin";
import { buildPaginationMeta, parsePagination } from "@/lib/admin/pagination";

export async function GET(request: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams, 10);
    const search = searchParams.get("search")?.trim() ?? "";

    const where = search
      ? { email: { contains: search, mode: "insensitive" as const } }
      : {};

    const [items, total] = await Promise.all([
      prisma.newsletterSubscriber.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.newsletterSubscriber.count({ where }),
    ]);

    return NextResponse.json({
      items: items.map((sub) => ({
        id: sub.id,
        email: sub.email,
        createdAt: sub.createdAt.toISOString(),
      })),
      pagination: buildPaginationMeta(page, limit, total),
    });
  } catch (err) {
    console.error("[admin/newsletter GET]", err);
    return NextResponse.json({ error: "Failed to load subscribers." }, { status: 500 });
  }
}
