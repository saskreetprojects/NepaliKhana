const LEGACY_SSL_MODES = new Set(["prefer", "require", "verify-ca"]);

function isPrismaPostgresHost(hostname: string) {
  return hostname === "prisma.io" || hostname.endsWith(".prisma.io");
}

function isRailwayPrivateHost(hostname: string) {
  return hostname.endsWith(".railway.internal");
}

/** Align pg v8 SSL mode with the host that will actually serve the database. */
export function normalizeDatabaseUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const sslmode = parsed.searchParams.get("sslmode");
    const hostname = parsed.hostname;

    // Railway private networking is plaintext inside the mesh.
    if (isRailwayPrivateHost(hostname)) {
      parsed.searchParams.delete("sslmode");
      return parsed.toString();
    }

    // Prisma Postgres expects verify-full. Leave Railway public URLs on require.
    if (
      sslmode &&
      LEGACY_SSL_MODES.has(sslmode) &&
      isPrismaPostgresHost(hostname)
    ) {
      parsed.searchParams.set("sslmode", "verify-full");
      return parsed.toString();
    }

    return url;
  } catch {
    return url;
  }
}

export function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  return normalizeDatabaseUrl(url);
}
