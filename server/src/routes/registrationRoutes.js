const express = require('express');
const registrationController = require('../controllers/registrationController');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const {
  mongoIdParam,
  registrationCreateValidator,
  registrationStatusValidator,
} = require('../validators/schemas');

const router = express.Router();

router.use(protect);

router.post('/', registrationCreateValidator, validate, registrationController.createRegistration);
router.get('/my', registrationController.getMyRegistrations);
router.get('/', authorize('ADMIN'), registrationController.listAllRegistrations);
router.patch(
  '/:id/status',
  authorize('ADMIN'),
  registrationStatusValidator,
  validate,
  registrationController.updateRegistrationStatus
);
router.delete('/:id', mongoIdParam('id'), validate, registrationController.deleteOrCancelRegistration);

module.exports = router;
