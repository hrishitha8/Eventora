const express = require('express');
const volunteerController = require('../controllers/volunteerController');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const {
  mongoIdParam,
  volunteerApplyValidator,
  volunteerStatusValidator,
} = require('../validators/schemas');

const router = express.Router();

router.use(protect);

router.post('/apply', volunteerApplyValidator, validate, volunteerController.applyVolunteer);
router.get('/my', volunteerController.getMyApplications);
router.patch('/:id/withdraw', mongoIdParam('id'), validate, volunteerController.withdrawApplication);
router.get('/', authorize('ADMIN'), volunteerController.listAllApplications);
router.get('/:id', mongoIdParam('id'), validate, volunteerController.getApplicationById);
router.patch(
  '/:id/status',
  authorize('ADMIN'),
  volunteerStatusValidator,
  validate,
  volunteerController.updateApplicationStatus
);

module.exports = router;
