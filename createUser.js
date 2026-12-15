
const express = require('express');
const router = express.Router();

const { createMember } = require('./userAuth');
const jwt = require('jsonwebtoken');

// ==========================================
// AUTHENTICATION MIDDLEWARE
// ==========================================
function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Access denied. Login required.'
        });
    }

    try {
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not configured');
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;

        next();

    } catch (error) {
        console.error('[AUTH ERROR]', error.message);

        return res.status(403).json({
            success: false,
            message: 'Invalid or expired token.'
        });
    }
}

// ==========================================
// ADMIN AUTHORIZATION MIDDLEWARE
// ==========================================
function requireAdmin(req, res, next) {

    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin privileges required.'
        });
    }

    next();
}

// ==========================================
// CREATE MEMBER / ADMIN ACCOUNT
// ==========================================
router.post(
    '/createMem',
    authenticateToken,
    requireAdmin,
    async (req, res) => {

        console.log('\n========== CREATE ACCOUNT REQUEST ==========');
        console.log('[INFO] Account registration endpoint activated');

        try {

            // Get data from frontend
            const { name, studentNo, pass, role } = req.body || {};

            // Debug received data (never log password)
            console.log('[INFO] Received account data:');
            console.log('Name:', name);
            console.log('Student Number:', studentNo);
            console.log('Role:', role);

            // Validate required fields
            if (!name || !studentNo || !pass || !role) {
                return res.status(400).json({
                    success: false,
                    message: 'Please complete all required fields.'
                });
            }

            // Validate data types
            if (
                typeof name !== 'string' ||
                typeof studentNo !== 'string' ||
                typeof pass !== 'string' ||
                typeof role !== 'string'
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid input format.'
                });
            }

            // Validate role
            const selectedRole = role.trim().toLowerCase();

            if (!['member', 'admin'].includes(selectedRole)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid account role. Choose member or admin.'
                });
            }

            // Validate name and student number
            if (
                name.trim().length === 0 ||
                studentNo.trim().length === 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Name and student number cannot be empty.'
                });
            }

            // Password validation
            if (pass.length < 8) {
                return res.status(400).json({
                    success: false,
                    message: 'Password must be at least 8 characters.'
                });
            }

            // CREATE ACCOUNT
            console.log('[INFO] Processing account registration...');

            const result = await createMember(
                name.trim(),
                studentNo.trim(),
                pass,
                selectedRole
            );

            // Check if creation failed
            if (!result.success) {
                console.log('[FAILED]', result.message);

                return res.status(409).json({
                    success: false,
                    message: result.message
                });
            }

            // SUCCESS
            console.log('[SUCCESS] ACCOUNT CREATED!');
            console.log('Name:', name.trim());
            console.log('Student Number:', studentNo.trim());
            console.log('Role:', selectedRole);
            console.log('User ID:', result.userId);
            console.log('===========================================\n');

            return res.status(201).json({
                success: true,
                message: `${selectedRole} account created successfully.`,
                userId: result.userId,
                role: selectedRole
            });

        } catch (error) {

            console.error('[SERVER ERROR] Create Account Error:', error);

            return res.status(500).json({
                success: false,
                message: 'Internal server error while creating account.'
            });
        }
    }
);

module.exports = router;
