import { spawn } from 'child_process';
import { startEmbeddedPostgres } from './localPostgres';
import { runSeed } from '../../prisma/seed';
import { prisma } from './prisma';

function runAsyncCommand(cmd: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      stdio: 'inherit',
      shell: true,
      env: {
        ...process.env,
        DATABASE_URL:
          process.env.DATABASE_URL ||
          'postgresql://postgres:postgres@127.0.0.1:5432/fashionstore?schema=public',
      },
    });
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Command ${cmd} ${args.join(' ')} exited with code ${code}`));
    });
    child.on('error', reject);
  });
}

async function bootstrap() {
  const handle = await startEmbeddedPostgres({ port: 5432 });
  try {
    console.log('Pushing Prisma schema to embedded PostgreSQL...');
    await runAsyncCommand('npx', ['prisma', 'db', 'push', '--skip-generate']);
    console.log('Running database seed...');
    await runSeed();
  } finally {
    await prisma.$disconnect();
    await handle.stop();
  }
}

bootstrap().catch((err) => {
  console.error('Bootstrap failed:', err);
  process.exit(1);
});
