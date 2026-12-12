import fs from 'fs';
import path from 'path';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

export interface EmbeddedPostgresHandle {
  db: PGlite;
  server: PGLiteSocketServer;
  stop: () => Promise<void>;
}

export async function startEmbeddedPostgres(options?: {
  dataDir?: string;
  port?: number;
  host?: string;
}): Promise<EmbeddedPostgresHandle> {
  const port = options?.port ?? 5432;
  const host = options?.host ?? '127.0.0.1';
  const dataDir = options?.dataDir ?? path.resolve(process.cwd(), 'pgdata');

  if (dataDir !== 'memory://') {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const db = dataDir === 'memory://' ? new PGlite() : new PGlite(dataDir);
  await db.waitReady;

  const server = new PGLiteSocketServer({
    db,
    host,
    port,
    maxConnections: 20,
  });

  await server.start();

  return {
    db,
    server,
    stop: async () => {
      await server.stop();
      await db.close();
    },
  };
}

if (require.main === module) {
  const port = Number(process.env.PG_PORT || 5432);
  startEmbeddedPostgres({ port })
    .then((handle) => {
      console.log(`Embedded PostgreSQL (PGlite) listening on 127.0.0.1:${port}`);
      const shutdown = async () => {
        await handle.stop();
        process.exit(0);
      };
      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    })
    .catch((err) => {
      console.error('Failed to start embedded PostgreSQL:', err);
      process.exit(1);
    });
}
