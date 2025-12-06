const express = require('express');
const { validationResult } = require('express-validator');
const { signupValidation, loginValidation } = require('../validators');
const { signUp, login, verifyToken, getMe, logout } = require('../controllers/authController');

const authRouter = express.Router();

function handleValidation(req, res, next) {
	const errors = validationResult(req);
	if (!errors.isEmpty()) {
		return res.status(400).json({ errors: errors.array() });
	}
	next();
}

authRouter.post('/signup', signupValidation, handleValidation, signUp);

authRouter.post('/login', loginValidation, handleValidation, login);

authRouter.post('/logout', verifyToken, logout);
authRouter.get('/me', verifyToken, getMe);

module.exports = authRouter;