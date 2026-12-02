import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const parsePositiveInt = (val: string | undefined, fallback: number): number => {
  const parsed = Number(val);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: parsePositiveInt(process.env.PORT, 5000),
  databaseUrl: process.env.DATABASE_URL || '',
  jwtAccessSecret:
    process.env.JWT_ACCESS_SECRET ||
    (process.env.NODE_ENV === 'production' ? '' : 'dev-access-secret-pulsehr-min-32-chars-2026'),
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET ||
    (process.env.NODE_ENV === 'production' ? '' : 'dev-refresh-secret-pulsehr-min-32-chars-2026'),
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  uploadDir: path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads'),
  maxFileSizeBytes: parsePositiveInt(process.env.MAX_FILE_SIZE_MB, 10) * 1024 * 1024,
  rateLimitWindowMs: parsePositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  rateLimitMax: parsePositiveInt(process.env.RATE_LIMIT_MAX, 500),
};

if (env.isProd && (!env.jwtAccessSecret || !env.jwtRefreshSecret || !env.databaseUrl)) {
  throw new Error('Missing required production environment variables (DATABASE_URL, JWT secrets).');
}
