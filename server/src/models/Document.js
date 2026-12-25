const mongoose = require('mongoose');

const DOCUMENT_TYPES = ['Event Document', 'Volunteer Supporting Document', 'Guidelines', 'Report', 'Other'];

const documentSchema = new mongoose.Schema(
  {
    originalName: {
      type: String,
      required: true,
      trim: true,
      maxlength: [255, 'Filename cannot exceed 255 characters'],
    },
    storedName: {
      type: String,
      required: true,
      unique: true,
    },
    storageDir: {
      type: String,
      required: true,
      enum: ['events', 'volunteers', 'documents'],
      default: 'documents',
    },
    mimeType: {
      type: String,
      required: true,
    },
    sizeBytes: {
      type: Number,
      required: true,
      min: 0,
    },
    documentType: {
      type: String,
      enum: DOCUMENT_TYPES,
      default: 'Event Document',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      default: null,
    },
    volunteerApplication: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'VolunteerApplication',
      default: null,
    },
    isPrivate: {
      type: Boolean,
      default: true,
    },
  },
  {
    collection: 'documents',
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.storedName;
        delete ret.__v;
        return ret;
      },
    },
  }
);

documentSchema.index({ uploadedBy: 1, createdAt: -1 });
documentSchema.index({ event: 1, documentType: 1 });
documentSchema.index({ volunteerApplication: 1 });

module.exports = mongoose.model('Document', documentSchema);
module.exports.DOCUMENT_TYPES = DOCUMENT_TYPES;
