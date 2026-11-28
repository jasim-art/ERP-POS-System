import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, '..', '..');

const envName = process.env.NODE_ENV || 'development';
dotenv.config({ path: path.join(serverRoot, `.env.${envName}`) });
dotenv.config({ path: path.join(serverRoot, '.env') });

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: envName,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/marina_shoes_dev',
  jwtSecret: process.env.JWT_SECRET || 'marina-shoes-dev-jwt-secret-change-in-prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  uploadDir: path.resolve(serverRoot, process.env.UPLOAD_DIR || 'uploads'),
  useMemoryDb: process.env.USE_MEMORY_DB === 'true',
  isProd: envName === 'production',
};
