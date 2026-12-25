const express = require('express');
const notificationController = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { mongoIdParam } = require('../validators/schemas');

const router = express.Router();

router.use(protect);

router.get('/', notificationController.listNotifications);
router.patch('/read-all', notificationController.markAllAsRead);
router.patch('/:id/read', mongoIdParam('id'), validate, notificationController.markAsRead);
router.delete('/:id', mongoIdParam('id'), validate, notificationController.deleteNotification);

module.exports = router;
