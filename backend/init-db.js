const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initDB() {
  const client = new Client({
    host: 'localhost',
    user: 'postgres',
    password: '',
    database: 'lms_db',
    port: 5432,
    ssl: false,
  });

  try {
    await client.connect();
    console.log('Connected to PostgreSQL database.');

    const schemaPath = path.join(__dirname, 'schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');

    console.log('Executing schema.sql...');
    
    // In PostgreSQL pg client, we can send the whole block
    await client.query(sql);
    console.log('Database initialized successfully.');
    
  } catch (err) {
    console.error('Error initializing database:', err);
    process.exit(1);
  } finally {
    await client.end();
  }
}

initDB();
