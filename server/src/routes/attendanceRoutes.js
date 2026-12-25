const express = require('express');
const attendanceController = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { mongoIdParam } = require('../validators/schemas');

const router = express.Router();

router.use(protect, authorize('ADMIN'));

router.post('/', attendanceController.markAttendance);
router.get('/event/:eventId', mongoIdParam('eventId'), validate, attendanceController.getEventAttendance);

module.exports = router;
