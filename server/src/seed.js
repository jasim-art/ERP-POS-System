import { connectDB, disconnectDB } from './config/db.js';
import { runSeed } from './seedData.js';

async function main() {
  await connectDB();
  await runSeed(true);
  await disconnectDB();
  process.exit(0);
}

main().catch((err) => {
  console.error('[Seed Error]', err);
  process.exit(1);
});
