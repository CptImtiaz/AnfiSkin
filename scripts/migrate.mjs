// Runs supabase/schema.sql against the database before each build.
// On Vercel the Supabase integration provides POSTGRES_URL_NON_POOLING; locally,
// without it, this does nothing. The schema is idempotent, so re-running is safe.
import { readFile } from 'node:fs/promises';
import pg from 'pg';

const url = process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL;
if (!url) {
  console.log('[migrate] No database URL set; skipping schema migration.');
  process.exit(0);
}

const sql = await readFile(new URL('../supabase/schema.sql', import.meta.url), 'utf8');
// Supabase's certificate chain isn't in Node's default trust store; the
// connection is still TLS-encrypted.
const client = new pg.Client({
  connectionString: url.replace(/([?&])sslmode=[^&]*&?/, '$1').replace(/[?&]$/, ''),
  ssl: { rejectUnauthorized: false },
});
try {
  await client.connect();
  await client.query(sql);
  const { rows } = await client.query(
    "select count(*)::int as n from information_schema.tables where table_schema = 'public' and table_name = 'orders'"
  );
  console.log(`[migrate] Schema applied; orders table ${rows[0].n ? 'present' : 'MISSING'}.`);
} catch (e) {
  // Don't block the deploy on a transient database problem, but make it loud.
  console.warn(`[migrate] WARNING: could not apply schema: ${e.message}`);
} finally {
  await client.end().catch(() => {});
}
