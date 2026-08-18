import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { validateMutationRequest } from "@/lib/security/request";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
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

  const { id } = await context.params;
  const where =
    user.role === "ADMIN"
      ? { id, audience: "ADMIN" as const }
      : { id, audience: "CUSTOMER" as const, recipientUserId: user.id };

  const result = await prisma.notification.updateMany({
    where,
    data: { readAt: body.read ? new Date() : null },
  });

  if (result.count === 0) {
    return NextResponse.json({ error: "Notification not found." }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
