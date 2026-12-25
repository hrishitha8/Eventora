const mongoose = require('mongoose');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const VolunteerApplication = require('../models/VolunteerApplication');
const User = require('../models/User');

const toObjectId = (id) =>
  id && mongoose.Types.ObjectId.isValid(id) ? new mongoose.Types.ObjectId(id) : null;

const buildDateMatch = (field, startDate, endDate) => {
  const match = {};
  if (startDate) {
    const start = new Date(startDate);
    if (!Number.isNaN(start.getTime())) match.$gte = start;
  }
  if (endDate) {
    const end = new Date(endDate);
    if (!Number.isNaN(end.getTime())) {
      end.setHours(23, 59, 59, 999);
      match.$lte = end;
    }
  }
  return Object.keys(match).length ? { [field]: match } : {};
};

const getOverviewReport = async ({ eventId, startDate, endDate, registrationStatus, volunteerStatus }) => {
  const eId = toObjectId(eventId);

  const eventFilter = {
    ...(eId ? { _id: eId } : {}),
    ...buildDateMatch('eventDate', startDate, endDate),
  };
  const regFilter = {
    ...(eId ? { event: eId } : {}),
    ...(registrationStatus ? { status: registrationStatus } : {}),
    ...buildDateMatch('createdAt', startDate, endDate),
  };
  const volFilter = {
    ...(eId ? { event: eId } : {}),
    ...(volunteerStatus ? { status: volunteerStatus } : {}),
    ...buildDateMatch('createdAt', startDate, endDate),
  };

  const [
    totalEvents,
    totalUsers,
    regStats,
    volStats,
    publishedEvents,
    upcomingEvents,
    eventWise,
    volunteerRoleBreakdown,
  ] = await Promise.all([
    Event.countDocuments(eventFilter),
    User.countDocuments({ role: 'USER' }),
    Registration.aggregate([
      { $match: regFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    VolunteerApplication.aggregate([
      { $match: volFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Event.countDocuments({ ...eventFilter, status: 'Published' }),
    Event.countDocuments({ ...eventFilter, status: 'Published', eventDate: { $gte: new Date() } }),
    getEventsReport({ eventId, startDate, endDate }),
    VolunteerApplication.aggregate([
      { $match: volFilter },
      { $group: { _id: '$preferredRole', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  const mapCounts = (rows) =>
    rows.reduce((acc, row) => {
      acc[row._id] = row.count;
      return acc;
    }, {});

  const regMap = mapCounts(regStats);
  const volMap = mapCounts(volStats);

  const totalParticipants = Object.values(regMap).reduce((a, b) => a + b, 0);
  const totalVolunteers = Object.values(volMap).reduce((a, b) => a + b, 0);

  return {
    summary: {
      totalEvents,
      publishedEvents,
      upcomingEvents,
      totalUsers,
      totalParticipants,
      approvedRegistrations: regMap.Approved || 0,
      pendingRegistrations: regMap.Pending || 0,
      rejectedRegistrations: regMap.Rejected || 0,
      cancelledRegistrations: regMap.Cancelled || 0,
      totalVolunteers,
      approvedVolunteers: volMap.Approved || 0,
      pendingVolunteers: volMap.Pending || 0,
      rejectedVolunteers: volMap.Rejected || 0,
      withdrawnVolunteers: volMap.Withdrawn || 0,
    },
    registrationStatusBreakdown: ['Pending', 'Approved', 'Rejected', 'Cancelled'].map((status) => ({
      name: status,
      value: regMap[status] || 0,
    })),
    volunteerStatusBreakdown: ['Pending', 'Approved', 'Rejected', 'Withdrawn'].map((status) => ({
      name: status,
      value: volMap[status] || 0,
    })),
    volunteerRoleBreakdown: volunteerRoleBreakdown.map((r) => ({
      role: r._id,
      count: r.count,
    })),
    eventWiseParticipation: eventWise,
  };
};

const getEventsReport = async ({ eventId, startDate, endDate }) => {
  const eId = toObjectId(eventId);
  const eventFilter = {
    ...(eId ? { _id: eId } : {}),
    ...buildDateMatch('eventDate', startDate, endDate),
  };

  return Event.aggregate([
    { $match: eventFilter },
    {
      $lookup: {
        from: 'registrations',
        localField: '_id',
        foreignField: 'event',
        as: 'registrations',
      },
    },
    {
      $lookup: {
        from: 'volunteerApplications',
        localField: '_id',
        foreignField: 'event',
        as: 'volunteers',
      },
    },
    {
      $project: {
        title: 1,
        category: 1,
        eventDate: 1,
        venue: 1,
        status: 1,
        totalSeats: 1,
        availableSeats: 1,
        totalRegistrations: { $size: '$registrations' },
        approvedRegistrations: {
          $size: {
            $filter: { input: '$registrations', as: 'r', cond: { $eq: ['$$r.status', 'Approved'] } },
          },
        },
        pendingRegistrations: {
          $size: {
            $filter: { input: '$registrations', as: 'r', cond: { $eq: ['$$r.status', 'Pending'] } },
          },
        },
        rejectedRegistrations: {
          $size: {
            $filter: { input: '$registrations', as: 'r', cond: { $eq: ['$$r.status', 'Rejected'] } },
          },
        },
        totalVolunteers: { $size: '$volunteers' },
        approvedVolunteers: {
          $size: {
            $filter: { input: '$volunteers', as: 'v', cond: { $eq: ['$$v.status', 'Approved'] } },
          },
        },
      },
    },
    { $sort: { eventDate: -1 } },
  ]);
};

const getRegistrationsReport = async ({ eventId, startDate, endDate, registrationStatus }) => {
  const eId = toObjectId(eventId);
  const filter = {
    ...(eId ? { event: eId } : {}),
    ...(registrationStatus ? { status: registrationStatus } : {}),
    ...buildDateMatch('createdAt', startDate, endDate),
  };

  return Registration.find(filter)
    .populate('user', 'fullName email phone organization')
    .populate('event', 'title category eventDate venue status')
    .sort({ createdAt: -1 })
    .lean();
};

const getVolunteersReport = async ({ eventId, startDate, endDate, volunteerStatus }) => {
  const eId = toObjectId(eventId);
  const filter = {
    ...(eId ? { event: eId } : {}),
    ...(volunteerStatus ? { status: volunteerStatus } : {}),
    ...buildDateMatch('createdAt', startDate, endDate),
  };

  return VolunteerApplication.find(filter)
    .populate('user', 'fullName email phone organization')
    .populate('event', 'title category eventDate venue status')
    .sort({ createdAt: -1 })
    .lean();
};

module.exports = {
  getOverviewReport,
  getEventsReport,
  getRegistrationsReport,
  getVolunteersReport,
};
