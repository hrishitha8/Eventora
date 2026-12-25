const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const DEFAULT_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'https://eventora-six-murex.vercel.app',
];

const parseOrigins = (raw) => {
  const configured = raw
    ? raw
        .split(',')
        .map((o) => o.trim().replace(/\/+$/, ''))
        .filter(Boolean)
    : [];
  return [...new Set([...DEFAULT_ORIGINS, ...configured])];
};

const parseList = (raw) => {
  if (!raw) return [];
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT) || 5000,
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventora',
  DNS_SERVERS: parseList(process.env.DNS_SERVERS),
  JWT_SECRET:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production'
      ? (() => {
          throw new Error('JWT_SECRET must be set in production');
        })()
      : 'eventora_dev_only_jwt_secret_change_in_production_2026'),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CLIENT_ORIGINS: parseOrigins(process.env.CLIENT_URL),
  UPLOAD_MAX_SIZE_MB: Number(process.env.UPLOAD_MAX_SIZE_MB) || 5,
  UPLOAD_ROOT: path.resolve(__dirname, '../../uploads'),
  RATE_LIMIT_WINDOW_MS: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  RATE_LIMIT_MAX: Number(process.env.RATE_LIMIT_MAX) || 300,
  AUTH_RATE_LIMIT_MAX: Number(process.env.AUTH_RATE_LIMIT_MAX) || 30,
  SEED_ADMIN_NAME: process.env.SEED_ADMIN_NAME || 'Eventora Admin',
  SEED_ADMIN_EMAIL: process.env.SEED_ADMIN_EMAIL || 'admin@eventora.org',
  SEED_ADMIN_PASSWORD: process.env.SEED_ADMIN_PASSWORD || 'Admin@Eventora2026!',
  SEED_ADMIN_PHONE: process.env.SEED_ADMIN_PHONE || '+1-555-010-0001',
  SEED_DEMO_USER_EMAIL: process.env.SEED_DEMO_USER_EMAIL || 'alex.morgan@eventora.org',
  SEED_DEMO_USER_PASSWORD: process.env.SEED_DEMO_USER_PASSWORD || 'User@Eventora2026!',
};

module.exports = env;
