const { Client } = require('pg');

async function createDatabase() {
    const client = new Client({
        host: 'localhost',
        port: 5432,
        user: 'postgres',
        password: '',
    });

    try {
        await client.connect();
        console.log('Connected to PostgreSQL.');
        
        // Check if lms_db exists
        const res = await client.query("SELECT 1 FROM pg_database WHERE datname = 'lms_db'");
        if (res.rows.length === 0) {
            await client.query('CREATE DATABASE lms_db');
            console.log('Database lms_db created successfully.');
        } else {
            console.log('Database lms_db already exists.');
        }
        
    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        await client.end();
    }
}

createDatabase();
