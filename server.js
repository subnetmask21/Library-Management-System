
// ==========================================
// 1. IMPORT MODULES
// ==========================================

const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const fs = require('fs');
const crypto = require('crypto');

dotenv.config();

// ==========================================
// 2. INITIALIZE EXPRESS
// ==========================================

const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// 3. IMPORT DATABASE AND AUTHENTICATION
// ==========================================

const db = require('./db');

const {
    authenticateUser,
    createMember
} = require('./userAuth');

// ==========================================
// 4. CHECK JWT SECRET
// ==========================================

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing from your .env file.');
}

// ==========================================
// 5. GLOBAL MIDDLEWARE
// ==========================================

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));

// Request logger
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// ==========================================
// 6. STATIC FILES
// ==========================================

app.use('/login', express.static(path.join(__dirname, 'login')));

app.use('/admin', express.static(path.join(__dirname, 'admin')));

app.use('/member', express.static(path.join(__dirname, 'member')));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ==========================================
// 7. PAGE ROUTES
// ==========================================

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'login', 'index.html'));
});

app.get('/login/index.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'login', 'index.html'));
});

app.get('/admin.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'admin.html'));
});

app.get('/member/member.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'member', 'member.html'));
});

// ==========================================
// 8. JWT AUTHENTICATION MIDDLEWARE
// ==========================================

function authenticateToken(req, res, next) {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: 'Access denied. Login required.'
        });
    }

    const token = authHeader.split(' ')[1];

    try {

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token.'
        });
    }
}

// ==========================================
// 9. ROLE AUTHORIZATION
// ==========================================

function requireAdmin(req, res, next) {

    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin only.'
        });
    }

    next();
}

function requireMember(req, res, next) {

    if (!req.user || req.user.role !== 'member') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Members only.'
        });
    }

    next();
}

// ==========================================
// 10. LOGIN API
// PUBLIC ROUTE - DO NOT PROTECT WITH JWT
// ==========================================

app.post('/api/login', async (req, res) => {

    try {

        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please enter your student number and password.'
            });
        }

        const result = await authenticateUser(
            username.trim(),
            password
        );

        if (!result || !result.success || !result.user) {
            return res.status(401).json({
                success: false,
                message: result?.message || 'Invalid login credentials.'
            });
        }

        const user = result.user;

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1h'
            }
        );

        const redirect =
            user.role === 'admin'
                ? '/admin.html'
                : '/member/member.html';

        return res.status(200).json({
            success: true,
            message: 'Login successful.',
            access_token: token,
            user: user,
            redirect: redirect
        });

    } catch (error) {

        console.error('Login Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Server error during login.'
        });
    }
});

// ==========================================
// 11. ADMIN - REGISTER MEMBER
// ==========================================

app.post(
    '/api/createMem',
    authenticateToken,
    requireAdmin,
    async (req, res) => {

        try {

            const { name, studentNo, pass, role } = req.body;

            if (!name || !studentNo || !pass || !role) {
                return res.status(400).json({
                    success: false,
                    message: 'Please complete all required fields.'
                });
            }

            if (!['member', 'admin'].includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid user role.'
                });
            }

            if (pass.length < 8) {
                return res.status(400).json({
                    success: false,
                    message: 'Password must be at least 8 characters.'
                });
            }

            const result = await createMember(
                name.trim(),
                studentNo.trim(),
                pass,
                role
            );

            if (!result.success) {
                return res.status(409).json({
                    success: false,
                    message: result.message || 'Unable to register user.'
                });
            }

            return res.status(201).json({
                success: true,
                message: 'User registered successfully.'
            });

        } catch (error) {

            console.error('Create Member Error:', error);

            return res.status(500).json({
                success: false,
                message: 'Unable to register user. Check whether the student number already exists.'
            });
        }
    }
);

app.get(
    '/api/admin/accounts',
    authenticateToken,
    requireAdmin,
    (req, res) => {

        try {

            const accounts = db.prepare(`
                SELECT id, name, student_no, role
                FROM users
                ORDER BY name COLLATE NOCASE ASC
            `).all();

            return res.status(200).json({
                success: true,
                accounts
            });

        } catch (error) {

            console.error('Get Accounts Error:', error);

            return res.status(500).json({
                success: false,
                message: 'Unable to retrieve accounts.'
            });
        }
    }
);

app.get(
    '/api/admin/borrowings',
    authenticateToken,
    requireAdmin,
    (req, res) => {

        try {

            const borrowings = db.prepare(`
                SELECT
                    borrowings.id,
                    borrowings.status,
                    borrowings.requested_at,
                    users.name AS member_name,
                    users.student_no,
                    books.title,
                    books.author
                FROM borrowings
                INNER JOIN users
                    ON borrowings.user_id = users.id
                INNER JOIN books
                    ON borrowings.book_id = books.id
                ORDER BY borrowings.requested_at DESC
            `).all();

            return res.status(200).json({
                success: true,
                borrowings
            });

        } catch (error) {

            console.error('Get Borrowings Error:', error);

            return res.status(500).json({
                success: false,
                message: 'Unable to retrieve borrowing records.'
            });
        }
    }
);

app.post(
    '/api/admin/borrowings/:borrowingId/pickup',
    authenticateToken,
    requireAdmin,
    (req, res) => {

        try {

            const borrowingId = Number(req.params.borrowingId);

            if (!Number.isInteger(borrowingId) || borrowingId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid borrowing record ID.'
                });
            }

            const result = db.prepare(`
                UPDATE borrowings
                SET status = 'borrowed'
                WHERE id = ?
                AND status = 'pending_pickup'
            `).run(borrowingId);

            if (result.changes === 0) {
                const borrowing = db.prepare(`
                    SELECT status
                    FROM borrowings
                    WHERE id = ?
                `).get(borrowingId);

                return res.status(borrowing ? 409 : 404).json({
                    success: false,
                    message: borrowing
                        ? 'This borrowing record is no longer awaiting pickup.'
                        : 'Borrowing record not found.'
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Book pickup confirmed.'
            });

        } catch (error) {

            console.error('Confirm Book Pickup Error:', error);

            return res.status(500).json({
                success: false,
                message: 'Unable to confirm book pickup.'
            });
        }
    }
);

// ==========================================
// 12. MULTER - BOOK COVER UPLOAD
// ==========================================

const uploadDirectory = path.join(
    __dirname,
    'uploads',
    'book-covers'
);

fs.mkdirSync(uploadDirectory, {
    recursive: true
});

const storage = multer.diskStorage({

    destination: (req, file, callback) => {
        callback(null, uploadDirectory);
    },

    filename: (req, file, callback) => {

        const extension = path.extname(file.originalname).toLowerCase();

        const filename =
            `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${extension}`;

        callback(null, filename);
    }
});

const upload = multer({

    storage: storage,

    limits: {
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: (req, file, callback) => {

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (allowedTypes.includes(file.mimetype)) {
            callback(null, true);
        } else {
            callback(new Error('Only JPG, PNG, and WEBP images are allowed.'));
        }
    }
});

// ==========================================
// 13. ADMIN - ADD BOOK
// ==========================================

app.post(
    '/api/books',
    authenticateToken,
    requireAdmin,
    upload.single('coverImage'),
    (req, res) => {

        try {

            const {
                bookCode,
                isbn,
                title,
                author,
                publisher,
                publicationYear,
                category,
                edition,
                language,
                quantity,
                shelfLocation,
                description
            } = req.body;

            if (!bookCode || !title || !author || quantity === undefined) {

                if (req.file) {
                    fs.unlinkSync(req.file.path);
                }

                return res.status(400).json({
                    success: false,
                    message: 'Book code, title, author, and quantity are required.'
                });
            }

            const parsedQuantity = Number(quantity);

            if (!Number.isInteger(parsedQuantity) || parsedQuantity < 0) {

                if (req.file) {
                    fs.unlinkSync(req.file.path);
                }

                return res.status(400).json({
                    success: false,
                    message: 'Quantity must be a non-negative whole number.'
                });
            }

            let parsedYear = null;

            if (publicationYear) {

                parsedYear = Number(publicationYear);

                if (
                    !Number.isInteger(parsedYear) ||
                    parsedYear < 1000 ||
                    parsedYear > 9999
                ) {

                    if (req.file) {
                        fs.unlinkSync(req.file.path);
                    }

                    return res.status(400).json({
                        success: false,
                        message: 'Enter a valid publication year.'
                    });
                }
            }

            const coverImage = req.file
                ? `/uploads/book-covers/${req.file.filename}`
                : null;

            const result = db.prepare(`
                INSERT INTO books (
                    book_code,
                    isbn,
                    title,
                    author,
                    publisher,
                    publication_year,
                    category,
                    edition,
                    language,
                    quantity,
                    shelf_location,
                    description,
                    cover_image
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
                bookCode.trim(),
                isbn?.trim() || null,
                title.trim(),
                author.trim(),
                publisher?.trim() || null,
                parsedYear,
                category?.trim() || null,
                edition?.trim() || null,
                language?.trim() || null,
                parsedQuantity,
                shelfLocation?.trim() || null,
                description?.trim() || null,
                coverImage
            );

            return res.status(201).json({
                success: true,
                message: 'Book added successfully.',
                bookId: result.lastInsertRowid
            });

        } catch (error) {

            console.error('Add Book Error:', error);

            if (req.file && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }

            if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
                return res.status(409).json({
                    success: false,
                    message: 'Book code or ISBN already exists.'
                });
            }

            return res.status(500).json({
                success: false,
                message: 'Unable to add book.'
            });
        }
    }
);

// ==========================================
// 14. ADMIN - GET ALL BOOKS
// ==========================================

app.get(
    '/api/books',
    authenticateToken,
    requireAdmin,
    (req, res) => {

        try {

            const books = db.prepare(`
                SELECT *
                FROM books
                ORDER BY id DESC
            `).all();

            return res.status(200).json({
                success: true,
                books
            });

        } catch (error) {

            console.error('Get Books Error:', error);

            return res.status(500).json({
                success: false,
                message: 'Unable to retrieve books.'
            });
        }
    }
);

// ==========================================
// 15. ADMIN - DASHBOARD STATISTICS
// ==========================================

app.get(
    '/api/admin/dashboard',
    authenticateToken,
    requireAdmin,
    (req, res) => {

        try {

            const statistics = db.prepare(`
                SELECT
                    COUNT(*) AS totalTitles,
                    COALESCE(SUM(quantity), 0) AS totalCopies
                FROM books
            `).get();

            return res.status(200).json({
                success: true,
                statistics
            });

        } catch (error) {

            console.error('Dashboard Error:', error);

            return res.status(500).json({
                success: false,
                message: 'Unable to load dashboard statistics.'
            });
        }
    }
);

// ==========================================
// 16. MEMBER - GET AVAILABLE BOOKS
// ==========================================

app.get(
    '/api/member/books',
    authenticateToken,
    requireMember,
    (req, res) => {

        try {

            const books = db.prepare(`
                SELECT *
                FROM books
                WHERE quantity > 0
                ORDER BY title ASC
            `).all();

            return res.status(200).json({
                success: true,
                books
            });

        } catch (error) {

            console.error('Member Books Error:', error);

            return res.status(500).json({
                success: false,
                message: 'Unable to load available books.'
            });
        }
    }
);

// ==========================================
// 17. MEMBER - BORROW BOOK
// ==========================================

app.post(
    '/api/member/borrow/:bookId',
    authenticateToken,
    requireMember,
    (req, res) => {

        try {

            const bookId = Number(req.params.bookId);
            const userId = req.user.id;

            if (!Number.isInteger(bookId) || bookId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid book ID.'
                });
            }

            const borrowTransaction = db.transaction(() => {

                const book = db.prepare(`
                    SELECT id, title, quantity
                    FROM books
                    WHERE id = ?
                `).get(bookId);

                if (!book) {
                    const error = new Error('Book not found.');
                    error.status = 404;
                    throw error;
                }

                if (book.quantity <= 0) {
                    const error = new Error('This book is unavailable.');
                    error.status = 409;
                    throw error;
                }

                const existing = db.prepare(`
                    SELECT id
                    FROM borrowings
                    WHERE user_id = ?
                    AND book_id = ?
                    AND status IN ('pending_pickup', 'borrowed')
                `).get(userId, bookId);

                if (existing) {
                    const error = new Error(
                        'You already have an active request for this book.'
                    );

                    error.status = 409;
                    throw error;
                }

                const updated = db.prepare(`
                    UPDATE books
                    SET quantity = quantity - 1
                    WHERE id = ?
                    AND quantity > 0
                `).run(bookId);

                if (updated.changes !== 1) {
                    const error = new Error(
                        'This book is no longer available.'
                    );

                    error.status = 409;
                    throw error;
                }

                const borrowing = db.prepare(`
                    INSERT INTO borrowings (
                        user_id,
                        book_id,
                        status
                    )
                    VALUES (?, ?, 'pending_pickup')
                `).run(userId, bookId);

                return {
                    borrowingId: borrowing.lastInsertRowid,
                    title: book.title
                };
            });

            const result = borrowTransaction();

            return res.status(201).json({
                success: true,
                message:
                    `Borrow request successful for "${result.title}"! ` +
                    'Please pick up your book at the counter.',
                borrowingId: result.borrowingId
            });

        } catch (error) {

            console.error('Borrow Book Error:', error);

            return res.status(error.status || 500).json({
                success: false,
                message: error.status
                    ? error.message
                    : 'Unable to process borrowing request.'
            });
        }
    }
);

// ==========================================
// 18. MEMBER - GET BORROWING RECORDS
// ==========================================

app.get(
    '/api/member/borrowings',
    authenticateToken,
    requireMember,
    (req, res) => {

        try {

            const userId = req.user.id;

            const borrowings = db.prepare(`
                SELECT
                    borrowings.id,
                    borrowings.status,
                    borrowings.requested_at,

                    books.id AS book_id,
                    books.title,
                    books.author,
                    books.isbn,
                    books.cover_image

                FROM borrowings

                INNER JOIN books
                    ON borrowings.book_id = books.id

                WHERE borrowings.user_id = ?

                ORDER BY borrowings.requested_at DESC
            `).all(userId);

            return res.status(200).json({
                success: true,
                borrowings
            });

        } catch (error) {

            console.error('Member Borrowings Error:', error);

            return res.status(500).json({
                success: false,
                message: 'Unable to load borrowing records.'
            });
        }
    }
);

// ==========================================
// 19. MULTER / GENERAL ERROR HANDLER
// ==========================================

app.use((error, req, res, next) => {

    console.error('Server Error:', error);

    if (error instanceof multer.MulterError) {

        return res.status(400).json({
            success: false,
            message: error.code === 'LIMIT_FILE_SIZE'
                ? 'Book cover must not exceed 5 MB.'
                : error.message
        });
    }

    if (error.message && error.message.includes('Only JPG')) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    return res.status(500).json({
        success: false,
        message: 'An unexpected server error occurred.'
    });
});

// ==========================================
// 20. START SERVER
// ==========================================

app.listen(PORT, '0.0.0.0', () => {

    console.log('================================');
    console.log('LIBRARY MANAGEMENT SYSTEM');
    console.log(`Server running on port ${PORT}`);
    console.log('================================');

});
