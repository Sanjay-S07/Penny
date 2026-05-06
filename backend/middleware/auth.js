const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Optional auth - allows guest mode
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const guestId = req.headers['x-guest-id'];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret-change-in-production');
      const user = await User.findById(decoded.id);
      if (user) {
        req.user = user;
        req.userId = user._id;
      }
    } else if (guestId) {
      req.guestId = guestId;
    }

    next();
  } catch (err) {
    // Token invalid but allow guest access
    const guestId = req.headers['x-guest-id'];
    if (guestId) req.guestId = guestId;
    next();
  }
};

const requireAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Authentication required' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret-change-in-production');
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ error: 'User not found' });

    req.user = user;
    req.userId = user._id;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

module.exports = { optionalAuth, requireAuth };
