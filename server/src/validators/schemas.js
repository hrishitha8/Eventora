const { body, param } = require('express-validator');
const { EVENT_CATEGORIES, EVENT_STATUSES } = require('../models/Event');
const { REGISTRATION_STATUSES, PARTICIPATION_STATUSES } = require('../models/Registration');
const { VOLUNTEER_ROLES, APPLICATION_STATUSES } = require('../models/VolunteerApplication');

const mongoIdParam = (name = 'id') =>
  param(name).isMongoId().withMessage(`Invalid ${name} identifier.`);

const registerValidator = [
  body('fullName')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters.'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('phone')
    .trim()
    .matches(/^[+\d\s().-]{7,25}$/)
    .withMessage('Please provide a valid phone number.'),
  body('password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be at least 8 characters long.')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/)
    .withMessage('Password must include uppercase, lowercase, and a number.'),
  body('confirmPassword')
    .custom((value, { req }) => value === req.body.password)
    .withMessage('Passwords do not match.'),
  body('organization')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 150 })
    .withMessage('Organization cannot exceed 150 characters.'),
  body('skills')
    .optional()
    .custom((v) => Array.isArray(v) || typeof v === 'string')
    .withMessage('Skills must be a list or comma-separated string.'),
];

const loginValidator = [
  body('email').trim().isEmail().withMessage('Please provide a valid email address.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.'),
];

const forgotPasswordValidator = [
  body('email').trim().isEmail().withMessage('Please provide a valid email address.').normalizeEmail(),
];

const resetPasswordValidator = [
  body('token').trim().notEmpty().withMessage('Reset token is required.'),
  body('password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be at least 8 characters long.')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/)
    .withMessage('Password must include uppercase, lowercase, and a number.'),
];

const updateProfileValidator = [
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters.'),
  body('phone')
    .optional()
    .trim()
    .matches(/^[+\d\s().-]{7,25}$/)
    .withMessage('Please provide a valid phone number.'),
  body('organization')
    .optional()
    .trim()
    .isLength({ max: 150 })
    .withMessage('Organization cannot exceed 150 characters.'),
  body('bio').optional().trim().isLength({ max: 500 }).withMessage('Bio cannot exceed 500 characters.'),
];

const eventCreateValidator = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 150 })
    .withMessage('Event title must be between 3 and 150 characters.'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Event description must be between 10 and 5000 characters.'),
  body('category')
    .isIn(EVENT_CATEGORIES)
    .withMessage(`Category must be one of: ${EVENT_CATEGORIES.join(', ')}`),
  body('eventDate').isISO8601().withMessage('Please provide a valid event date.'),
  body('startTime')
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage('Start time must be in HH:MM format.'),
  body('endTime')
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage('End time must be in HH:MM format.'),
  body('venue').trim().isLength({ min: 2, max: 200 }).withMessage('Venue is required.'),
  body('totalSeats')
    .isInt({ min: 1, max: 100000 })
    .withMessage('Total seats must be a positive integer.'),
  body('registrationDeadline')
    .isISO8601()
    .withMessage('Please provide a valid registration deadline.'),
  body('organizer').trim().isLength({ min: 2, max: 150 }).withMessage('Organizer is required.'),
  body('status').optional().isIn(EVENT_STATUSES).withMessage('Invalid event status.'),
  body('volunteerSlotsNeeded').optional().isInt({ min: 0, max: 10000 }),
  body('isFeatured').optional().isBoolean(),
];

const eventUpdateValidator = [
  mongoIdParam('id'),
  body('title').optional().trim().isLength({ min: 3, max: 150 }),
  body('description').optional().trim().isLength({ min: 10, max: 5000 }),
  body('category').optional().isIn(EVENT_CATEGORIES),
  body('eventDate').optional().isISO8601(),
  body('startTime').optional().matches(/^([01]\d|2[0-3]):[0-5]\d$/),
  body('endTime').optional().matches(/^([01]\d|2[0-3]):[0-5]\d$/),
  body('venue').optional().trim().isLength({ min: 2, max: 200 }),
  body('totalSeats').optional().isInt({ min: 1, max: 100000 }),
  body('registrationDeadline').optional().isISO8601(),
  body('organizer').optional().trim().isLength({ min: 2, max: 150 }),
  body('status').optional().isIn(EVENT_STATUSES),
  body('volunteerSlotsNeeded').optional().isInt({ min: 0, max: 10000 }),
  body('isFeatured').optional().isBoolean(),
];

const registrationCreateValidator = [
  body('eventId').isMongoId().withMessage('A valid event ID is required.'),
  body('notes').optional().trim().isLength({ max: 500 }),
];

const registrationStatusValidator = [
  mongoIdParam('id'),
  body('status').optional().isIn(REGISTRATION_STATUSES).withMessage('Invalid registration status.'),
  body('participationStatus')
    .optional()
    .isIn(PARTICIPATION_STATUSES)
    .withMessage('Invalid participation status.'),
  body('reviewNote').optional().trim().isLength({ max: 500 }),
];

const volunteerApplyValidator = [
  body('eventId').isMongoId().withMessage('A valid event ID is required.'),
  body('fullName').trim().isLength({ min: 2, max: 100 }).withMessage('Full name is required.'),
  body('email').trim().isEmail().withMessage('Valid email is required.').normalizeEmail(),
  body('phone')
    .trim()
    .matches(/^[+\d\s().-]{7,25}$/)
    .withMessage('Valid phone number is required.'),
  body('preferredRole').isIn(VOLUNTEER_ROLES).withMessage('Invalid preferred volunteer role.'),
  body('availability').trim().isLength({ min: 2, max: 300 }).withMessage('Availability is required.'),
  body('motivation')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Motivation must be at least 10 characters.'),
  body('previousExperience').optional().trim().isLength({ max: 1500 }),
  body('supportingDocumentId').optional({ checkFalsy: true }).isMongoId(),
];

const volunteerStatusValidator = [
  mongoIdParam('id'),
  body('status').optional().isIn(APPLICATION_STATUSES).withMessage('Invalid volunteer status.'),
  body('participationStatus').optional().isIn(['Not Marked', 'Participated', 'Absent']),
  body('reviewNote').optional().trim().isLength({ max: 500 }),
];

const contactValidator = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name is required.'),
  body('email').trim().isEmail().withMessage('Valid email is required.').normalizeEmail(),
  body('subject').trim().isLength({ min: 3, max: 150 }).withMessage('Subject is required.'),
  body('message').trim().isLength({ min: 10, max: 2000 }).withMessage('Message must be at least 10 characters.'),
];

module.exports = {
  mongoIdParam,
  registerValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  updateProfileValidator,
  eventCreateValidator,
  eventUpdateValidator,
  registrationCreateValidator,
  registrationStatusValidator,
  volunteerApplyValidator,
  volunteerStatusValidator,
  contactValidator,
};
