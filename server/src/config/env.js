import dotenv from 'dotenv';

dotenv.config();

const toBool = (value, fallback = false) => {
  if (value === undefined) return fallback;
  return String(value).toLowerCase() === 'true';
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  cookieSecure: toBool(process.env.COOKIE_SECURE, false),
  db: {
    dialect: process.env.DB_DIALECT || 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || (process.env.DB_DIALECT === 'mssql' ? 1433 : 3306)),
    name: process.env.DB_NAME || 'karmchari',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    encrypt: toBool(process.env.DB_ENCRYPT, false),
    trustServerCertificate: toBool(process.env.DB_TRUST_SERVER_CERTIFICATE, true)
  },
  admin: {
    name: process.env.ADMIN_NAME || 'Karmchari Admin',
    email: process.env.ADMIN_EMAIL || 'admin@karmchari.local',
    phone: process.env.ADMIN_PHONE || '9999999999',
    password: process.env.ADMIN_PASSWORD || 'Admin@12345'
  }
};
