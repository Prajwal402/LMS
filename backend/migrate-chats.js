const { Client } = require('pg');
require('dotenv').config();

async function migrate() {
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
    console.log('Connected to DB for migration');

    await client.query('DROP TABLE IF EXISTS ChatMessages;');
    await client.query('DROP TABLE IF EXISTS ChatSessions;');

    await client.query(`
      CREATE TABLE IF NOT EXISTS ChatSessions (
        id SERIAL PRIMARY KEY,
        user_id INT NOT NULL REFERENCES Users(id) ON DELETE CASCADE,
        title VARCHAR(255) DEFAULT 'New Chat',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS ChatMessages (
        id SERIAL PRIMARY KEY,
        session_id INT NOT NULL REFERENCES ChatSessions(id) ON DELETE CASCADE,
        role VARCHAR(50) NOT NULL,
        content TEXT NOT NULL,
        course_id INT REFERENCES Courses(id) ON DELETE SET NULL,
        lecture_id INT REFERENCES Lectures(id) ON DELETE SET NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      DROP TRIGGER IF EXISTS update_chatmessages_updated_at ON ChatMessages;
      DROP TRIGGER IF EXISTS update_chatsessions_updated_at ON ChatSessions;
    `);

    await client.query(`
      CREATE TRIGGER update_chatsessions_updated_at 
      BEFORE UPDATE ON ChatSessions 
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    `);

    console.log('Migration completed successfully.');
  } catch (err) {
    console.error('Migration failed', err);
  } finally {
    await client.end();
  }
}

migrate();
