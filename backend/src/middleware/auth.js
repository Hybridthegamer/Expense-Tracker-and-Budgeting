const jwt = require('jsonwebtoken');
const { User, Session } = require('../models');

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
        data: null,
      });
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token.',
        data: null,
      });
    }

    const session = await Session.findOne({
      where: { token, user_id: decoded.id },
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        message: 'Session not found. Please log in again.',
        data: null,
      });
    }

    if (new Date() > new Date(session.expires_at)) {
      await session.destroy();
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please log in again.',
        data: null,
      });
    }

    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password_hash'] },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found.',
        data: null,
      });
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error during authentication.',
      data: null,
    });
  }
};

const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.',
      data: null,
    });
  }
  next();
};

module.exports = { protect, adminOnly };
