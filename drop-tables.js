import mysql from 'mysql2/promise';

async function dropTables() {
  const url = process.env.DATABASE_URL || 'mysql://Ng5u3564NWebaKv.root:6sJqL2P1I8i8iMHd8hym@gateway06.us-east-1.prod.aws.tidbcloud.com:4000/dG5jpYM6x2CxDWBSeGpTHM?ssl={"rejectUnauthorized":true}';
  const connection = await mysql.createConnection(url);
  
  await connection.query('SET FOREIGN_KEY_CHECKS = 0;');
  
  const [tables] = await connection.query('SHOW TABLES');
  for (const row of tables) {
    const tableName = Object.values(row)[0];
    console.log(`Dropping table ${tableName}`);
    await connection.query(`DROP TABLE IF EXISTS \`${tableName}\``);
  }
  
  await connection.query('SET FOREIGN_KEY_CHECKS = 1;');
  await connection.end();
  console.log('All tables dropped');
}

dropTables().catch(console.error);
