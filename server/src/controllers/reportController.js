const Report = require('../models/Report');
const asyncHandler = require('../utils/asyncHandler');
const { toCsv } = require('../utils/csv');
const {
  getOverviewReport,
  getEventsReport,
  getRegistrationsReport,
  getVolunteersReport,
} = require('../services/reportService');
const { logActivity } = require('../utils/logger');

const extractFilters = (query) => ({
  eventId: query.eventId || null,
  startDate: query.startDate || null,
  endDate: query.endDate || null,
  registrationStatus: query.registrationStatus || '',
  volunteerStatus: query.volunteerStatus || '',
});

const overview = asyncHandler(async (req, res) => {
  const filters = extractFilters(req.query);
  const data = await getOverviewReport(filters);
  res.status(200).json({ success: true, data });
});

const events = asyncHandler(async (req, res) => {
  const filters = extractFilters(req.query);
  const rows = await getEventsReport(filters);
  res.status(200).json({ success: true, data: { events: rows } });
});

const registrations = asyncHandler(async (req, res) => {
  const filters = extractFilters(req.query);
  const rows = await getRegistrationsReport(filters);
  res.status(200).json({ success: true, data: { registrations: rows } });
});

const volunteers = asyncHandler(async (req, res) => {
  const filters = extractFilters(req.query);
  const rows = await getVolunteersReport(filters);
  res.status(200).json({ success: true, data: { volunteers: rows } });
});

const exportReport = asyncHandler(async (req, res) => {
  const type = ['events', 'registrations', 'volunteers'].includes(req.query.type)
    ? req.query.type
    : 'events';
  const filters = extractFilters(req.query);

  let csv = '';
  let recordCount = 0;
  let filename = `eventora-${type}-report.csv`;

  if (type === 'events') {
    const rows = await getEventsReport(filters);
    recordCount = rows.length;
    csv = toCsv(
      [
        { key: 'title', label: 'Event Title' },
        { key: 'category', label: 'Category' },
        { key: 'eventDate', label: 'Event Date' },
        { key: 'venue', label: 'Venue' },
        { key: 'status', label: 'Status' },
        { key: 'totalSeats', label: 'Total Seats' },
        { key: 'availableSeats', label: 'Available Seats' },
        { key: 'totalRegistrations', label: 'Total Registrations' },
        { key: 'approvedRegistrations', label: 'Approved Registrations' },
        { key: 'pendingRegistrations', label: 'Pending Registrations' },
        { key: 'rejectedRegistrations', label: 'Rejected Registrations' },
        { key: 'totalVolunteers', label: 'Total Volunteers' },
        { key: 'approvedVolunteers', label: 'Approved Volunteers' },
      ],
      rows.map((r) => ({
        ...r,
        eventDate: r.eventDate ? new Date(r.eventDate).toISOString().split('T')[0] : '',
      }))
    );
  } else if (type === 'registrations') {
    const rows = await getRegistrationsReport(filters);
    recordCount = rows.length;
    csv = toCsv(
      [
        { key: 'eventTitle', label: 'Event Title' },
        { key: 'eventCategory', label: 'Category' },
        { key: 'participantName', label: 'Participant Name' },
        { key: 'participantEmail', label: 'Participant Email' },
        { key: 'participantPhone', label: 'Phone' },
        { key: 'organization', label: 'Organization' },
        { key: 'status', label: 'Registration Status' },
        { key: 'participationStatus', label: 'Participation Status' },
        { key: 'registeredAt', label: 'Registered Date' },
        { key: 'reviewNote', label: 'Review Note' },
      ],
      rows.map((r) => ({
        eventTitle: r.event?.title || '',
        eventCategory: r.event?.category || '',
        participantName: r.user?.fullName || '',
        participantEmail: r.user?.email || '',
        participantPhone: r.user?.phone || '',
        organization: r.user?.organization || '',
        status: r.status,
        participationStatus: r.participationStatus,
        registeredAt: r.registeredAt ? new Date(r.registeredAt).toISOString().split('T')[0] : '',
        reviewNote: r.reviewNote || '',
      }))
    );
  } else {
    const rows = await getVolunteersReport(filters);
    recordCount = rows.length;
    csv = toCsv(
      [
        { key: 'eventTitle', label: 'Event Title' },
        { key: 'fullName', label: 'Volunteer Name' },
        { key: 'email', label: 'Email' },
        { key: 'phone', label: 'Phone' },
        { key: 'preferredRole', label: 'Preferred Role' },
        { key: 'skills', label: 'Skills' },
        { key: 'availability', label: 'Availability' },
        { key: 'status', label: 'Application Status' },
        { key: 'participationStatus', label: 'Participation Status' },
        { key: 'createdAt', label: 'Applied Date' },
        { key: 'reviewNote', label: 'Review Note' },
      ],
      rows.map((r) => ({
        eventTitle: r.event?.title || '',
        fullName: r.fullName,
        email: r.email,
        phone: r.phone,
        preferredRole: r.preferredRole,
        skills: (r.skills || []).join('; '),
        availability: r.availability,
        status: r.status,
        participationStatus: r.participationStatus,
        createdAt: r.createdAt ? new Date(r.createdAt).toISOString().split('T')[0] : '',
        reviewNote: r.reviewNote || '',
      }))
    );
  }

  // Persist generated report metadata in MongoDB
  await Promise.all([
    Report.create({
      title: `CSV Export - ${type.toUpperCase()} (${new Date().toISOString().split('T')[0]})`,
      reportType: 'export',
      generatedBy: req.user._id,
      filters: {
        eventId: filters.eventId || null,
        startDate: filters.startDate ? new Date(filters.startDate) : null,
        endDate: filters.endDate ? new Date(filters.endDate) : null,
        registrationStatus: filters.registrationStatus,
        volunteerStatus: filters.volunteerStatus,
      },
      format: 'CSV',
      recordCount,
      summary: { exportType: type },
    }),
    logActivity({
      actor: req.user._id,
      actorRole: 'ADMIN',
      action: 'REPORT_EXPORTED',
      entityType: 'Report',
      description: `${req.user.fullName} exported ${type} CSV report (${recordCount} rows).`,
      ipAddress: req.ip,
    }),
  ]);

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.status(200).send(`\uFEFF${csv}`);
});

const getReportHistory = asyncHandler(async (_req, res) => {
  const reports = await Report.find()
    .populate('generatedBy', 'fullName email')
    .sort({ createdAt: -1 })
    .limit(20);
  res.status(200).json({ success: true, data: { reports } });
});

module.exports = { overview, events, registrations, volunteers, exportReport, getReportHistory };
