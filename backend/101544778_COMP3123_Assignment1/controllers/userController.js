const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { logger, sanitizeObject } = require('../utils/logger');

// Helper function to generate JWT
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, username: user.username, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
};

// 1. POST /api/v1/user/signup (Status: 201)
exports.signup = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      logger.warn('Signup validation failed', { errors: errors.array() });
      return res.status(400).json({
        status: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { username, email } = req.body;

    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username }]
    });

    if (existingUser) {
      logger.info('Signup attempt with existing username/email', { username, email });
      return res.status(409).json({
        status: false,
        message: 'Username or email already exists'
      });
    }

    const newUser = await User.create({
      username,
      email,
      password: req.body.password
    });

    logger.info('User signup successful', { userId: newUser._id, username, email });

    return res.status(201).json({
      message: 'User created successfully.',
      user_id: newUser._id,
      user: newUser
    });
  } catch (error) {
    logger.error('Signup error', { error: error.message });
    return res.status(500).json({
      status: false,
      message: error.message || 'Server error during signup'
    });
  }
};

// 2. POST /api/v1/user/login (Status: 200)
exports.login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      logger.warn('Login validation failed', { errors: errors.array() });
      return res.status(400).json({
        status: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { username, email } = req.body;
    const identifier = email || username;

    const user = await User.findOne({
      $or: [
        { email: identifier ? identifier.toLowerCase() : null },
        { username: identifier }
      ]
    }).select('+password');

    if (!user) {
      logger.warn('Login attempt with non-existent user', { identifier });
      return res.status(401).json({
        status: false,
        message: 'Invalid Username/Email and password'
      });
    }

    const isPasswordMatch = await user.comparePassword(req.body.password);
    if (!isPasswordMatch) {
      logger.warn('Login attempt with incorrect password', { identifier });
      return res.status(401).json({
        status: false,
        message: 'Invalid Username/Email and password'
      });
    }

    const token = generateToken(user);
    logger.info('User login successful', { userId: user._id, username: user.username, email: user.email });

    return res.status(200).json({
      message: 'Login successful.',
      jwt_token: token
    });
  } catch (error) {
    logger.error('Login error', { error: error.message });
    return res.status(500).json({
      status: false,
      message: error.message || 'Server error during login'
    });
  }
};