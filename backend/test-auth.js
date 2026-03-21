const { Client } = require('pg');
require('dotenv').config();

async function testAuth(password) {
  const client = new Client({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: password,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    ssl: { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    console.log(`Success: Successfully connected with password "${password}"`);
    return true;
  } catch (err) {
    console.log(`Failed: Password "${password}" - ${err.message}`);
    return false;
  } finally {
    await client.end();
  }
}

async function runTests() {
  await testAuth('prajwalyash17');
  await testAuth('prajwalyash');
  await testAuth('avnadmin123');
  await testAuth('defaultpwd');
  await testAuth('pgpwd');
}

runTests();
