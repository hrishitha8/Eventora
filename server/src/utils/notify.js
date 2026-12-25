const Notification = require('../models/Notification');

const createNotification = async ({
  user,
  title,
  message,
  type = 'system',
  relatedEvent = null,
  link = '',
}) => {
  try {
    return await Notification.create({
      user,
      title,
      message,
      type,
      relatedEvent,
      link,
    });
  } catch (err) {
    if (process.env.NODE_ENV !== 'test') {
      console.error('[Notification] Failed to create notification:', err.message);
    }
    return null;
  }
};

module.exports = { createNotification };
