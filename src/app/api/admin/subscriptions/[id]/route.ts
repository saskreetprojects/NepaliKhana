import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/require-admin";
import { prisma } from "@/lib/prisma";
import { validateMutationRequest } from "@/lib/security/request";
import { notifyCustomer } from "@/lib/notifications";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const requestError = validateMutationRequest(request);
  if (requestError) return requestError;

  const { user: admin, error } = await requireAdminApi();
  if (error || !admin) return error;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as { status?: unknown };
    if (body.status !== "ACTIVE" && body.status !== "REJECTED") {
      return NextResponse.json({ error: "Invalid subscription status." }, { status: 400 });
    }

    const subscription = await prisma.subscription.update({
      where: { id },
      data:
        body.status === "ACTIVE"
          ? {
              status: "ACTIVE",
              approvedAt: new Date(),
              approvedById: admin.id,
            }
          : {
              status: "REJECTED",
              approvedAt: null,
              approvedById: admin.id,
            },
    });

    await notifyCustomer(
      subscription.userId,
      body.status === "ACTIVE" ? "Package approved" : "Package request updated",
      body.status === "ACTIVE"
        ? `Your ${subscription.packageName} package is now subscribed and active.`
        : `Your ${subscription.packageName} request was not approved. Contact us if you need help choosing another plan.`,
      "/dashboard",
    );

    return NextResponse.json({
      subscription: {
        ...subscription,
        packagePrice: Number(subscription.packagePrice),
        requestedAt: subscription.requestedAt.toISOString(),
        approvedAt: subscription.approvedAt?.toISOString() ?? null,
        updatedAt: subscription.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("[admin/subscriptions PATCH]", error);
    return NextResponse.json({ error: "Failed to update subscription." }, { status: 500 });
  }
}
