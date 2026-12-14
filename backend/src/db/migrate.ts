import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { db, pool } from './client.js';

const runMigrations = async (): Promise<void> => {
  try {
    await migrate(db, { migrationsFolder: './drizzle' });
    console.log('Database migrations applied successfully.');
  } catch (error: unknown) {
    console.error('Database migration failed:', error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

void runMigrations();