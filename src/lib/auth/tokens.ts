import { randomBytes } from "crypto";
import type { AuthTokenType } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { hashAuthSecret } from "@/lib/auth/token-hash";

const TOKEN_BYTES = 32;

const EXPIRY_MS: Record<AuthTokenType, number> = {
  EMAIL_VERIFICATION: 1000 * 60 * 60 * 24,
  PASSWORD_RESET: 1000 * 60 * 60,
};

export function generateTokenValue() {
  return randomBytes(TOKEN_BYTES).toString("hex");
}

export async function createAuthToken(userId: string, type: AuthTokenType) {
  await prisma.authToken.deleteMany({ where: { userId, type } });

  const token = generateTokenValue();
  const expiresAt = new Date(Date.now() + EXPIRY_MS[type]);

  await prisma.authToken.create({
    data: { userId, token: hashAuthSecret(token), type, expiresAt },
  });

  return token;
}

export async function verifyEmailWithToken(token: string) {
  const tokenHash = hashAuthSecret(token);

  return prisma.$transaction(async (tx) => {
    const record =
      (await tx.authToken.findUnique({
        where: { token: tokenHash },
        include: { user: true },
      })) ??
      (await tx.authToken.findUnique({
        where: { token },
        include: { user: true },
      }));

    if (
      !record ||
      record.type !== "EMAIL_VERIFICATION" ||
      record.expiresAt < new Date()
    ) {
      if (record) {
        await tx.authToken.deleteMany({ where: { id: record.id } });
      }
      return null;
    }

    const consumed = await tx.authToken.deleteMany({ where: { id: record.id } });
    if (consumed.count !== 1) return null;

    return tx.user.update({
      where: { id: record.userId },
      data: { emailVerified: new Date() },
    });
  });
}

export async function resetPasswordWithToken(token: string, passwordHash: string) {
  const tokenHash = hashAuthSecret(token);

  return prisma.$transaction(async (tx) => {
    const record =
      (await tx.authToken.findUnique({
        where: { token: tokenHash },
        include: { user: true },
      })) ??
      (await tx.authToken.findUnique({
        where: { token },
        include: { user: true },
      }));

    if (!record || record.type !== "PASSWORD_RESET" || record.expiresAt < new Date()) {
      if (record) {
        await tx.authToken.deleteMany({ where: { id: record.id } });
      }
      return null;
    }

    const consumed = await tx.authToken.deleteMany({ where: { id: record.id } });
    if (consumed.count !== 1) return null;

    const user = await tx.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    });
    await tx.session.deleteMany({ where: { userId: record.userId } });
    return user;
  });
}
