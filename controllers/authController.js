const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { db } = require('../db.js');
const { logAuthEvent } = require('../utils/logger');

const signToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || 'devsecret', { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
};

const signUp = (req, res) => {
  const email = req.body.email;
  const password = req.body.password;
  const role = 'admin';

  if (!email || !password) {
    return res.status(400).send('Please provide email and password.');
  }

  bcrypt.hash(password, 10, (err, hashedPassword) => {
    if (err) {
      console.error(err);
      logAuthEvent({ event: 'signup_error', email, ip: req.ip, success: false, details: err.message });
      return res.status(500).send('Error hashing password.');
    }

    const query = `INSERT INTO USER (EMAIL, ROLE, PASSWORD) VALUES (?, ?, ?)`;
    db.run(query, [email, role, hashedPassword], function (err) {
      if (err) {
        if (err.message && err.message.includes('UNIQUE constraint')) {
          logAuthEvent({ event: 'signup_duplicate', email, ip: req.ip, success: false });
          return res.status(400).send('Email already exists.');
        }
        console.error(err);
        logAuthEvent({ event: 'signup_error', email, ip: req.ip, success: false, details: err.message });
        return res.status(500).send('Database error.');
      }

      const newId = this.lastID;
      const token = signToken(newId, role);

      const cookieOptions = {
        httpOnly: true,
        sameSite: 'Strict',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000,
      };
      res.cookie('jwt', token, cookieOptions);

      logAuthEvent({ event: 'signup_success', email, ip: req.ip, success: true });

      return res.status(201).json({
        status: 'success',
        message: 'Registration successful',
        user: { id: newId, email, role },
        token,
      });
    });
  });
};

const login = (req, res) => {
  const email = req.body.email;
  const password = req.body.password;

  if (!email || !password) {
    return res.status(400).send('Please provide email and password.');
  }

  const query = `SELECT * FROM USER WHERE EMAIL = ?`;

  db.get(query, [email], (err, row) => {
    if (err) {
      console.log(err);
      return res.status(500).send('Database error');
    }

    if (!row) {
      return res.status(401).send('Invalid credentials');
    }

    bcrypt.compare(password, row.PASSWORD, (err, isMatch) => {
      if (err) {
        console.error(err);
        return res.status(500).send('Error verifying password.');
      }
      if (!isMatch) {
        logAuthEvent({ event: 'login_failed', email, ip: req.ip, success: false });
        return res.status(401).send('Invalid credentials');
      }

      const token = signToken(row.ID, row.ROLE);

      const cookieOptions = {
        httpOnly: true,
        sameSite: 'Strict',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000,
      };
      res.cookie('jwt', token, cookieOptions);

      logAuthEvent({ event: 'login_success', email, ip: req.ip, success: true });

      return res.status(200).json({
        message: 'Login successful',
        user: {
          id: row.ID,
          email: row.EMAIL,
          role: row.ROLE,
        },
        token,
      });
    });
  });
};

const verifyToken = (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies && req.cookies.jwt) {
    token = req.cookies.jwt;
  }

  if (!token) {
    return res.status(403).send('Access denied: Token missing or malformed');
  }

  jwt.verify(token, process.env.JWT_SECRET || 'devsecret', (err, decoded) => {
    if (err) {
      return res.status(403).send('Invalid or expired token');
    }

    req.user = { id: decoded.id, role: decoded.role };
    next();
  });
};

const verifyAdmin = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).send('Access denied: Admins only');
    }
    next();
  });
};

const getMe = (req, res) => {
  const userId = req.user && req.user.id;
  if (!userId) return res.status(401).send('Unauthorized');

  const query = `SELECT ID, EMAIL, ROLE FROM USER WHERE ID = ?`;
  db.get(query, [userId], (err, row) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Database error');
    }
    if (!row) return res.status(404).send('User not found');
    return res.status(200).json({ user: row });
  });
};

const logout = (req, res) => {
  const email = req.user && req.user.email;
  res.clearCookie('jwt');
  logAuthEvent({ event: 'logout', email, ip: req.ip, success: true });
  return res.status(200).json({ message: 'Logged out' });
};

module.exports = { signUp, login, verifyToken, verifyAdmin, getMe, logout };
