import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { buildPaginationMeta, parsePagination } from "@/lib/admin/pagination";
import { prisma } from "@/lib/prisma";
import { validateMutationRequest } from "@/lib/security/request";

function notificationWhere(user: { id: string; role: string }) {
  return user.role === "ADMIN"
    ? { audience: "ADMIN" as const }
    : { audience: "CUSTOMER" as const, recipientUserId: user.id };
}

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const { page, limit, skip } = parsePagination(searchParams, 8);
  const where = notificationWhere(user);

  const [items, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { ...where, readAt: null } }),
  ]);

  return NextResponse.json({
    items: items.map((item) => ({
      ...item,
      readAt: item.readAt?.toISOString() ?? null,
      createdAt: item.createdAt.toISOString(),
    })),
    unreadCount,
    pagination: buildPaginationMeta(page, limit, total),
  });
}

export async function PATCH(request: Request) {
  const requestError = validateMutationRequest(request);
  if (requestError) return requestError;

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await request.json()) as { read?: unknown };
  if (typeof body.read !== "boolean") {
    return NextResponse.json({ error: "Invalid notification state." }, { status: 400 });
  }

  await prisma.notification.updateMany({
    where: notificationWhere(user),
    data: { readAt: body.read ? new Date() : null },
  });

  return NextResponse.json({ success: true });
}
