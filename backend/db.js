const mysql = require('mysql2/promise');
require('dotenv').config();

// MCP Setup: Database Connection Pool configuration
const poolConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_DATABASE || 'ai_demo',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

console.log(`[Database] Attempting connection pool setup for host: ${poolConfig.host}, database: ${poolConfig.database}`);

const pool = mysql.createPool(poolConfig);

/**
 * Execute an SQL query on the MySQL pool and return results.
 * This function acts as the "Tool Executer" in our MCP-style workflow.
 * 
 * @param {string} sqlQuery - The generated SQL query to run.
 * @param {Array} params - Query parameters for parameterized execution.
 * @returns {Promise<{results: Array, fields: Array}>}
 */
async function executeQuery(sqlQuery, params = []) {
  let connection;
  try {
    connection = await pool.getConnection();
    console.log(`[Database] [Tool Executed] Running SQL: ${sqlQuery} with params:`, params);
    
    const [results, fields] = await connection.execute(sqlQuery, params);
    return { results, fields };
  } catch (error) {
    console.error('[Database] [Tool Failure] SQL execution error:', error.message);
    throw error;
  } finally {
    if (connection) connection.release();
  }
}

module.exports = {
  pool,
  executeQuery
};
