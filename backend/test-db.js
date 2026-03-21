const mysql = require('mysql2/promise');
require('dotenv').config();

async function testConnection() {
  try {
    console.log('Attempting to connect to:', process.env.DB_HOST);
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: process.env.DB_PORT,
      ssl: {
        rejectUnauthorized: false
      }
    });
    console.log('Successfully connected to the database!');
    const [rows] = await connection.query('SELECT 1 + 1 AS solution');
    console.log('Query result:', rows[0].solution);
    await connection.end();
  } catch (err) {
    console.error('Database connection failed:', err);
  }
}

testConnection();
