import { NextResponse } from "next/server";
import { FoodBadge, FoodType } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/require-admin";

const FOOD_TYPES = new Set<string>(Object.values(FoodType));
const FOOD_BADGES = new Set<string>(Object.values(FoodBadge));

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const { id } = await context.params;
    const item = await prisma.foodItem.findUnique({
      where: { id },
      include: { category: { select: { name: true, slug: true } } },
    });

    if (!item) {
      return NextResponse.json({ error: "Food item not found." }, { status: 404 });
    }

    return NextResponse.json({
      item: {
        ...item,
        price: Number(item.price),
        categoryName: item.category.name,
        categorySlug: item.category.slug,
      },
    });
  } catch (err) {
    console.error("[admin/food-items GET]", err);
    return NextResponse.json({ error: "Failed to load food item." }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const data: Record<string, unknown> = {};

    if (typeof body.name === "string" && body.name.trim()) data.name = body.name.trim();
    if (typeof body.description === "string") data.description = body.description.trim();
    if (body.price !== undefined) data.price = Number(body.price);
    if (typeof body.categoryId === "string") data.categoryId = body.categoryId;
    if (FOOD_TYPES.has(body.foodType)) data.foodType = body.foodType;
    if (FOOD_BADGES.has(body.badge)) data.badge = body.badge;
    if (typeof body.image === "string" || body.image === null) {
      data.image = typeof body.image === "string" ? body.image.trim() || null : null;
    }
    if (body.isAvailable !== undefined) data.isAvailable = Boolean(body.isAvailable);
    if (body.isFeatured !== undefined) data.isFeatured = Boolean(body.isFeatured);
    if (body.isTodaysSpecial !== undefined) data.isTodaysSpecial = Boolean(body.isTodaysSpecial);
    if (body.prepTime !== undefined) data.prepTime = body.prepTime ? Number(body.prepTime) : null;
    if (body.sortOrder !== undefined) data.sortOrder = Number(body.sortOrder) || 0;

    const item = body.isTodaysSpecial === true
      ? await prisma.$transaction(async (tx) => {
          await tx.foodItem.updateMany({
            where: { isTodaysSpecial: true, id: { not: id } },
            data: { isTodaysSpecial: false },
          });
          return tx.foodItem.update({
            where: { id },
            data,
            include: { category: { select: { name: true, slug: true } } },
          });
        })
      : await prisma.foodItem.update({
          where: { id },
          data,
          include: { category: { select: { name: true, slug: true } } },
        });

    return NextResponse.json({
      item: { ...item, price: Number(item.price), categoryName: item.category.name },
    });
  } catch (err) {
    console.error("[admin/food-items PATCH]", err);
    return NextResponse.json({ error: "Failed to update food item." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const { id } = await context.params;
    await prisma.foodItem.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[admin/food-items DELETE]", err);
    return NextResponse.json({ error: "Failed to delete food item." }, { status: 500 });
  }
}
