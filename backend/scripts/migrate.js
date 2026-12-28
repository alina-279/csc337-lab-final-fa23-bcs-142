// Runs every .sql file in migrations/ in alphabetical order.
import fs from 'node:fs/promises';
import 'dotenv/config';
import pg from 'pg';

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const dir = new URL('../migrations/', import.meta.url);

try {
  const files = (await fs.readdir(dir))
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const sql = await fs.readFile(new URL(file, dir), 'utf8');
    console.log(`→ applying ${file}`);
    await pool.query(sql);
  }
  console.log('migrations complete');
} catch (err) {
  console.error('migration failed:', err);
  process.exitCode = 1;
} finally {
  await pool.end();
}