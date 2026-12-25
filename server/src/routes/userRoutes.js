const express = require('express');
const userController = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { mongoIdParam, updateProfileValidator } = require('../validators/schemas');

const router = express.Router();

router.use(protect);

router.get('/profile', userController.getProfile);
router.put('/profile', updateProfileValidator, validate, userController.updateProfile);

router.get('/', authorize('ADMIN'), userController.listUsers);
router.get('/:id', authorize('ADMIN'), mongoIdParam('id'), validate, userController.getUserById);
router.patch('/:id/status', authorize('ADMIN'), mongoIdParam('id'), validate, userController.toggleUserStatus);

module.exports = router;
