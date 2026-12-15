
const db = require('./db');

try {
    db.exec(`
        CREATE TABLE IF NOT EXISTS borrowings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,

            user_id INTEGER NOT NULL,
            book_id INTEGER NOT NULL,

            status TEXT NOT NULL DEFAULT 'pending_pickup',

            requested_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (user_id)
                REFERENCES users(id),

            FOREIGN KEY (book_id)
                REFERENCES books(id)
        );
    `);

    // Prevent a member from having multiple active
    // requests for the same book.
    db.exec(`
        CREATE UNIQUE INDEX IF NOT EXISTS
        idx_active_member_book
        ON borrowings(user_id, book_id)
        WHERE status IN ('pending_pickup', 'borrowed');
    `);

    console.log('Borrowings table created successfully!');

    console.table(
        db.prepare(`
            PRAGMA table_info(borrowings)
        `).all()
    );

} catch (error) {
    console.error('Borrowings migration failed:', error);
} finally {
    db.close();
}
