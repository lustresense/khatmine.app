import process from 'node:process';

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  databaseUrl: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/khatmine',
  pgSsl: process.env.PGSSLMODE === 'require' ? { rejectUnauthorized: false } : false,
  authMode: process.env.AUTH_MODE || 'firebase',
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID || '',
  secretKey: process.env.SECRET_KEY || '',
  writeRateLimitSeconds: Number(process.env.WRITE_RATE_LIMIT_SECONDS || 10),
  readRateLimitSeconds: Number(process.env.READ_RATE_LIMIT_SECONDS || 3),
};
