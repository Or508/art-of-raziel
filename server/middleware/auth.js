const path = require('path');
const jwt = require('jsonwebtoken');

// Root .env (same file server/config/db.js loads). Default dotenv looks in cwd.
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const JWT_SECRET = process.env.JWT_SECRET;
const Admin = require('../models/Admin');

if (process.env.NODE_ENV === 'production' && String(JWT_SECRET || '').length < 32) {
    throw new Error('Configuration error: JWT_SECRET must be at least 32 characters in production.');
}

if (!JWT_SECRET || !String(JWT_SECRET).trim()) {
    throw new Error(
        'Configuration error: JWT_SECRET is not set. Add JWT_SECRET to the root .env file before starting the server.'
    );
}

// Verify user token
const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1] || req.headers['x-auth-token'];
    
    if (!token) {
        return res.status(401).json({ 
            success: false, 
            message: 'No token provided. Access denied.' 
        });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ 
            success: false, 
            message: 'Invalid or expired token.' 
        });
    }
};

// Verify admin token. The admin must still exist and be active, so removing
// or deactivating an admin locks them out at once, not when the token expires.
const verifyAdmin = async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1] || req.headers['x-auth-token'];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'No token provided. Access denied.'
        });
    }

    let decoded;
    try {
        decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token.'
        });
    }

    if (decoded.role !== 'admin' && decoded.role !== 'super_admin') {
        return res.status(403).json({
            success: false,
            message: 'Admin access required.'
        });
    }

    try {
        const admin = await Admin.findById(decoded.id);
        if (!admin) {
            return res.status(401).json({
                success: false,
                message: 'Invalid or expired token.'
            });
        }
        req.admin = { ...decoded, role: admin.role };
        return next();
    } catch (error) {
        return next(error);
    }
};

// Generate JWT token
// Admin sessions last a day; customer sessions a week.
const generateToken = (payload) => {
    const isAdmin = payload.role === 'admin' || payload.role === 'super_admin';
    return jwt.sign(payload, JWT_SECRET, { algorithm: 'HS256', expiresIn: isAdmin ? '1d' : '7d' });
};

module.exports = {
    verifyToken,
    verifyAdmin,
    generateToken
};
