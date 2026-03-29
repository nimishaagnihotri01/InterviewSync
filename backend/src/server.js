import http from 'http';

import { app } from './app.js';
import { connectDatabase } from './config/database.js';
import { env, validateEnv } from './config/env.js';
import { logger } from './config/logger.js';
import { startReminderScheduler } from './services/reminderService.js';
import { initSocketServer } from './sockets/index.js';

const bootstrap = async () => {
  validateEnv();
  await connectDatabase();

  const server = http.createServer(app);
  initSocketServer(server);
  startReminderScheduler(env.reminderWindowMinutes);

  server.listen(env.port, () => {
    logger.info(`InterviewSync API listening on port ${env.port}`);
  });
};

bootstrap().catch((error) => {
  logger.error('Failed to start server', { message: error.message, stack: error.stack });
  process.exit(1);
});
