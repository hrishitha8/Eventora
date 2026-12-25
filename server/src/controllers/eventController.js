const Event = require('../models/Event');
const EventCategory = require('../models/EventCategory');
const Registration = require('../models/Registration');
const VolunteerApplication = require('../models/VolunteerApplication');
const Document = require('../models/Document');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { escapeRegex } = require('../middleware/validate');
const { logActivity } = require('../utils/logger');

const createEvent = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    category,
    eventDate,
    startTime,
    endTime,
    venue,
    imageUrl,
    totalSeats,
    registrationDeadline,
    organizer,
    requirements,
    volunteerRequirements,
    volunteerSlotsNeeded,
    isFeatured,
    status,
  } = req.body;

  const categoryDoc = await EventCategory.findOne({ name: category });
  const seats = Number(totalSeats);

  const event = await Event.create({
    title,
    description,
    category,
    categoryRef: categoryDoc ? categoryDoc._id : null,
    eventDate: new Date(eventDate),
    startTime,
    endTime,
    venue,
    imageUrl: imageUrl || '',
    totalSeats: seats,
    availableSeats: seats,
    registrationDeadline: new Date(registrationDeadline),
    organizer,
    requirements: requirements || '',
    volunteerRequirements: volunteerRequirements || '',
    volunteerSlotsNeeded: Number(volunteerSlotsNeeded) || 10,
    isFeatured: Boolean(isFeatured),
    status: status || 'Draft',
    createdBy: req.user._id,
  });

  await logActivity({
    actor: req.user._id,
    actorRole: 'ADMIN',
    action: 'EVENT_CREATED',
    entityType: 'Event',
    entityId: event._id,
    description: `${req.user.fullName} created event "${event.title}" (${event.status}).`,
    ipAddress: req.ip,
  });

  res.status(201).json({
    success: true,
    message: 'Event created successfully.',
    data: { event },
  });
});

const listEvents = asyncHandler(async (req, res) => {
  const {
    search = '',
    category,
    status,
    featured,
    upcoming,
    dateFrom,
    dateTo,
    page = 1,
    limit = 12,
    sort = 'eventDate',
  } = req.query;

  const filter = {};
  const isAdmin = req.user?.role === 'ADMIN';

  // Public & non-admin users only see Published/Completed events unless specifically excluded
  if (isAdmin) {
    if (status && ['Draft', 'Published', 'Completed', 'Cancelled'].includes(status)) {
      filter.status = status;
    }
  } else {
    filter.status = status === 'Completed' ? 'Completed' : 'Published';
  }

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (featured === 'true') {
    filter.isFeatured = true;
  }

  if (upcoming === 'true') {
    filter.eventDate = { ...(filter.eventDate || {}), $gte: new Date() };
  }

  if (dateFrom) {
    const start = new Date(dateFrom);
    if (!Number.isNaN(start.getTime())) {
      filter.eventDate = { ...(filter.eventDate || {}), $gte: start };
    }
  }

  if (dateTo) {
    const end = new Date(dateTo);
    if (!Number.isNaN(end.getTime())) {
      end.setHours(23, 59, 59, 999);
      filter.eventDate = { ...(filter.eventDate || {}), $lte: end };
    }
  }

  if (search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: rx }, { description: rx }, { venue: rx }, { organizer: rx }, { category: rx }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 12));
  const allowedSorts = ['eventDate', '-eventDate', 'createdAt', '-createdAt', 'title', '-title', 'availableSeats', '-availableSeats'];
  const sortBy = allowedSorts.includes(sort) ? sort : 'eventDate';

  const [events, total] = await Promise.all([
    Event.find(filter)
      .populate('createdBy', 'fullName email')
      .sort(sortBy)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Event.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      events,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    },
  });
});

const getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id).populate('createdBy', 'fullName email');
  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  const isAdmin = req.user?.role === 'ADMIN';
  if (!isAdmin && event.status === 'Draft') {
    throw new ApiError(404, 'Event not found.');
  }

  const [approvedCount, volunteerCount, documents] = await Promise.all([
    Registration.countDocuments({ event: event._id, status: 'Approved' }),
    VolunteerApplication.countDocuments({ event: event._id, status: 'Approved' }),
    Document.find({ event: event._id, documentType: { $in: ['Event Document', 'Guidelines'] } })
      .select('originalName documentType mimeType sizeBytes description createdAt')
      .sort({ createdAt: -1 }),
  ]);

  let userRegistration = null;
  let userVolunteerApplication = null;
  if (req.user) {
    [userRegistration, userVolunteerApplication] = await Promise.all([
      Registration.findOne({ event: event._id, user: req.user._id }),
      VolunteerApplication.findOne({ event: event._id, user: req.user._id }),
    ]);
  }

  res.status(200).json({
    success: true,
    data: {
      event,
      metrics: {
        approvedParticipants: approvedCount,
        approvedVolunteers: volunteerCount,
      },
      documents,
      userRegistration,
      userVolunteerApplication,
    },
  });
});

const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  const updatableFields = [
    'title',
    'description',
    'category',
    'eventDate',
    'startTime',
    'endTime',
    'venue',
    'imageUrl',
    'registrationDeadline',
    'organizer',
    'requirements',
    'volunteerRequirements',
    'volunteerSlotsNeeded',
    'isFeatured',
    'status',
  ];

  updatableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      if (field === 'eventDate' || field === 'registrationDeadline') {
        event[field] = new Date(req.body[field]);
      } else {
        event[field] = req.body[field];
      }
    }
  });

  if (req.body.category) {
    const categoryDoc = await EventCategory.findOne({ name: req.body.category });
    event.categoryRef = categoryDoc ? categoryDoc._id : null;
  }

  if (req.body.totalSeats !== undefined) {
    const newTotal = Number(req.body.totalSeats);
    const reservedCount = await Registration.countDocuments({
      event: event._id,
      seatReserved: true,
    });
    if (newTotal < reservedCount) {
      throw new ApiError(
        400,
        `Cannot reduce total seats below ${reservedCount} already reserved seats.`
      );
    }
    event.totalSeats = newTotal;
    event.availableSeats = newTotal - reservedCount;
  }

  await event.save();

  await logActivity({
    actor: req.user._id,
    actorRole: 'ADMIN',
    action: 'EVENT_UPDATED',
    entityType: 'Event',
    entityId: event._id,
    description: `${req.user.fullName} updated event "${event.title}".`,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: 'Event updated successfully.',
    data: { event },
  });
});

const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  await Promise.all([
    Registration.deleteMany({ event: event._id }),
    VolunteerApplication.deleteMany({ event: event._id }),
    Document.deleteMany({ event: event._id }),
    Event.findByIdAndDelete(event._id),
  ]);

  await logActivity({
    actor: req.user._id,
    actorRole: 'ADMIN',
    action: 'EVENT_DELETED',
    entityType: 'Event',
    entityId: event._id,
    description: `${req.user.fullName} deleted event "${event.title}".`,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: 'Event and associated records deleted successfully.',
  });
});

const uploadEventCover = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select an image file to upload.');
  }
  const imageUrl = `/api/events/images/${req.file.filename}`;
  res.status(201).json({
    success: true,
    message: 'Event image uploaded successfully.',
    data: { imageUrl, filename: req.file.filename },
  });
});

const getPublicStats = asyncHandler(async (_req, res) => {
  const User = require('../models/User');
  const [totalEvents, upcomingEvents, totalUsers, approvedRegistrations, approvedVolunteers] =
    await Promise.all([
      Event.countDocuments({ status: { $in: ['Published', 'Completed'] } }),
      Event.countDocuments({ status: 'Published', eventDate: { $gte: new Date() } }),
      User.countDocuments({ role: 'USER' }),
      Registration.countDocuments({ status: 'Approved' }),
      VolunteerApplication.countDocuments({ status: 'Approved' }),
    ]);

  res.status(200).json({
    success: true,
    data: {
      totalEvents,
      upcomingEvents,
      totalUsers,
      approvedRegistrations,
      approvedVolunteers,
    },
  });
});

module.exports = {
  createEvent,
  listEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  uploadEventCover,
  getPublicStats,
};
