import { NextResponse } from "next/server";
import { buildPaginationMeta, parsePagination } from "@/lib/admin/pagination";
import { requireAdminApi } from "@/lib/auth/require-admin";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams, 10);
    const search = searchParams.get("search")?.trim() ?? "";
    const status = searchParams.get("status");
    const validStatuses = ["PENDING", "ACTIVE", "REJECTED", "CANCELLED"] as const;
    const selectedStatus = validStatuses.find((value) => value === status);

    const where = {
      ...(selectedStatus ? { status: selectedStatus } : {}),
      ...(search
        ? {
            OR: [
              { user: { name: { contains: search, mode: "insensitive" as const } } },
              { user: { email: { contains: search, mode: "insensitive" as const } } },
              { packageName: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.subscription.findMany({
        where,
        orderBy: { requestedAt: "desc" },
        skip,
        take: limit,
        include: { user: { select: { name: true, email: true } } },
      }),
      prisma.subscription.count({ where }),
    ]);

    return NextResponse.json({
      items: items.map((item) => ({
        ...item,
        packagePrice: Number(item.packagePrice),
        requestedAt: item.requestedAt.toISOString(),
        approvedAt: item.approvedAt?.toISOString() ?? null,
        updatedAt: item.updatedAt.toISOString(),
      })),
      pagination: buildPaginationMeta(page, limit, total),
    });
  } catch (error) {
    console.error("[admin/subscriptions GET]", error);
    return NextResponse.json({ error: "Failed to load subscriptions." }, { status: 500 });
  }
}
