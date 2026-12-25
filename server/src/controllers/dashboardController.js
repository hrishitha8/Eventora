const User = require('../models/User');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const VolunteerApplication = require('../models/VolunteerApplication');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const Document = require('../models/Document');
const asyncHandler = require('../utils/asyncHandler');

const getUserDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();

  const [
    registrations,
    volunteerApplications,
    notifications,
    unreadNotifications,
    recentActivity,
  ] = await Promise.all([
    Registration.find({ user: userId })
      .populate('event', 'title category eventDate startTime endTime venue imageUrl status organizer availableSeats totalSeats')
      .sort({ createdAt: -1 }),
    VolunteerApplication.find({ user: userId })
      .populate('event', 'title category eventDate startTime endTime venue imageUrl status')
      .populate('supportingDocument', 'originalName sizeBytes createdAt')
      .sort({ createdAt: -1 }),
    Notification.find({ user: userId })
      .populate('relatedEvent', 'title')
      .sort({ createdAt: -1 })
      .limit(8),
    Notification.countDocuments({ user: userId, isRead: false }),
    ActivityLog.find({ actor: userId }).sort({ createdAt: -1 }).limit(10),
  ]);

  const approvedRegistrations = registrations.filter((r) => r.status === 'Approved');
  const pendingRegistrations = registrations.filter((r) => r.status === 'Pending');
  const participatedEvents = registrations.filter(
    (r) =>
      r.participationStatus === 'Attended' ||
      (r.status === 'Approved' && r.event && new Date(r.event.eventDate) < now)
  );
  const upcomingRegisteredEvents = registrations.filter(
    (r) =>
      r.event &&
      r.status !== 'Cancelled' &&
      r.status !== 'Rejected' &&
      new Date(r.event.eventDate) >= now
  );

  res.status(200).json({
    success: true,
    data: {
      user: req.user,
      stats: {
        totalRegistrations: registrations.length,
        approvedRegistrations: approvedRegistrations.length,
        pendingRegistrations: pendingRegistrations.length,
        volunteerApplications: volunteerApplications.length,
        approvedVolunteers: volunteerApplications.filter((v) => v.status === 'Approved').length,
        participatedEvents: participatedEvents.length,
        upcomingEvents: upcomingRegisteredEvents.length,
        unreadNotifications,
      },
      upcomingEvents: upcomingRegisteredEvents.slice(0, 6),
      recentRegistrations: registrations.slice(0, 6),
      recentVolunteerApplications: volunteerApplications.slice(0, 6),
      notifications,
      recentActivity,
    },
  });
});

const getAdminDashboard = asyncHandler(async (_req, res) => {
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [
    totalUsers,
    totalEvents,
    upcomingEvents,
    totalRegistrations,
    pendingRegistrations,
    pendingVolunteers,
    approvedVolunteers,
    totalDocuments,
    monthlyEventsAgg,
    monthlyRegistrationsAgg,
    monthlyVolunteersAgg,
    categoryDistAgg,
    regStatusAgg,
    recentRegistrations,
    recentVolunteers,
    recentLogs,
  ] = await Promise.all([
    User.countDocuments({ role: 'USER' }),
    Event.countDocuments(),
    Event.countDocuments({ status: 'Published', eventDate: { $gte: now } }),
    Registration.countDocuments(),
    Registration.countDocuments({ status: 'Pending' }),
    VolunteerApplication.countDocuments({ status: 'Pending' }),
    VolunteerApplication.countDocuments({ status: 'Approved' }),
    Document.countDocuments(),
    Event.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Registration.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
          approved: { $sum: { $cond: [{ $eq: ['$status', 'Approved'] }, 1, 0] } },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    VolunteerApplication.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
          approved: { $sum: { $cond: [{ $eq: ['$status', 'Approved'] }, 1, 0] } },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Event.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Registration.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Registration.find()
      .populate('user', 'fullName email')
      .populate('event', 'title category eventDate')
      .sort({ createdAt: -1 })
      .limit(6),
    VolunteerApplication.find()
      .populate('event', 'title category eventDate')
      .sort({ createdAt: -1 })
      .limit(6),
    ActivityLog.find().populate('actor', 'fullName role').sort({ createdAt: -1 }).limit(10),
  ]);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const buildMonthSeries = (aggRows, includeApproved = false) => {
    const lookup = new Map(
      aggRows.map((r) => [`${r._id.year}-${r._id.month}`, r])
    );
    const series = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      const match = lookup.get(key);
      const item = {
        month: `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`,
        count: match?.count || 0,
      };
      if (includeApproved) {
        item.approved = match?.approved || 0;
      }
      series.push(item);
    }
    return series;
  };

  const regStatusMap = regStatusAgg.reduce((acc, r) => {
    acc[r._id] = r.count;
    return acc;
  }, {});

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalUsers,
        totalEvents,
        upcomingEvents,
        totalRegistrations,
        pendingRegistrations,
        pendingVolunteers,
        pendingApprovals: pendingRegistrations + pendingVolunteers,
        approvedVolunteers,
        totalDocuments,
      },
      charts: {
        monthlyEvents: buildMonthSeries(monthlyEventsAgg),
        registrationTrends: buildMonthSeries(monthlyRegistrationsAgg, true),
        volunteerParticipation: buildMonthSeries(monthlyVolunteersAgg, true),
        categoryDistribution: categoryDistAgg.map((c) => ({ name: c._id, value: c.count })),
        registrationStatusBreakdown: ['Pending', 'Approved', 'Rejected', 'Cancelled'].map(
          (status) => ({
            name: status,
            value: regStatusMap[status] || 0,
          })
        ),
      },
      recentRegistrations,
      recentVolunteers,
      recentActivity: recentLogs,
    },
  });
});

module.exports = { getUserDashboard, getAdminDashboard };
