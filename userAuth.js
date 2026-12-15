
const db = require('./db');
const bcrypt = require('bcryptjs');

// ==========================================
// CREATE MEMBER / ADMIN ACCOUNT
// ==========================================

async function createMember(name, studentNo, password, role) {

    const existingUser = db.prepare(
        'SELECT id FROM users WHERE student_no = ?'
    ).get(studentNo);

    if (existingUser) {
        return {
            success: false,
            message: 'Student number already registered'
        };
    }

    if (!['member', 'admin'].includes(role)) {
        return {
            success: false,
            message: 'Invalid account role'
        };
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = db.prepare(`
        INSERT INTO users (name, student_no, password_hash, role)
        VALUES (?, ?, ?, ?)
    `).run(name, studentNo, passwordHash, role);

    return {
        success: true,
        message: 'Account created successfully',
        userId: result.lastInsertRowid
    };
}

// ==========================================
// AUTHENTICATE USER
// ==========================================

async function authenticateUser(studentNo, password) {

    // Find user in database
    const user = db.prepare(`
        SELECT id, name, student_no, password_hash, role
        FROM users
        WHERE student_no = ?
    `).get(studentNo);

    // Check if user exists
    if (!user) {
        return {
            success: false,
            message: 'Invalid student number or password'
        };
    }

    // Compare entered password with hashed password
    const passwordMatch = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!passwordMatch) {
        return {
            success: false,
            message: 'Invalid student number or password'
        };
    }

    // Check account role
    if (!['member', 'admin'].includes(user.role)) {
        return {
            success: false,
            message: 'Invalid account role'
        };
    }

    // Successful authentication
    return {
        success: true,
        message: 'Login successful',
        user: {
            id: user.id,
            name: user.name,
            studentNo: user.student_no,
            role: user.role
        }
    };
}

// ==========================================
// EXPORT FUNCTIONS
// ==========================================

module.exports = {
    createMember,
    authenticateUser
};
