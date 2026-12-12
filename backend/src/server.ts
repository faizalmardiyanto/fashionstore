import { createApp } from './app';
import { env } from './config/env';
import { startEmbeddedPostgres, EmbeddedPostgresHandle } from './db/localPostgres';
import { prisma } from './db/prisma';

async function main() {
  let pgHandle: EmbeddedPostgresHandle | null = null;

  if (env.useEmbeddedPostgres) {
    pgHandle = await startEmbeddedPostgres({ port: 5432 });
    console.log('Embedded PostgreSQL (PGlite) active on 127.0.0.1:5432');
  }

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`FashionStore API running on http://localhost:${env.port}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await prisma.$disconnect();
      if (pgHandle) {
        await pgHandle.stop();
      }
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
