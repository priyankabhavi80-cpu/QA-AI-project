// =============================================================
// db.js — MySQL Database Connection Pool
// =============================================================
// Uses mysql2/promise for async/await support.
// Connection pool reuses connections efficiently.
// =============================================================

const mysql = require('mysql2/promise');

// Create a connection pool (better than single connections)
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'root',
  database: 'ai_demo',
  waitForConnections: true,
  connectionLimit: 10,    // Max simultaneous connections
  queueLimit: 0           // Unlimited queue
});

// Quick test: verify connection works on startup
pool.getConnection()
  .then(conn => {
    console.log('✅ MySQL connected to "ai_demo" database');
    conn.release();
  })
  .catch(err => {
    console.error('❌ MySQL connection failed:', err.message);
    console.error('   Make sure MySQL is running and "ai_demo" database exists.');
    console.error('   Run: mysql -u root -p < setup.sql');
  });

module.exports = pool;
