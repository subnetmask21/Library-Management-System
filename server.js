
const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Import authentication functions
const { authenticateUser } = require('./userAuth');

// Import member creation routes
const createUserRoutes = require('./createUser');

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
    console.log(`[REQUEST] ${req.method} ${req.url}`);
    next();
});

// Check JWT secret
if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing from your .env file');
}

// ==========================================
// STATIC FILES
// ==========================================

app.use('/login', express.static(path.join(__dirname, 'login')));
app.use('/admin', express.static(path.join(__dirname, 'admin')));
app.use('/member', express.static(path.join(__dirname, 'member')));

// ==========================================
// PUBLIC PAGES
// ==========================================

// Login page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'login', 'index.html'));
});

// Allow direct access to login page
app.get('/login/index.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'login', 'index.html'));
});

// Admin page
// This page is a frontend shell. Protect its DATA/API routes
// with JWT authentication, not with a Bearer-token page request.
app.get('/admin.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'admin.html'));
});

// Member page
app.get('/member/member.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'member', 'member.html'));
});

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
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        return res.status(403).json({
            success: false,
            message: 'Invalid or expired token.'
        });
    }
}

// Admin authorization middleware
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
// PUBLIC LOGIN API
// IMPORTANT: DO NOT ADD authenticateToken HERE
// ==========================================

app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body || {};

        if (
            typeof username !== 'string' ||
            typeof password !== 'string' ||
            !username.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Student number and password are required.'
            });
        }

        const result = await authenticateUser(
            username.trim(),
            password
        );

        if (!result || !result.success || !result.user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid student number or password.'
            });
        }

        if (!['admin', 'member'].includes(result.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Invalid account role.'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: result.user.id,
                role: result.user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        // Send token and redirect destination to frontend
        return res.status(200).json({
            success: true,
            message: 'Login successful',
            access_token: token,
            user: result.user,
            redirect: result.user.role === 'admin'
                ? '/admin.html'
                : '/member/member.html'
        });

    } catch (error) {
        console.error('[LOGIN ERROR]', error);

        return res.status(500).json({
            success: false,
            message: 'Internal server error.'
        });
    }
});

// ==========================================
// PROTECTED ADMIN API
// ==========================================

app.get(
    '/api/admin/dashboard',
    authenticateToken,
    requireAdmin,
    (req, res) => {
        res.status(200).json({
            success: true,
            message: 'Welcome to the Admin Dashboard!',
            user: req.user
        });
    }
);

// ==========================================
// MEMBER CREATION ROUTES
// ==========================================

// Keep authentication and admin authorization
// inside createUser.js on its protected routes.
app.use('/api', createUserRoutes);

// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
