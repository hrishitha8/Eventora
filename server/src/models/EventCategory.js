const mongoose = require('mongoose');

const eventCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
      maxlength: [60, 'Category name cannot exceed 60 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, 'Description cannot exceed 300 characters'],
      default: '',
    },
    color: {
      type: String,
      trim: true,
      default: '#10b981',
    },
    icon: {
      type: String,
      trim: true,
      default: 'Calendar',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    collection: 'eventCategories',
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

eventCategorySchema.index({ isActive: 1, name: 1 });

module.exports = mongoose.model('EventCategory', eventCategorySchema);
