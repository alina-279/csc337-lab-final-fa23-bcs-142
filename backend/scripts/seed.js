// Runs seeds/seed.sql, then regenerates the bcrypt hashes
// so the seeded password is actually 'password' regardless of bcrypt version.
import fs from 'node:fs/promises';
import 'dotenv/config';
import pg from 'pg';
import bcrypt from 'bcrypt';

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

try {
  const sql = await fs.readFile(new URL('../seeds/seed.sql', import.meta.url), 'utf8');
  await pool.query(sql);

  // Update every seeded user's hash to a freshly-generated 'password' hash.
  const hash = await bcrypt.hash('password', 10);
  await pool.query(
    `UPDATE users SET password_hash = $1 WHERE email IN (
       'admin@cui.edu.pk','staff@cui.edu.pk',
       'alice@cui.edu.pk','bob@cui.edu.pk','carol@cui.edu.pk'
     )`,
    [hash]
  );

  // Test users from the lab final paper
  await pool.query(
    `UPDATE users SET password_hash = $1 WHERE username IN ('student1', 'staff1')`,
    [await bcrypt.hash('pass1234', 10)]
  );

  console.log('seed complete — midterm users: "password", student1/staff1: "pass1234"');
} catch (err) {
  console.error('seed failed:', err);
  process.exitCode = 1;
} finally {
  await pool.end();
}
