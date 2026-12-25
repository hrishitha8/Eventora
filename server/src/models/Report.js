const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: [150, 'Report title cannot exceed 150 characters'],
    },
    reportType: {
      type: String,
      enum: ['overview', 'events', 'registrations', 'volunteers', 'export'],
      required: true,
    },
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    filters: {
      eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', default: null },
      startDate: { type: Date, default: null },
      endDate: { type: Date, default: null },
      registrationStatus: { type: String, default: '' },
      volunteerStatus: { type: String, default: '' },
    },
    format: {
      type: String,
      enum: ['JSON', 'CSV'],
      default: 'JSON',
    },
    recordCount: {
      type: Number,
      default: 0,
    },
    summary: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    collection: 'reports',
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

reportSchema.index({ generatedBy: 1, createdAt: -1 });
reportSchema.index({ reportType: 1, createdAt: -1 });

module.exports = mongoose.model('Report', reportSchema);
