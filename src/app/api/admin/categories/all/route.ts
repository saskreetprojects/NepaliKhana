import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth/require-admin";

export async function GET() {
  const { error } = await requireAdminApi();
  if (error) return error;

  try {
    const categories = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, slug: true },
    });
    return NextResponse.json({ categories });
  } catch (err) {
    console.error("[admin/categories/all]", err);
    return NextResponse.json({ error: "Failed to load categories." }, { status: 500 });
  }
}
