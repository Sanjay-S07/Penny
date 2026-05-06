const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');

const signToken = (id) => jwt.sign(
  { id },
  process.env.JWT_SECRET || 'dev-secret-change-in-production',
  { expiresIn: '30d' }
);

// POST /auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    const user = await User.create({ email, password });
    const token = signToken(user._id);

    res.status(201).json({ token, user: { id: user._id, email: user.email } });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = signToken(user._id);
    res.json({ token, user: { id: user._id, email: user.email, dailyLimit: user.dailyLimit } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /auth/limit — update daily spending limit
router.patch('/limit', requireAuth, async (req, res) => {
  try {
    const { dailyLimit } = req.body;
    const user = await User.findByIdAndUpdate(
      req.userId,
      { dailyLimit: dailyLimit || null },
      { new: true }
    );
    res.json({ dailyLimit: user.dailyLimit });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /auth/me
router.get('/me', requireAuth, async (req, res) => {
  res.json({ user: { id: req.user._id, email: req.user.email, dailyLimit: req.user.dailyLimit } });
});

module.exports = router;
