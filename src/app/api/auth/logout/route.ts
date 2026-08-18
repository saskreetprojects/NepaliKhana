import { NextResponse } from "next/server";
import { deleteSession } from "@/lib/auth/session";
import { validateSameOrigin } from "@/lib/security/request";

export async function POST(request: Request) {
  const requestError = validateSameOrigin(request);
  if (requestError) return requestError;

  try {
    await deleteSession();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[auth/logout]", error);
    return NextResponse.json({ error: "Logout failed." }, { status: 500 });
  }
}
