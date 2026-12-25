const Event = require('../models/Event');
const VolunteerApplication = require('../models/VolunteerApplication');
const Document = require('../models/Document');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { escapeRegex } = require('../middleware/validate');
const { logActivity } = require('../utils/logger');
const { createNotification } = require('../utils/notify');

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

const applyVolunteer = asyncHandler(async (req, res) => {
  const {
    eventId,
    fullName,
    email,
    phone,
    skills,
    preferredRole,
    previousExperience = '',
    availability,
    motivation,
    supportingDocumentId,
  } = req.body;

  const event = await Event.findById(eventId);
  if (!event || event.status !== 'Published') {
    throw new ApiError(404, 'Event is not accepting volunteer applications.');
  }

  const existing = await VolunteerApplication.findOne({ user: req.user._id, event: event._id });
  if (existing && existing.status !== 'Withdrawn') {
    throw new ApiError(409, 'You have already submitted a volunteer application for this event.');
  }

  let docRef = supportingDocumentId || null;
  if (docRef) {
    const doc = await Document.findById(docRef);
    if (!doc || (doc.uploadedBy.toString() !== req.user._id.toString() && req.user.role !== 'ADMIN')) {
      throw new ApiError(403, 'Invalid supporting document reference.');
    }
  }

  let application;
  if (existing && existing.status === 'Withdrawn') {
    existing.fullName = fullName;
    existing.email = email;
    existing.phone = phone;
    existing.skills = parseSkills(skills);
    existing.preferredRole = preferredRole;
    existing.previousExperience = previousExperience;
    existing.availability = availability;
    existing.motivation = motivation;
    existing.supportingDocument = docRef;
    existing.status = 'Pending';
    existing.reviewNote = '';
    application = await existing.save();
  } else {
    application = await VolunteerApplication.create({
      user: req.user._id,
      event: event._id,
      fullName,
      email,
      phone,
      skills: parseSkills(skills),
      preferredRole,
      previousExperience,
      availability,
      motivation,
      supportingDocument: docRef,
    });
  }

  if (docRef) {
    await Document.findByIdAndUpdate(docRef, {
      volunteerApplication: application._id,
      event: event._id,
    });
  }

  await application.populate([
    { path: 'event', select: 'title category eventDate venue status' },
    { path: 'supportingDocument', select: 'originalName mimeType sizeBytes createdAt' },
  ]);

  await Promise.all([
    logActivity({
      actor: req.user._id,
      actorRole: req.user.role,
      action: 'VOLUNTEER_APPLIED',
      entityType: 'VolunteerApplication',
      entityId: application._id,
      description: `${fullName} applied to volunteer as ${preferredRole} for "${event.title}".`,
      ipAddress: req.ip,
    }),
    createNotification({
      user: req.user._id,
      title: 'Volunteer Application Received',
      message: `Your application for ${preferredRole} at "${event.title}" is under review.`,
      type: 'volunteer_submitted',
      relatedEvent: event._id,
      link: '/dashboard/volunteers',
    }),
  ]);

  res.status(201).json({
    success: true,
    message: 'Volunteer application submitted successfully!',
    data: { application },
  });
});

const getMyApplications = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = { user: req.user._id };
  if (status && ['Pending', 'Approved', 'Rejected', 'Withdrawn'].includes(status)) {
    filter.status = status;
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));

  const [applications, total] = await Promise.all([
    VolunteerApplication.find(filter)
      .populate('event', 'title category eventDate startTime endTime venue imageUrl status')
      .populate('supportingDocument', 'originalName mimeType sizeBytes createdAt')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    VolunteerApplication.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      applications,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    },
  });
});

const withdrawApplication = asyncHandler(async (req, res) => {
  const application = await VolunteerApplication.findById(req.params.id).populate('event', 'title');
  if (!application) {
    throw new ApiError(404, 'Volunteer application not found.');
  }
  if (application.user.toString() !== req.user._id.toString() && req.user.role !== 'ADMIN') {
    throw new ApiError(403, 'You can only withdraw your own volunteer applications.');
  }

  application.status = 'Withdrawn';
  await application.save();

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'VOLUNTEER_WITHDRAWN',
    entityType: 'VolunteerApplication',
    entityId: application._id,
    description: `${req.user.fullName} withdrew volunteer application for "${application.event?.title || 'event'}".`,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: 'Volunteer application withdrawn.',
    data: { application },
  });
});

const listAllApplications = asyncHandler(async (req, res) => {
  const { search = '', eventId, status, preferredRole, page = 1, limit = 15 } = req.query;
  const filter = {};

  if (eventId) filter.event = eventId;
  if (status && ['Pending', 'Approved', 'Rejected', 'Withdrawn'].includes(status)) {
    filter.status = status;
  }
  if (preferredRole) filter.preferredRole = preferredRole;

  if (search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ fullName: rx }, { email: rx }, { preferredRole: rx }, { phone: rx }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 15));

  const [applications, total] = await Promise.all([
    VolunteerApplication.find(filter)
      .populate('user', 'fullName email phone organization')
      .populate('event', 'title category eventDate venue status')
      .populate('supportingDocument', 'originalName mimeType sizeBytes createdAt')
      .populate('reviewedBy', 'fullName')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    VolunteerApplication.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      applications,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    },
  });
});

const getApplicationById = asyncHandler(async (req, res) => {
  const application = await VolunteerApplication.findById(req.params.id)
    .populate('user', 'fullName email phone organization skills')
    .populate('event', 'title category eventDate venue status')
    .populate('supportingDocument', 'originalName mimeType sizeBytes createdAt')
    .populate('reviewedBy', 'fullName');

  if (!application) {
    throw new ApiError(404, 'Volunteer application not found.');
  }
  if (application.user._id.toString() !== req.user._id.toString() && req.user.role !== 'ADMIN') {
    throw new ApiError(403, 'Not authorized to view this application.');
  }

  res.status(200).json({
    success: true,
    data: { application },
  });
});

const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, participationStatus, reviewNote = '' } = req.body;
  const application = await VolunteerApplication.findById(req.params.id).populate(
    'event',
    'title category eventDate'
  );
  if (!application) {
    throw new ApiError(404, 'Volunteer application not found.');
  }

  const oldStatus = application.status;
  if (status) {
    application.status = status;
    application.reviewedBy = req.user._id;
    application.reviewedAt = new Date();
  }
  if (participationStatus) {
    application.participationStatus = participationStatus;
  }
  if (reviewNote !== undefined) {
    application.reviewNote = reviewNote;
  }
  await application.save();

  if (status && oldStatus !== status) {
    const typeMap = {
      Approved: 'volunteer_approved',
      Rejected: 'volunteer_rejected',
      Withdrawn: 'volunteer_withdrawn',
    };
    await Promise.all([
      logActivity({
        actor: req.user._id,
        actorRole: 'ADMIN',
        action: `VOLUNTEER_${status.toUpperCase()}`,
        entityType: 'VolunteerApplication',
        entityId: application._id,
        description: `${req.user.fullName} changed volunteer application for ${application.fullName} (${application.event.title}) to ${status}.`,
        ipAddress: req.ip,
      }),
      createNotification({
        user: application.user,
        title: `Volunteer Application ${status}`,
        message:
          status === 'Approved'
            ? `Congratulations! You have been approved as ${application.preferredRole} for "${application.event.title}".`
            : `Your volunteer application for "${application.event.title}" is now ${status}.${reviewNote ? ` Note: ${reviewNote}` : ''}`,
        type: typeMap[status] || 'system',
        relatedEvent: application.event._id,
        link: '/dashboard/volunteers',
      }),
    ]);
  }

  const populated = await VolunteerApplication.findById(application._id)
    .populate('user', 'fullName email phone organization')
    .populate('event', 'title category eventDate venue status')
    .populate('supportingDocument', 'originalName mimeType sizeBytes createdAt')
    .populate('reviewedBy', 'fullName');

  res.status(200).json({
    success: true,
    message: 'Volunteer application updated successfully.',
    data: { application: populated },
  });
});

module.exports = {
  applyVolunteer,
  getMyApplications,
  withdrawApplication,
  listAllApplications,
  getApplicationById,
  updateApplicationStatus,
};
