const mongoose = require('mongoose');

const NOTIFICATION_TYPES = [
  'registration_submitted',
  'registration_approved',
  'registration_rejected',
  'registration_cancelled',
  'volunteer_submitted',
  'volunteer_approved',
  'volunteer_rejected',
  'volunteer_withdrawn',
  'event_update',
  'attendance_marked',
  'system',
];

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: [600, 'Message cannot exceed 600 characters'],
    },
    type: {
      type: String,
      enum: NOTIFICATION_TYPES,
      default: 'system',
    },
    relatedEvent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      default: null,
    },
    link: {
      type: String,
      trim: true,
      default: '',
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    collection: 'notifications',
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
