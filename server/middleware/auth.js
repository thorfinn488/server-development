// ...existing code...
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = function (req, res, next) {
    // Accept token from Authorization header "Bearer <token>" or from query/body
    const authHeader = req.header('Authorization') || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() :
                  req.body?.token || req.query?.token;

    if (!token) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
        req.userId = decoded.userId || decoded.id || decoded._id;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Token is not valid' });
    }
}

const authorize = (...allowedRoles) => {
    return async (req, res, next) => {
        try {
            if (!req.userId) return res.status(401).json({ message: 'Not authenticated' });

            const user = await User.findById(req.userId).select('role');
            if (!user) return res.status(401).json({ message: 'User not found' });

            if (allowedRoles.length && !allowedRoles.includes(user.role)) {
                return res.status(403).json({ message: 'Forbidden' });
            }

            req.user = user;
            next();
        } catch (err) {
            console.error(err);
            return res.status(500).json({ message: 'Server error' });
        }
    };
};

module.exports = { auth, authorize };
// ...existing code...
