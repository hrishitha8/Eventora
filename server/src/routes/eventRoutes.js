const fs = require('fs');
const path = require('path');
const express = require('express');
const eventController = require('../controllers/eventController');
const { protect, optionalAuth, authorize } = require('../middleware/auth');
const { uploadEventImage, resolveSafeUploadPath } = require('../middleware/upload');
const { validate } = require('../middleware/validate');
const {
  mongoIdParam,
  eventCreateValidator,
  eventUpdateValidator,
} = require('../validators/schemas');

const router = express.Router();

router.get('/stats', eventController.getPublicStats);

// Public cover images only (never private documents)
router.get('/images/:filename', (req, res, next) => {
  try {
    const safeName = path.basename(req.params.filename);
    const filePath = resolveSafeUploadPath('images', safeName);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'Image not found.' });
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.sendFile(filePath);
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/upload-image',
  protect,
  authorize('ADMIN'),
  (req, _res, next) => {
    req.uploadFolder = 'images';
    next();
  },
  uploadEventImage.single('image'),
  eventController.uploadEventCover
);

router.get('/', optionalAuth, eventController.listEvents);
router.get('/:id', optionalAuth, mongoIdParam('id'), validate, eventController.getEventById);
router.post('/', protect, authorize('ADMIN'), eventCreateValidator, validate, eventController.createEvent);
router.put('/:id', protect, authorize('ADMIN'), eventUpdateValidator, validate, eventController.updateEvent);
router.delete('/:id', protect, authorize('ADMIN'), mongoIdParam('id'), validate, eventController.deleteEvent);

module.exports = router;
