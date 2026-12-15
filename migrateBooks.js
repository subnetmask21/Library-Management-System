
const db = require('./db');

const columns = [
    ['book_code', 'TEXT'],
    ['isbn', 'TEXT'],
    ['publisher', 'TEXT'],
    ['publication_year', 'INTEGER'],
    ['category', 'TEXT'],
    ['edition', 'TEXT'],
    ['language', 'TEXT'],
    ['shelf_location', 'TEXT'],
    ['description', 'TEXT'],
    ['cover_image', 'TEXT']
];

try {
    const existingColumns = db.prepare(
        'PRAGMA table_info(books)'
    ).all();

    const existingNames = existingColumns.map(column => column.name);

    for (const [name, type] of columns) {
        if (!existingNames.includes(name)) {
            db.exec(`ALTER TABLE books ADD COLUMN ${name} ${type}`);
            console.log(`Added column: ${name}`);
        }
    }

    db.exec(`
        CREATE UNIQUE INDEX IF NOT EXISTS idx_books_book_code
        ON books(book_code)
    `);

    db.exec(`
        CREATE UNIQUE INDEX IF NOT EXISTS idx_books_isbn
        ON books(isbn)
    `);

    console.log('Books database migration completed!');

} catch (error) {
    console.error('Migration error:', error);
} finally {
    db.close();
}
