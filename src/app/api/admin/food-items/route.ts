import { NextResponse } from "next/server";
import { FoodBadge, FoodType } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/require-admin";
import { buildPaginationMeta, parsePagination } from "@/lib/admin/pagination";

const FOOD_TYPES = new Set<string>(Object.values(FoodType));
const FOOD_BADGES = new Set<string>(Object.values(FoodBadge));

export async function GET(request: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams, 12);
    const search = searchParams.get("search")?.trim() ?? "";
    const categoryId = searchParams.get("categoryId") ?? "";

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }
    if (categoryId) {
      where.categoryId = categoryId;
    }

    const [items, total] = await Promise.all([
      prisma.foodItem.findMany({
        where,
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        skip,
        take: limit,
        include: { category: { select: { id: true, name: true, slug: true } } },
      }),
      prisma.foodItem.count({ where }),
    ]);

    return NextResponse.json({
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description,
        price: Number(item.price),
        image: item.image,
        categoryId: item.categoryId,
        categoryName: item.category.name,
        categorySlug: item.category.slug,
        foodType: item.foodType,
        badge: item.badge,
        isAvailable: item.isAvailable,
        isFeatured: item.isFeatured,
        isTodaysSpecial: item.isTodaysSpecial,
        prepTime: item.prepTime,
        sortOrder: item.sortOrder,
        createdAt: item.createdAt.toISOString(),
      })),
      pagination: buildPaginationMeta(page, limit, total),
    });
  } catch (err) {
    console.error("[admin/food-items GET]", err);
    return NextResponse.json({ error: "Failed to load food items." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const price = Number(body.price);
    const categoryId = typeof body.categoryId === "string" ? body.categoryId : "";

    if (!name || !description || !categoryId || Number.isNaN(price) || price < 0) {
      return NextResponse.json({ error: "Invalid food item data." }, { status: 400 });
    }

    const foodType = FOOD_TYPES.has(body.foodType) ? body.foodType : "NON_VEG";
    const badge = FOOD_BADGES.has(body.badge) ? body.badge : "NONE";

    const itemData = {
      name,
      description,
      price,
      categoryId,
      foodType,
      badge,
      image: typeof body.image === "string" ? body.image.trim() || null : null,
      isAvailable: body.isAvailable !== false,
      isFeatured: Boolean(body.isFeatured),
      isTodaysSpecial: Boolean(body.isTodaysSpecial),
      prepTime: body.prepTime ? Number(body.prepTime) : null,
      sortOrder: Number(body.sortOrder) || 0,
    };

    const item = itemData.isTodaysSpecial
      ? await prisma.$transaction(async (tx) => {
          await tx.foodItem.updateMany({
            where: { isTodaysSpecial: true },
            data: { isTodaysSpecial: false },
          });
          return tx.foodItem.create({
            data: itemData,
            include: { category: { select: { name: true, slug: true } } },
          });
        })
      : await prisma.foodItem.create({
          data: itemData,
          include: { category: { select: { name: true, slug: true } } },
        });

    return NextResponse.json(
      {
        item: {
          ...item,
          price: Number(item.price),
          categoryName: item.category.name,
          categorySlug: item.category.slug,
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("[admin/food-items POST]", err);
    return NextResponse.json({ error: "Failed to create food item." }, { status: 500 });
  }
}
