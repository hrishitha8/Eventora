const mongoose = require('mongoose');

const VOLUNTEER_ROLES = [
  'Event Coordinator',
  'Registration Desk',
  'Technical Support',
  'Crowd Management',
  'Hospitality',
  'Photography',
  'Social Media',
  'General Volunteer',
];

const APPLICATION_STATUSES = ['Pending', 'Approved', 'Rejected', 'Withdrawn'];

const volunteerApplicationSchema = new mongoose.Schema(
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
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Valid email is required'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: [30, 'Phone number cannot exceed 30 characters'],
    },
    skills: {
      type: [String],
      default: [],
      set: (arr) =>
        Array.isArray(arr)
          ? [...new Set(arr.map((s) => String(s).trim()).filter(Boolean))].slice(0, 20)
          : String(arr || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
              .slice(0, 20),
    },
    preferredRole: {
      type: String,
      required: [true, 'Preferred volunteer role is required'],
      enum: VOLUNTEER_ROLES,
    },
    previousExperience: {
      type: String,
      trim: true,
      maxlength: [1500, 'Experience cannot exceed 1500 characters'],
      default: '',
    },
    availability: {
      type: String,
      required: [true, 'Availability is required'],
      trim: true,
      maxlength: [300, 'Availability cannot exceed 300 characters'],
    },
    motivation: {
      type: String,
      required: [true, 'Motivation / reason for applying is required'],
      trim: true,
      minlength: [10, 'Motivation must be at least 10 characters'],
      maxlength: [2000, 'Motivation cannot exceed 2000 characters'],
    },
    supportingDocument: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      default: null,
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'Pending',
    },
    participationStatus: {
      type: String,
      enum: ['Not Marked', 'Participated', 'Absent'],
      default: 'Not Marked',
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
  },
  {
    collection: 'volunteerApplications',
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

volunteerApplicationSchema.index({ user: 1, event: 1 }, { unique: true });
volunteerApplicationSchema.index({ event: 1, status: 1 });
volunteerApplicationSchema.index({ status: 1, createdAt: -1 });
volunteerApplicationSchema.index({ fullName: 'text', email: 'text', preferredRole: 'text' });

module.exports = mongoose.model('VolunteerApplication', volunteerApplicationSchema);
module.exports.VOLUNTEER_ROLES = VOLUNTEER_ROLES;
module.exports.APPLICATION_STATUSES = APPLICATION_STATUSES;
