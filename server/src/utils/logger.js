const ActivityLog = require('../models/ActivityLog');

const logActivity = async ({
  actor = null,
  actorRole = 'SYSTEM',
  action,
  entityType = 'System',
  entityId = null,
  description,
  metadata = {},
  ipAddress = '',
}) => {
  try {
    await ActivityLog.create({
      actor,
      actorRole,
      action,
      entityType,
      entityId,
      description,
      metadata,
      ipAddress,
    });
  } catch (err) {
    if (process.env.NODE_ENV !== 'test') {
      console.error('[ActivityLog] Failed to record activity:', err.message);
    }
  }
};

module.exports = { logActivity };
