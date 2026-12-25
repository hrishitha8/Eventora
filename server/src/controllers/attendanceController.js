const Attendance = require('../models/Attendance');
const Registration = require('../models/Registration');
const VolunteerApplication = require('../models/VolunteerApplication');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { logActivity } = require('../utils/logger');
const { createNotification } = require('../utils/notify');

const markAttendance = asyncHandler(async (req, res) => {
  const { userId, eventId, roleType = 'Participant', status = 'Present', remarks = '' } = req.body;
  if (!userId || !eventId) {
    throw new ApiError(400, 'Both userId and eventId are required.');
  }

  const record = await Attendance.findOneAndUpdate(
    { user: userId, event: eventId, roleType },
    {
      status,
      remarks,
      markedBy: req.user._id,
      checkInTime: new Date(),
    },
    { upsert: true, new: true, runValidators: true }
  )
    .populate('user', 'fullName email')
    .populate('event', 'title eventDate');

  if (roleType === 'Participant') {
    await Registration.findOneAndUpdate(
      { user: userId, event: eventId },
      { participationStatus: status === 'Absent' ? 'Absent' : 'Attended' }
    );
  } else {
    await VolunteerApplication.findOneAndUpdate(
      { user: userId, event: eventId },
      { participationStatus: status === 'Absent' ? 'Absent' : 'Participated' }
    );
  }

  await Promise.all([
    logActivity({
      actor: req.user._id,
      actorRole: 'ADMIN',
      action: 'ATTENDANCE_MARKED',
      entityType: 'Attendance',
      entityId: record._id,
      description: `${req.user.fullName} marked ${record.user.fullName} as ${status} (${roleType}) for "${record.event.title}".`,
      ipAddress: req.ip,
    }),
    createNotification({
      user: userId,
      title: 'Attendance Recorded',
      message: `Your attendance for "${record.event.title}" (${roleType}) was marked as ${status}.`,
      type: 'attendance_marked',
      relatedEvent: eventId,
      link: '/dashboard/participated',
    }),
  ]);

  res.status(200).json({
    success: true,
    message: 'Attendance recorded successfully.',
    data: { attendance: record },
  });
});

const getEventAttendance = asyncHandler(async (req, res) => {
  const records = await Attendance.find({ event: req.params.eventId })
    .populate('user', 'fullName email phone organization')
    .populate('markedBy', 'fullName')
    .sort({ checkInTime: -1 });

  res.status(200).json({
    success: true,
    data: { attendance: records },
  });
});

module.exports = { markAttendance, getEventAttendance };
