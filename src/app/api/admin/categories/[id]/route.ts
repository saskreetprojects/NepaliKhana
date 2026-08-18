import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/require-admin";
import { slugify } from "@/lib/admin/slug";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const data: Record<string, unknown> = {};

    if (typeof body.name === "string" && body.name.trim()) {
      data.name = body.name.trim();
    }
    if (typeof body.slug === "string" && body.slug.trim()) {
      data.slug = slugify(body.slug);
    }
    if (typeof body.icon === "string") {
      data.icon = body.icon.trim() || null;
    }
    if (body.sortOrder !== undefined) {
      data.sortOrder = Number(body.sortOrder) || 0;
    }

    const category = await prisma.category.update({ where: { id }, data });
    return NextResponse.json({ item: category });
  } catch (err) {
    console.error("[admin/categories PATCH]", err);
    return NextResponse.json({ error: "Failed to update category." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const { id } = await context.params;
    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[admin/categories DELETE]", err);
    return NextResponse.json({ error: "Failed to delete category." }, { status: 500 });
  }
}
