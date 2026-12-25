const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/user', dashboardController.getUserDashboard);
router.get('/admin', authorize('ADMIN'), dashboardController.getAdminDashboard);

module.exports = router;
