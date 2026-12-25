const mongoose = require('mongoose');

const REGISTRATION_STATUSES = ['Pending', 'Approved', 'Rejected', 'Cancelled'];
const PARTICIPATION_STATUSES = ['Not Marked', 'Attended', 'Absent'];

const registrationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    status: {
      type: String,
      enum: REGISTRATION_STATUSES,
      default: 'Pending',
    },
    participationStatus: {
      type: String,
      enum: PARTICIPATION_STATUSES,
      default: 'Not Marked',
    },
    seatReserved: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
    reviewNote: {
      type: String,
      trim: true,
      maxlength: [500, 'Review note cannot exceed 500 characters'],
      default: '',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    registeredAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    collection: 'registrations',
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

registrationSchema.index({ user: 1, event: 1 }, { unique: true });
registrationSchema.index({ event: 1, status: 1 });
registrationSchema.index({ user: 1, status: 1 });
registrationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Registration', registrationSchema);
module.exports.REGISTRATION_STATUSES = REGISTRATION_STATUSES;
module.exports.PARTICIPATION_STATUSES = PARTICIPATION_STATUSES;
