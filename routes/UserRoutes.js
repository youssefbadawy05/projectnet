const express = require('express');
const { retrieveAllUsers } = require('../controllers/userController.js');
const { signUp, verifyAdmin } = require('../controllers/authController.js');

const userRouter = express.Router();

userRouter.get('/', verifyAdmin, retrieveAllUsers);

userRouter.post('/signup', signUp);

module.exports = userRouter;