import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { hashAuthSecret } from "@/lib/auth/token-hash";

export const SESSION_COOKIE = "np_session";
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 30;

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashAuthSecret(token);
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SEC * 1000);
  const cookieStore = await cookies();
  const currentToken = cookieStore.get(SESSION_COOKIE)?.value;

  if (currentToken) {
    await prisma.session.deleteMany({
      where: {
        token: { in: [currentToken, hashAuthSecret(currentToken)] },
      },
    });
  }

  await prisma.session.create({
    data: { userId, token: tokenHash, expiresAt },
  });

  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SEC,
  });
}

export async function deleteSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    await prisma.session.deleteMany({
      where: { token: { in: [token, hashAuthSecret(token)] } },
    });
    cookieStore.delete(SESSION_COOKIE);
  }
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const tokenHash = hashAuthSecret(token);
  let session = await prisma.session.findUnique({
    where: { token: tokenHash },
    include: { user: true },
  });

  if (!session) {
    session = await prisma.session.findUnique({
      where: { token },
      include: { user: true },
    });
    if (session) {
      await prisma.session.update({
        where: { id: session.id },
        data: { token: tokenHash },
      });
    }
  }

  if (!session || session.expiresAt < new Date()) {
    if (session) {
      await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    }
    cookieStore.delete(SESSION_COOKIE);
    return null;
  }

  return session.user;
}

export async function revokeAllUserSessions(userId: string) {
  await prisma.session.deleteMany({ where: { userId } });
}
