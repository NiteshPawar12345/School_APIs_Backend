const mysql = require('mysql2/promise');
require('dotenv').config();

// We create a pool and will optionally attempt to create the database if it's missing,
// but for simplicity in DB connection, we assume the DBNAME exists or we connect without DB_NAME initially
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const initializeDB = async () => {
    try {
        // Here we can attempt to create the 'schools' table if it doesn't exist
        const connection = await pool.getConnection();
        await connection.query(`
            CREATE TABLE IF NOT EXISTS schools (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                address VARCHAR(255) NOT NULL,
                latitude FLOAT NOT NULL,
                longitude FLOAT NOT NULL
            )
        `);
        connection.release();
        console.log('Database initialized successfully. Schools table is ready.');
    } catch (error) {
        console.error('Error initializing database:', error);
    }
};

module.exports = {
    pool,
    initializeDB
};
