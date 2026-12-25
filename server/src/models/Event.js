const mongoose = require('mongoose');

const EVENT_CATEGORIES = [
  'Technical',
  'Cultural',
  'Sports',
  'Workshops',
  'Seminars',
  'Social Service',
  'Community Events',
  'Others',
];

const EVENT_STATUSES = ['Draft', 'Published', 'Completed', 'Cancelled'];

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      minlength: [3, 'Event title must be at least 3 characters'],
      maxlength: [150, 'Event title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
      minlength: [10, 'Event description must be at least 10 characters'],
      maxlength: [5000, 'Event description cannot exceed 5000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Event category is required'],
      enum: EVENT_CATEGORIES,
    },
    categoryRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EventCategory',
      default: null,
    },
    eventDate: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      trim: true,
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Start time must be in HH:MM format'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      trim: true,
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'End time must be in HH:MM format'],
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
      maxlength: [200, 'Venue cannot exceed 200 characters'],
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    totalSeats: {
      type: Number,
      required: [true, 'Total available seats is required'],
      min: [1, 'Total seats must be at least 1'],
      max: [100000, 'Total seats cannot exceed 100000'],
    },
    availableSeats: {
      type: Number,
      required: true,
      min: [0, 'Available seats cannot be negative'],
    },
    registrationDeadline: {
      type: Date,
      required: [true, 'Registration deadline is required'],
    },
    organizer: {
      type: String,
      required: [true, 'Event organizer is required'],
      trim: true,
      maxlength: [150, 'Organizer name cannot exceed 150 characters'],
    },
    requirements: {
      type: String,
      trim: true,
      maxlength: [2000, 'Requirements cannot exceed 2000 characters'],
      default: '',
    },
    volunteerRequirements: {
      type: String,
      trim: true,
      maxlength: [2000, 'Volunteer requirements cannot exceed 2000 characters'],
      default: '',
    },
    volunteerSlotsNeeded: {
      type: Number,
      min: [0, 'Volunteer slots cannot be negative'],
      default: 10,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: EVENT_STATUSES,
      default: 'Draft',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    collection: 'events',
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

eventSchema.virtual('reservedSeats').get(function getReservedSeats() {
  return Math.max(0, (this.totalSeats || 0) - (this.availableSeats || 0));
});

eventSchema.index({ status: 1, eventDate: 1 });
eventSchema.index({ category: 1, status: 1 });
eventSchema.index({ isFeatured: 1, status: 1, eventDate: 1 });
eventSchema.index({ title: 'text', description: 'text', venue: 'text', organizer: 'text' });

eventSchema.pre('validate', function syncSeats(next) {
  if (this.isNew && (this.availableSeats === undefined || this.availableSeats === null)) {
    this.availableSeats = this.totalSeats;
  }
  if (this.availableSeats > this.totalSeats) {
    this.availableSeats = this.totalSeats;
  }
  next();
});

module.exports = mongoose.model('Event', eventSchema);
module.exports.EVENT_CATEGORIES = EVENT_CATEGORIES;
module.exports.EVENT_STATUSES = EVENT_STATUSES;
