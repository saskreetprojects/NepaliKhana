import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/require-admin";
import { buildPaginationMeta, parsePagination } from "@/lib/admin/pagination";
import { slugify } from "@/lib/admin/slug";

export async function GET(request: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams, 10);
    const search = searchParams.get("search")?.trim() ?? "";

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { slug: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {};

    const [items, total] = await Promise.all([
      prisma.category.findMany({
        where,
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        skip,
        take: limit,
        include: { _count: { select: { items: true } } },
      }),
      prisma.category.count({ where }),
    ]);

    return NextResponse.json({
      items: items.map((cat) => ({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        icon: cat.icon,
        sortOrder: cat.sortOrder,
        itemCount: cat._count.items,
        createdAt: cat.createdAt.toISOString(),
      })),
      pagination: buildPaginationMeta(page, limit, total),
    });
  } catch (err) {
    console.error("[admin/categories GET]", err);
    return NextResponse.json({ error: "Failed to load categories." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const slug = typeof body.slug === "string" && body.slug.trim()
      ? slugify(body.slug)
      : slugify(name);
    const icon = typeof body.icon === "string" ? body.icon.trim() || slug : slug;
    const sortOrder = Number(body.sortOrder) || 0;

    if (!name || !slug) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }

    const category = await prisma.category.create({
      data: { name, slug, icon, sortOrder },
    });

    return NextResponse.json({ item: category }, { status: 201 });
  } catch (err) {
    console.error("[admin/categories POST]", err);
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
  }
}
