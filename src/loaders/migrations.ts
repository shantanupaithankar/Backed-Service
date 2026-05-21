import { FastifyInstance } from 'fastify';
import migrationPlugin from '../plugins/db-migration-plugin';

export async function initializeMigrations(app: FastifyInstance) {
  await app.register(migrationPlugin, {
    migrationsDir: process.env.MIGRATIONS_DIR ?? './db/migrations',
    environment: process.env.APP_ENV ?? '',
    autoRun: String(process.env.MIGRATION_AUTO_RUN) === 'true',
    throwOnModifiedScript: process.env.THROW_ON_MODIFIED_SCRIPT !== 'false',
  });
}

