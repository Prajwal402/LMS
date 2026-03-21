const { Pool } = require('pg');
require('dotenv').config();

const poolConfig = process.env.DATABASE_URL 
  ? { 
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    }
  : {
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'lms_db',
      port: parseInt(process.env.DB_PORT || '5432'),
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
    };

const pool = new Pool({
  ...poolConfig,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

// Helper to mimic mysql2/promise .query() behavior
/**
 * Executes a query with PostgreSQL syntax
 * @param {string} text - SQL query (uses $1, $2... for params)
 * @param {any[]} params - Parameters
 * @returns {Promise<[any[], any]>} - [rows, result]
 */
pool.queryPromise = async (text, params) => {
  const res = await pool.query(text, params);
  return [res.rows, res];
};

module.exports = pool;
