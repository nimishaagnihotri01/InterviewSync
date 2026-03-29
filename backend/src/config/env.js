import path from 'path';
import { fileURLToPath } from 'url';

import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 5050),
  appBaseUrl: process.env.APP_BASE_URL ?? 'http://localhost:5050',
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',
  mongoUri:
    process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/interviewsync',
  jwtSecret: process.env.JWT_SECRET ?? 'replace-with-long-random-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '15m',
  refreshTokenSecret:
    process.env.REFRESH_TOKEN_SECRET ??
    'replace-with-second-long-random-secret',
  refreshTokenExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN ?? '30d',
  openAiApiKey: process.env.OPENAI_API_KEY ?? '',
  openAiModel: process.env.OPENAI_MODEL ?? 'gpt-5',
  codeRunnerUrl: process.env.CODE_RUNNER_URL ?? '',
  codeRunnerApiKey: process.env.CODE_RUNNER_API_KEY ?? '',
  smtpHost: process.env.SMTP_HOST ?? '',
  smtpPort: Number(process.env.SMTP_PORT ?? 587),
  smtpSecure: process.env.SMTP_SECURE === 'true',
  smtpUser: process.env.SMTP_USER ?? '',
  smtpPass: process.env.SMTP_PASS ?? '',
  emailFrom: process.env.EMAIL_FROM ?? 'InterviewSync <no-reply@localhost>',
  reminderWindowMinutes: Number(process.env.REMINDER_WINDOW_MINUTES ?? 30),
  uploadDir: process.env.UPLOAD_DIR ?? 'src/uploads',
};

export const validateEnv = () => {
  const requiredInProduction = [
    'JWT_SECRET',
    'REFRESH_TOKEN_SECRET',
    'MONGODB_URI',
  ];

  if (env.nodeEnv !== 'production') {
    return;
  }

  const missing = requiredInProduction.filter((name) => !process.env[name]);

  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
};
