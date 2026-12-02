const express = require('express');
const userController = require('../controllers/userController');
const { validateSignup, validateLogin } = require('../validators/validator');
const { signupLimiter, loginLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.post('/signup', signupLimiter, validateSignup, userController.signup);
router.post('/login', loginLimiter, validateLogin, userController.login);

module.exports = router;