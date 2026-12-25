const express = require('express');
const reportController = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('ADMIN'));

router.get('/overview', reportController.overview);
router.get('/events', reportController.events);
router.get('/registrations', reportController.registrations);
router.get('/volunteers', reportController.volunteers);
router.get('/export', reportController.exportReport);
router.get('/history', reportController.getReportHistory);

module.exports = router;
