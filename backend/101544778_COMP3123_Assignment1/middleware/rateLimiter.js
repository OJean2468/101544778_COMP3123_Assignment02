const rateLimit = require('express-rate-limit');

const signupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { status: false, message: 'Too many signup attempts, please try again later' },
  standardHeaders: false,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return req.ip || req.connection.remoteAddress;
  },
  handler: (req, res) => {
    res.status(429).json({
      status: false,
      message: 'Too many signup attempts, please try again later'
    });
  }
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { status: false, message: 'Too many login attempts, please try again later' },
  standardHeaders: false,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return req.ip || req.connection.remoteAddress;
  },
  handler: (req, res) => {
    res.status(429).json({
      status: false,
      message: 'Too many login attempts, please try again later'
    });
  }
});

module.exports = {
  signupLimiter,
  loginLimiter
};
