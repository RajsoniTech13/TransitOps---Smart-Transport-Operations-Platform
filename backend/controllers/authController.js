const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { success, created } = require('../utils/helpers');
const { AppError } = require('../middleware/errorHandler');

/**
 * POST /api/auth/register
 * Only allow creating Fleet Manager or Safety Officer initially
 */
async function register(req, res, next) {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      throw new AppError('Email, password, and role are required.', 400);
    }

    const validRoles = ['Fleet Manager', 'Driver', 'Safety Officer', 'Financial Analyst'];
    if (!validRoles.includes(role)) {
      throw new AppError(`Invalid role. Must be one of: ${validRoles.join(', ')}`, 400);
    }

    // Check if email already exists
    const existing = await User.findByEmail(email);
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({ email, password_hash, role });

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    created(res, { user, token });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError('Email and password are required.', 400);
    }

    // Find user (include password_hash for comparison)
    const user = await User.findByEmail(email);
    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    // Return user without password_hash
    const { password_hash, ...userSafe } = user;
    success(res, { user: userSafe, token });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/auth/me
 * Return current authenticated user
 */
async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      throw new AppError('User not found.', 404);
    }
    success(res, { user });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, getMe };
