const EventCategory = require('../models/EventCategory');
const asyncHandler = require('../utils/asyncHandler');

const listCategories = asyncHandler(async (_req, res) => {
  const categories = await EventCategory.find({ isActive: true }).sort({ name: 1 });
  res.status(200).json({
    success: true,
    data: { categories },
  });
});

module.exports = { listCategories };
