/**
 * Apply a Supabase migration from the command line.
 *
 * Usage:
 *   DATABASE_URL="postgres://..." npm run db:migrate
 *   DATABASE_URL="postgres://..." npm run db:migrate -- supabase/migrations/006_enquiry_notifications_and_role_guard.sql
 *
 * Requires the PostgreSQL client (`psql`) on PATH. If it is not installed, run
 * the SQL directly in Supabase → SQL Editor instead. This script never prints
 * the connection string.
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const defaultMigration = 'supabase/migrations/006_enquiry_notifications_and_role_guard.sql';
const migration = process.argv[2] || defaultMigration;

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set.');
  console.error('');
  console.error('Option A (no install): open Supabase → SQL Editor and paste');
  console.error(`  ${path.resolve(migration)}`);
  console.error('');
  console.error('Option B: set DATABASE_URL to the Postgres connection string');
  console.error('(Supabase → Project Settings → Database → Connection string → URI), then rerun.');
  process.exit(1);
}

if (!fs.existsSync(migration)) {
  console.error(`Migration not found: ${migration}`);
  process.exit(1);
}

const probe = spawnSync('psql', ['--version'], { encoding: 'utf8' });
if (probe.error) {
  console.error('psql was not found on PATH.');
  console.error('Install the PostgreSQL client, or run the SQL in Supabase → SQL Editor:');
  console.error(`  ${path.resolve(migration)}`);
  process.exit(1);
}

console.log(`Applying ${migration} ...`);
const result = spawnSync(
  'psql',
  [process.env.DATABASE_URL, '-v', 'ON_ERROR_STOP=1', '-f', migration],
  { stdio: 'inherit' },
);

process.exit(result.status ?? 1);
