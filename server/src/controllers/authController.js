const crypto = require('crypto');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../middleware/auth');
const { logActivity } = require('../utils/logger');
const { createNotification } = require('../utils/notify');
const env = require('../config/env');

const parseSkills = (skills) => {
  if (Array.isArray(skills)) return skills.map((s) => String(s).trim()).filter(Boolean);
  if (typeof skills === 'string') {
    return skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
};

const register = asyncHandler(async (req, res) => {
  const { fullName, email, phone, password, organization, skills } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An account with this email address already exists.');
  }

  // SECURITY: Never allow public registration to assign ADMIN role.
  const user = await User.create({
    fullName,
    email: email.toLowerCase(),
    phone,
    password,
    role: 'USER',
    organization: organization || '',
    skills: parseSkills(skills),
  });

  const token = signToken(user);

  await Promise.all([
    logActivity({
      actor: user._id,
      actorRole: 'USER',
      action: 'USER_REGISTERED',
      entityType: 'User',
      entityId: user._id,
      description: `${user.fullName} created a new account.`,
      ipAddress: req.ip,
    }),
    createNotification({
      user: user._id,
      title: 'Welcome to Eventora!',
      message:
        'Your account is ready. Explore upcoming events, register your seat, or apply as a volunteer.',
      type: 'system',
      link: '/events',
    }),
  ]);

  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    data: { token, user },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact an administrator.');
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user);

  await logActivity({
    actor: user._id,
    actorRole: user.role,
    action: 'USER_LOGIN',
    entityType: 'User',
    entityId: user._id,
    description: `${user.fullName} logged in.`,
    ipAddress: req.ip,
  });

  const safeUser = user.toJSON();

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: { token, user: safeUser },
  });
});

const logout = asyncHandler(async (req, res) => {
  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'USER_LOGOUT',
    entityType: 'User',
    entityId: req.user._id,
    description: `${req.user.fullName} logged out.`,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  let devResetToken = null;
  if (user) {
    const rawToken = crypto.randomBytes(24).toString('hex');
    const hashed = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.resetPasswordToken = hashed;
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    await logActivity({
      actor: user._id,
      actorRole: user.role,
      action: 'PASSWORD_RESET_REQUESTED',
      entityType: 'User',
      entityId: user._id,
      description: `Password reset requested for ${user.email}.`,
      ipAddress: req.ip,
    });

    if (env.NODE_ENV !== 'production') {
      devResetToken = rawToken;
    }
  }

  // Always return a generic message to avoid account enumeration
  res.status(200).json({
    success: true,
    message:
      'If an account exists with that email, a password reset token has been issued.',
    ...(devResetToken ? { data: { resetToken: devResetToken } } : {}),
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const hashed = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+password +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new ApiError(400, 'Reset token is invalid or has expired.');
  }

  user.password = password;
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  await user.save();

  await logActivity({
    actor: user._id,
    actorRole: user.role,
    action: 'PASSWORD_RESET_COMPLETED',
    entityType: 'User',
    entityId: user._id,
    description: `${user.fullName} completed a password reset.`,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: 'Your password has been updated. You can now log in.',
  });
});

module.exports = { register, login, logout, getMe, forgotPassword, resetPassword };
