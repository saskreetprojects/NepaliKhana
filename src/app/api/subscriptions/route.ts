import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { packages, siteConfig } from "@/lib/landing-data";
import { notifyAdmins } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { validateMutationRequest } from "@/lib/security/request";

function serializeSubscription(
  subscription: {
    id: string;
    userId: string;
    packageId: number;
    packageName: string;
    packagePrice: { toString(): string } | number;
    status: string;
    requestedAt: Date;
    approvedAt: Date | null;
    approvedById: string | null;
    updatedAt: Date;
  } | null,
) {
  if (!subscription) return null;
  return {
    ...subscription,
    packagePrice: Number(subscription.packagePrice),
    requestedAt: subscription.requestedAt.toISOString(),
    approvedAt: subscription.approvedAt?.toISOString() ?? null,
    updatedAt: subscription.updatedAt.toISOString(),
  };
}

function buildWhatsAppMessage({
  user,
  selectedPackage,
  subscriptionId,
  kind,
}: {
  user: { name: string; email: string };
  selectedPackage: { title: string; price: number };
  subscriptionId?: string;
  kind: "new" | "change";
}) {
  const intro =
    kind === "change"
      ? "I would like to change my monthly meal package."
      : "I would like to subscribe to a monthly meal package.";

  const lines = [
    `Hello ${siteConfig.name}!`,
    "",
    intro,
    "",
    `Package: ${selectedPackage.title}`,
    `Price: AED ${selectedPackage.price} / month`,
    `Name: ${user.name}`,
    `Email: ${user.email}`,
  ];

  if (subscriptionId) {
    lines.push(`Request ID: ${subscriptionId}`);
  }

  lines.push(
    "",
    "Please confirm the delivery schedule, address, and next steps with me.",
    "",
    "Thank you!",
  );

  return lines.join("\n");
}

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "CUSTOMER") {
    return NextResponse.json({ error: "Please log in to view your subscription." }, { status: 401 });
  }

  const subscription = await prisma.subscription.findUnique({
    where: { userId: user.id },
  });

  return NextResponse.json({ subscription: serializeSubscription(subscription) });
}

export async function POST(request: Request) {
  const requestError = validateMutationRequest(request);
  if (requestError) return requestError;

  const user = await getSessionUser();
  if (!user || user.role !== "CUSTOMER") {
    return NextResponse.json({ error: "Please log in before subscribing." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { packageId?: unknown; preview?: unknown };
    const packageId = Number(body.packageId);
    const selectedPackage = packages.find((item) => item.id === packageId);

    if (!selectedPackage) {
      return NextResponse.json({ error: "Please select a valid package." }, { status: 400 });
    }

    const current = await prisma.subscription.findUnique({
      where: { userId: user.id },
    });

    if (body.preview === true) {
      if (current?.status === "ACTIVE" && current.packageId === selectedPackage.id) {
        return NextResponse.json(
          { error: "You are already subscribed to this package." },
          { status: 409 },
        );
      }

      if (current?.status === "PENDING" && current.packageId === selectedPackage.id) {
        return NextResponse.json(
          { error: "This package request is already pending approval." },
          { status: 409 },
        );
      }

      const whatsappUrl = `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(
        buildWhatsAppMessage({
          user,
          selectedPackage,
          kind: current?.status === "ACTIVE" ? "change" : "new",
        }),
      )}`;

      return NextResponse.json({ preview: true, whatsappUrl });
    }

    if (current?.status === "ACTIVE" && current.packageId === selectedPackage.id) {
      return NextResponse.json(
        { error: "You are already subscribed to this package." },
        { status: 409 },
      );
    }

    if (current?.status === "PENDING" && current.packageId === selectedPackage.id) {
      return NextResponse.json(
        { error: "This package request is already pending approval." },
        { status: 409 },
      );
    }

    const isChange = current?.status === "ACTIVE";
    const subscription = await prisma.subscription.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        packageId: selectedPackage.id,
        packageName: selectedPackage.title,
        packagePrice: selectedPackage.price,
      },
      update: {
        packageId: selectedPackage.id,
        packageName: selectedPackage.title,
        packagePrice: selectedPackage.price,
        status: "PENDING",
        requestedAt: new Date(),
        approvedAt: null,
        approvedById: null,
      },
    });

    await notifyAdmins(
      isChange ? "Subscription change request" : "New subscription request",
      isChange
        ? `${user.name} wants to switch to ${selectedPackage.title} (AED ${selectedPackage.price}/month).`
        : `${user.name} requested the ${selectedPackage.title} package (AED ${selectedPackage.price}/month).`,
      "/admin/subscriptions",
    );

    const whatsappUrl = `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(
      buildWhatsAppMessage({
        user,
        selectedPackage,
        subscriptionId: subscription.id,
        kind: isChange ? "change" : "new",
      }),
    )}`;

    return NextResponse.json({
      subscription: serializeSubscription(subscription),
      whatsappUrl,
    });
  } catch (error) {
    console.error("[subscriptions POST]", error);
    return NextResponse.json(
      { error: "Could not create your subscription request. Please try again." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  const requestError = validateMutationRequest(request);
  if (requestError) return requestError;

  const user = await getSessionUser();
  if (!user || user.role !== "CUSTOMER") {
    return NextResponse.json({ error: "Please log in to manage your subscription." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { action?: unknown };
    const current = await prisma.subscription.findUnique({
      where: { userId: user.id },
    });

    if (!current) {
      return NextResponse.json({ error: "No subscription found." }, { status: 404 });
    }

    if (body.action === "cancel") {
      if (current.status !== "PENDING" && current.status !== "ACTIVE") {
        return NextResponse.json(
          { error: "Only pending or active subscriptions can be cancelled." },
          { status: 400 },
        );
      }

      const subscription = await prisma.subscription.update({
        where: { userId: user.id },
        data: {
          status: "CANCELLED",
          approvedAt: null,
          approvedById: null,
        },
      });

      await notifyAdmins(
        "Subscription cancelled",
        `${user.name} cancelled their ${current.packageName} plan (${current.status.toLowerCase()}).`,
        "/admin/subscriptions",
      );

      return NextResponse.json({ subscription: serializeSubscription(subscription) });
    }

    if (body.action === "whatsapp") {
      if (current.status !== "PENDING") {
        return NextResponse.json(
          { error: "WhatsApp follow-up is available for pending requests." },
          { status: 400 },
        );
      }

      const selectedPackage = packages.find((item) => item.id === current.packageId) ?? {
        title: current.packageName,
        price: Number(current.packagePrice),
      };

      return NextResponse.json({
        subscription: serializeSubscription(current),
        whatsappUrl: `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(
          buildWhatsAppMessage({
            user,
            selectedPackage,
            subscriptionId: current.id,
            kind: "new",
          }),
        )}`,
      });
    }

    return NextResponse.json({ error: "Invalid subscription action." }, { status: 400 });
  } catch (error) {
    console.error("[subscriptions PATCH]", error);
    return NextResponse.json(
      { error: "Could not update your subscription. Please try again." },
      { status: 500 },
    );
  }
}
