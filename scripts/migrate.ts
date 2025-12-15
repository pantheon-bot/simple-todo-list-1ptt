import { readFileSync } from 'fs';
import { join } from 'path';
import { sql } from 'kysely';
import db from '../src/lib/db';

async function migrate() {
  try {
    console.log('Running migrations...');

    const migrationPath = join(process.cwd(), 'migrations', '001_create_todos_table.sql');
    const sqlContent = readFileSync(migrationPath, 'utf-8');

    // Execute the migration using Kysely's raw SQL
    await sql.raw(sqlContent).execute(db);

    console.log('Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
