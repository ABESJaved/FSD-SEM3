import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env, validateRequiredEnv } from './config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, '../.env');

async function bootstrap() {
  if (!fs.existsSync(envPath) && !process.env.MONGODB_URI) {
    console.error('\n[Configuration Error] Missing backend/.env file.');
    console.error('Copy backend/.env.example to backend/.env and set MONGODB_URI and JWT_SECRET:');
    console.error('  Copy-Item backend\\.env.example backend\\.env\n');
    process.exit(1);
  }

  validateRequiredEnv();
  await connectDB(env.mongoUri);

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`FootballHub API running on http://localhost:${env.port} (${env.nodeEnv})`);
    console.log(`Health check: http://localhost:${env.port}/api/health`);
  });

  const shutdown = async (signal) => {
    console.log(`\nReceived ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('\nFailed to start FootballHub API:', err.message);
  if (/ECONNREFUSED|querySrv|ENOTFOUND|authentication failed/i.test(err.message)) {
    console.error('Check your MONGODB_URI in backend/.env and confirm MongoDB Atlas Network Access allows your IP.');
  }
  process.exit(1);
});
