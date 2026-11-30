const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { signAccessToken, signRefreshToken, hashToken } = require('../utils/tokens');

const publicUser = (u) => ({ _id: u._id, name: u.name, email: u.email, role: u.role });

// Issues a new token pair and stores the hash of the refresh token
const issueTokens = async (user) => {
  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);
  user.refreshToken = hashToken(refreshToken);
  await user.save({ validateBeforeSave: false });
  return { accessToken, refreshToken };
};

// POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) throw new AppError('Name, email and password are required', 400);

  // role is never taken from the request body: public sign-ups are always "user"
  const user = await User.create({ name, email, password });
  const tokens = await issueTokens(user);
  res.status(201).json({ user: publicUser(user), ...tokens });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError('Email and password are required', 400);

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw new AppError('Invalid email or password', 401);

  const tokens = await issueTokens(user);
  res.json({ user: publicUser(user), ...tokens });
});

// POST /api/auth/refresh  (refresh token rotation)
exports.refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new AppError('Refresh token required', 400);

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== hashToken(refreshToken)) {
    throw new AppError('Refresh token has been revoked', 401);
  }

  const tokens = await issueTokens(user);
  res.json({ user: publicUser(user), ...tokens });
});

// POST /api/auth/logout
exports.logout = asyncHandler(async (req, res) => {
  req.user.refreshToken = undefined;
  await req.user.save({ validateBeforeSave: false });
  res.json({ message: 'Logged out' });
});

// GET /api/auth/me
exports.me = (req, res) => res.json({ user: publicUser(req.user) });
