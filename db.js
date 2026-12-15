
const Database = require('better-sqlite3');
const path = require('path');

// Database file location
const dbPath = path.join(__dirname, 'library.db');

// Connect to database
const db = new Database(dbPath);

// Enable foreign key constraints
db.pragma('foreign_keys = ON');

console.log('SQLite database connected!');
console.log('Connected database:', db.name);

// Check existing tables
const tables = db.prepare(`
    SELECT name
    FROM sqlite_master
    WHERE type = 'table'
`).all();

console.log('Existing tables:', tables);

module.exports = db;
