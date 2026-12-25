const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const listNotifications = asyncHandler(async (req, res) => {
  const { unreadOnly, limit = 30 } = req.query;
  const filter = { user: req.user._id };
  if (unreadOnly === 'true') filter.isRead = false;

  const limitNum = Math.min(100, Math.max(1, Number(limit) || 30));
  const [notifications, unreadCount] = await Promise.all([
    Notification.find(filter)
      .populate('relatedEvent', 'title eventDate')
      .sort({ createdAt: -1 })
      .limit(limitNum),
    Notification.countDocuments({ user: req.user._id, isRead: false }),
  ]);

  res.status(200).json({
    success: true,
    data: { notifications, unreadCount },
  });
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { isRead: true },
    { new: true }
  );
  if (!notification) {
    throw new ApiError(404, 'Notification not found.');
  }

  res.status(200).json({
    success: true,
    data: { notification },
  });
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  res.status(200).json({
    success: true,
    message: 'All notifications marked as read.',
  });
});

const deleteNotification = asyncHandler(async (req, res) => {
  const deleted = await Notification.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!deleted) {
    throw new ApiError(404, 'Notification not found.');
  }
  res.status(200).json({
    success: true,
    message: 'Notification deleted.',
  });
});

module.exports = { listNotifications, markAsRead, markAllAsRead, deleteNotification };
