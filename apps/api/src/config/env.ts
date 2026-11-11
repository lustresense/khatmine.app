export interface ApiEnv {
  nodeEnv: string;
  authMode: string;
  firebaseProjectId: string;
  port: number;
  databaseUrl?: string;
  dbSslRejectUnauthorized: boolean;
  dbSslCa?: string;
}

export function resolveConfig(source: Record<string, string | undefined> = process.env): ApiEnv {
  const nodeEnv = source.NODE_ENV || "development";
  const authMode = source.AUTH_MODE || "firebase";
  if (nodeEnv === "production" && authMode === "mock") {
    throw new Error("AUTH_MODE=mock is forbidden in production");
  }

  const dbSslRejectUnauthorized = source.DB_SSL_REJECT_UNAUTHORIZED !== undefined
    ? source.DB_SSL_REJECT_UNAUTHORIZED !== "false"
    : true;

  return {
    nodeEnv,
    authMode,
    firebaseProjectId: source.FIREBASE_PROJECT_ID || source.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
    port: Number(source.PORT || 4000),
    databaseUrl: source.DATABASE_URL,
    dbSslRejectUnauthorized,
    dbSslCa: source.PGSSLROOTCERT ? source.PGSSLROOTCERT.split("\\n").join("\n") : undefined,
  };
}

export const env = resolveConfig();
