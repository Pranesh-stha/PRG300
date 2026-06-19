import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { pool } from './db.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbDir = join(__dirname, '..', '..', 'database');

async function run(file: string) {
  const sql = readFileSync(join(dbDir, file), 'utf8');
  console.log(`\n→ Running ${file} ...`);
  await pool.query(sql);
  console.log(`✓ ${file} done`);
}

(async () => {
  try {
    await run('schema.sql');
    await run('seed.sql');
    const { rows } = await pool.query(
      'SELECT (SELECT COUNT(*) FROM users) AS users, (SELECT COUNT(*) FROM books) AS books'
    );
    console.log('\nSeed counts:', rows[0]);
    console.log('\n✅ Database ready.\n');
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Setup failed:', err);
    process.exit(1);
  }
})();
