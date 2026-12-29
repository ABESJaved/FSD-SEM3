import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env, validateRequiredEnv } from './config/env.js';
import { Team } from './models/Team.js';
import { seedDatabase } from './seeds/seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, '../.env');

async function maybeAutoSeed() {
  if (process.env.AUTO_SEED_DEMO !== 'true') return;

  const hasAdminEnv = Boolean(process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD);
  const teamCount = await Team.countDocuments();

  if (teamCount === 0) {
    console.log('[AutoSeed] Empty database detected — seeding initial FootballHub demo data...');
    await seedDatabase({ createAdminFromEnv: hasAdminEnv, reset: false });
    console.log('[AutoSeed] Demo data seeding complete.');
  } else if (hasAdminEnv) {
    const { User } = await import('./models/User.js');
    const adminEmail = process.env.ADMIN_EMAIL.trim().toLowerCase();
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const passwordHash = await User.hashPassword(process.env.ADMIN_PASSWORD);
      await User.create({
        name: process.env.ADMIN_NAME?.trim() || 'FootballHub Admin',
        email: adminEmail,
        passwordHash,
        role: 'ADMIN',
      });
      console.log(`[AutoSeed] Created admin account from environment: ${adminEmail}`);
    }
  }
}

async function bootstrap() {
  if (!fs.existsSync(envPath) && !process.env.MONGODB_URI) {
    console.error('\n[Configuration Error] Missing backend/.env file.');
    console.error('Copy backend/.env.example to backend/.env and set MONGODB_URI and JWT_SECRET:');
    console.error('  Copy-Item backend\\.env.example backend\\.env\n');
    process.exit(1);
  }

  validateRequiredEnv();
  await connectDB(env.mongoUri);
  await maybeAutoSeed();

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
