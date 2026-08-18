import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/require-admin";

export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const [
      categories,
      foodItems,
      availableItems,
      todaysSpecials,
      users,
      subscribers,
    ] = await Promise.all([
      prisma.category.count(),
      prisma.foodItem.count(),
      prisma.foodItem.count({ where: { isAvailable: true } }),
      prisma.foodItem.count({ where: { isTodaysSpecial: true } }),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.newsletterSubscriber.count(),
    ]);

    return NextResponse.json({
      stats: {
        categories,
        foodItems,
        availableItems,
        todaysSpecials,
        users,
        subscribers,
      },
    });
  } catch (err) {
    console.error("[admin/stats]", err);
    return NextResponse.json({ error: "Failed to load stats." }, { status: 500 });
  }
}
