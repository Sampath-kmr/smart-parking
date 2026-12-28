const fs=require('fs'),path=require('path');
const {mysql,cfg,hash,explain}=require('../backend/config/db');
(async()=>{
const name=process.env.DB_NAME;
const db=await mysql.createConnection({...cfg,multipleStatements:true});
await db.query(`CREATE DATABASE IF NOT EXISTS \`${name}\`; USE \`${name}\`;`);
await db.query(fs.readFileSync(path.join(__dirname,'schema.sql'),'utf8'));
for(let i=1;i<=10;i++) await db.execute('INSERT IGNORE INTO slots(slot_number,location) VALUES(?,?)',['A'+i,'Area A']);
for(const [n,e,p,r] of [['Admin','admin@park.com',process.env.ADMIN_PASSWORD,'admin'],['Staff','staff@park.com',process.env.STAFF_PASSWORD,'staff']])
  await db.execute('INSERT IGNORE INTO users(name,email,password_hash,role) VALUES(?,?,?,?)',[n,e,hash(p),r]);
console.log('Database ready');await db.end();process.exit(0);
})().catch(e=>{console.error('Setup failed:',explain(e));process.exit(1)});
