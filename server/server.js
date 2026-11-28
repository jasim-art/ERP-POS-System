import { env } from './src/config/env.js';
import { connectDB } from './src/config/db.js';
import { createApp } from './src/app.js';
import { seedIfEmpty } from './src/seedData.js';

async function start() {
  await connectDB();

  if (env.useMemoryDb) {
    await seedIfEmpty();
  }

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[Marina Shoes Server] Running on http://localhost:${env.port} (${env.nodeEnv})`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
