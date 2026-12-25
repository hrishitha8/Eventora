const Event = require('../models/Event');
const Registration = require('../models/Registration');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { escapeRegex } = require('../middleware/validate');
const {
  transitionRegistrationStatus,
  cancelOwnRegistration,
} = require('../services/seatService');
const { logActivity } = require('../utils/logger');
const { createNotification } = require('../utils/notify');

const createRegistration = asyncHandler(async (req, res) => {
  const { eventId, notes = '' } = req.body;

  const event = await Event.findById(eventId);
  if (!event || event.status !== 'Published') {
    throw new ApiError(404, 'Event is not available for registration.');
  }

  if (new Date(event.registrationDeadline) < new Date()) {
    throw new ApiError(400, 'The registration deadline for this event has passed.');
  }

  if (event.availableSeats < 1) {
    throw new ApiError(409, 'Sorry, this event is currently full.');
  }

  const existing = await Registration.findOne({ user: req.user._id, event: event._id });
  if (existing && existing.status !== 'Cancelled') {
    throw new ApiError(409, 'You have already registered for this event.');
  }

  let registration;
  if (existing && existing.status === 'Cancelled') {
    existing.status = 'Pending';
    existing.notes = notes;
    existing.reviewNote = '';
    existing.registeredAt = new Date();
    registration = await existing.save();
  } else {
    registration = await Registration.create({
      user: req.user._id,
      event: event._id,
      notes,
      status: 'Pending',
    });
  }

  await registration.populate('event', 'title category eventDate startTime endTime venue status');

  await Promise.all([
    logActivity({
      actor: req.user._id,
      actorRole: req.user.role,
      action: 'REGISTRATION_CREATED',
      entityType: 'Registration',
      entityId: registration._id,
      description: `${req.user.fullName} registered for "${event.title}".`,
      ipAddress: req.ip,
    }),
    createNotification({
      user: req.user._id,
      title: 'Registration Submitted',
      message: `Your registration for "${event.title}" is pending admin approval.`,
      type: 'registration_submitted',
      relatedEvent: event._id,
      link: '/dashboard/registrations',
    }),
  ]);

  res.status(201).json({
    success: true,
    message: 'Registration submitted successfully! Pending approval.',
    data: { registration },
  });
});

const getMyRegistrations = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = { user: req.user._id };
  if (status && ['Pending', 'Approved', 'Rejected', 'Cancelled'].includes(status)) {
    filter.status = status;
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));

  const [registrations, total] = await Promise.all([
    Registration.find(filter)
      .populate(
        'event',
        'title category eventDate startTime endTime venue imageUrl totalSeats availableSeats status organizer'
      )
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Registration.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      registrations,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    },
  });
});

const listAllRegistrations = asyncHandler(async (req, res) => {
  const { search = '', eventId, status, page = 1, limit = 15, sort = '-createdAt' } = req.query;
  const filter = {};

  if (eventId) filter.event = eventId;
  if (status && ['Pending', 'Approved', 'Rejected', 'Cancelled'].includes(status)) {
    filter.status = status;
  }

  if (search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    const matchedUsers = await User.find({
      $or: [{ fullName: rx }, { email: rx }],
    }).select('_id');
    filter.user = { $in: matchedUsers.map((u) => u._id) };
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 15));
  const allowedSorts = ['createdAt', '-createdAt', 'status', '-status'];
  const sortBy = allowedSorts.includes(sort) ? sort : '-createdAt';

  const [registrations, total] = await Promise.all([
    Registration.find(filter)
      .populate('user', 'fullName email phone organization')
      .populate('event', 'title category eventDate venue totalSeats availableSeats status')
      .populate('reviewedBy', 'fullName')
      .sort(sortBy)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Registration.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      registrations,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    },
  });
});

const updateRegistrationStatus = asyncHandler(async (req, res) => {
  const { status, participationStatus, reviewNote = '' } = req.body;
  let result;

  if (status) {
    result = await transitionRegistrationStatus({
      registrationId: req.params.id,
      newStatus: status,
      reviewNote,
      reviewerId: req.user._id,
    });
  } else {
    const registration = await Registration.findById(req.params.id);
    if (!registration) throw new ApiError(404, 'Registration not found.');
    result = { registration, oldStatus: registration.status, changed: false };
  }

  if (participationStatus) {
    result.registration.participationStatus = participationStatus;
    await result.registration.save();
  }

  const populated = await Registration.findById(result.registration._id)
    .populate('user', 'fullName email phone organization')
    .populate('event', 'title category eventDate venue totalSeats availableSeats status');

  if (status && result.changed) {
    const typeMap = {
      Approved: 'registration_approved',
      Rejected: 'registration_rejected',
      Cancelled: 'registration_cancelled',
    };
    const messageMap = {
      Approved: `Your registration for "${populated.event.title}" has been approved and your seat is confirmed.`,
      Rejected: `Your registration for "${populated.event.title}" was rejected.${reviewNote ? ` Note: ${reviewNote}` : ''}`,
      Cancelled: `Your registration for "${populated.event.title}" has been cancelled.`,
    };

    await Promise.all([
      logActivity({
        actor: req.user._id,
        actorRole: 'ADMIN',
        action: `REGISTRATION_${status.toUpperCase()}`,
        entityType: 'Registration',
        entityId: populated._id,
        description: `${req.user.fullName} changed registration for ${populated.user.fullName} (${populated.event.title}) from ${result.oldStatus} to ${status}.`,
        ipAddress: req.ip,
      }),
      createNotification({
        user: populated.user._id,
        title: `Registration ${status}`,
        message: messageMap[status] || `Status updated to ${status}.`,
        type: typeMap[status] || 'system',
        relatedEvent: populated.event._id,
        link: '/dashboard/registrations',
      }),
    ]);
  }

  res.status(200).json({
    success: true,
    message: 'Registration updated successfully.',
    data: { registration: populated },
  });
});

const deleteOrCancelRegistration = asyncHandler(async (req, res) => {
  const existing = await Registration.findById(req.params.id).populate('event', 'title');
  if (!existing) {
    throw new ApiError(404, 'Registration not found.');
  }

  if (req.user.role === 'ADMIN') {
    // Release seat safely before deletion if reserved
    if (existing.seatReserved) {
      await Event.findOneAndUpdate(
        { _id: existing.event._id },
        [
          {
            $set: {
              availableSeats: {
                $min: ['$totalSeats', { $add: ['$availableSeats', 1] }],
              },
            },
          },
        ],
        { new: true }
      );
    }
    await Registration.findByIdAndDelete(existing._id);
    await logActivity({
      actor: req.user._id,
      actorRole: 'ADMIN',
      action: 'REGISTRATION_DELETED',
      entityType: 'Registration',
      entityId: existing._id,
      description: `${req.user.fullName} deleted a registration for "${existing.event?.title || 'event'}".`,
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: 'Registration deleted and seat released if reserved.',
    });
  }

  const { registration } = await cancelOwnRegistration({
    registrationId: req.params.id,
    userId: req.user._id,
  });

  await logActivity({
    actor: req.user._id,
    actorRole: 'USER',
    action: 'REGISTRATION_CANCELLED',
    entityType: 'Registration',
    entityId: registration._id,
    description: `${req.user.fullName} cancelled their registration for "${existing.event?.title || 'event'}".`,
    ipAddress: req.ip,
  });

  return res.status(200).json({
    success: true,
    message: 'Registration cancelled successfully.',
    data: { registration },
  });
});

module.exports = {
  createRegistration,
  getMyRegistrations,
  listAllRegistrations,
  updateRegistrationStatus,
  deleteOrCancelRegistration,
};
