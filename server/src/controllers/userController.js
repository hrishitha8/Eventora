const User = require('../models/User');
const Registration = require('../models/Registration');
const VolunteerApplication = require('../models/VolunteerApplication');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { escapeRegex } = require('../middleware/validate');
const { logActivity } = require('../utils/logger');

const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const [registrationCount, volunteerCount, attendedCount] = await Promise.all([
    Registration.countDocuments({ user: req.user._id }),
    VolunteerApplication.countDocuments({ user: req.user._id }),
    Registration.countDocuments({ user: req.user._id, participationStatus: 'Attended' }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      user,
      stats: { registrationCount, volunteerCount, attendedCount },
    },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['fullName', 'phone', 'organization', 'bio', 'skills', 'avatarUrl'];
  const updates = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      if (field === 'skills' && typeof req.body[field] === 'string') {
        updates.skills = req.body[field]
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      } else {
        updates[field] = req.body[field];
      }
    }
  });

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'PROFILE_UPDATED',
    entityType: 'User',
    entityId: req.user._id,
    description: `${user.fullName} updated their profile.`,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user },
  });
});

const listUsers = asyncHandler(async (req, res) => {
  const { search = '', role, isActive, page = 1, limit = 15, sort = '-createdAt' } = req.query;
  const filter = {};

  if (role && ['USER', 'ADMIN'].includes(role)) {
    filter.role = role;
  }
  if (isActive === 'true' || isActive === 'false') {
    filter.isActive = isActive === 'true';
  }
  if (search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ fullName: rx }, { email: rx }, { organization: rx }, { phone: rx }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 15));
  const allowedSorts = ['createdAt', '-createdAt', 'fullName', '-fullName', 'email', '-email'];
  const sortBy = allowedSorts.includes(sort) ? sort : '-createdAt';

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort(sortBy)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      users,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    },
  });
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const [registrations, volunteerApplications] = await Promise.all([
    Registration.find({ user: user._id }).populate('event', 'title eventDate category status'),
    VolunteerApplication.find({ user: user._id }).populate(
      'event',
      'title eventDate category status'
    ),
  ]);

  res.status(200).json({
    success: true,
    data: { user, registrations, volunteerApplications },
  });
});

const toggleUserStatus = asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) {
    throw new ApiError(404, 'User not found.');
  }
  if (target._id.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot deactivate your own admin account.');
  }

  target.isActive = typeof req.body.isActive === 'boolean' ? req.body.isActive : !target.isActive;
  await target.save();

  await logActivity({
    actor: req.user._id,
    actorRole: 'ADMIN',
    action: target.isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
    entityType: 'User',
    entityId: target._id,
    description: `${req.user.fullName} ${target.isActive ? 'activated' : 'deactivated'} ${target.email}.`,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: `User ${target.isActive ? 'activated' : 'deactivated'} successfully.`,
    data: { user: target },
  });
});

const submitContact = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  const admins = await User.find({ role: 'ADMIN' }).select('_id');
  const Notification = require('../models/Notification');

  await Promise.all([
    logActivity({
      actor: req.user ? req.user._id : null,
      actorRole: req.user ? req.user.role : 'SYSTEM',
      action: 'CONTACT_MESSAGE',
      entityType: 'Contact',
      description: `Contact inquiry from ${name} (${email}): ${subject}`,
      metadata: { name, email, subject, message },
      ipAddress: req.ip,
    }),
    ...admins.map((admin) =>
      Notification.create({
        user: admin._id,
        title: `New Contact Inquiry: ${subject}`,
        message: `${name} (${email}): ${message.slice(0, 200)}`,
        type: 'system',
        link: '/admin/dashboard',
      })
    ),
  ]);

  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out! Our team has received your message.',
  });
});

module.exports = {
  getProfile,
  updateProfile,
  listUsers,
  getUserById,
  toggleUserStatus,
  submitContact,
};
