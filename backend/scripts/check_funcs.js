require('dotenv').config({ path: require('path').resolve(__dirname,'..','.env')});
const { Client } = require('pg');
(async ()=>{
  const c = new Client({ host:process.env.DB_HOST, port:parseInt(process.env.DB_PORT||'5432'), user:process.env.DB_USER, password:process.env.DB_PASSWORD, database:process.env.DB_NAME });
  try{
    await c.connect();
    const names = ['seed_slots','lock_timed_out_slots','get_calendar_month'];
    const r = await c.query(`SELECT n.nspname, p.proname FROM pg_proc p JOIN pg_namespace n ON p.pronamespace = n.oid WHERE p.proname = ANY($1)`, [names]);
    console.log('FUNCS', r.rows);
    await c.end();
  }catch(e){ console.error('ERR', e.message); try{ await c.end(); }catch{} process.exit(1);} 
})();
