require('dotenv').config({ path: require('path').resolve(__dirname,'..','.env')});
const { Client } = require('pg');
(async () => {
  const cfg = {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  };
  const c = new Client(cfg);
  try {
    await c.connect();
    const r = await c.query("SELECT schemaname, tablename FROM pg_tables WHERE schemaname NOT IN ('pg_catalog','information_schema') ORDER BY schemaname, tablename");
    console.log('TABLES:');
    for (const row of r.rows) console.log(row.schemaname + '.' + row.tablename);
    await c.end();
  } catch (e) {
    console.error('ERR', e.message);
    try { await c.end(); } catch {}
    process.exit(1);
  }
})();
