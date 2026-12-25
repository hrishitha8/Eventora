const mongoose = require('mongoose');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const ApiError = require('../utils/ApiError');
const { supportsTransactions } = require('../config/db');

/**
 * Safely updates a registration's status and keeps event.availableSeats in sync.
 * Uses a MongoDB transaction when running against a replica set / Atlas cluster,
 * and falls back to atomic conditional updates on standalone MongoDB.
 */
const transitionRegistrationStatus = async ({
  registrationId,
  newStatus,
  reviewNote = '',
  reviewerId,
}) => {
  const applyTransition = async (session = null) => {
    const queryOpts = session ? { session } : {};
    const registration = await Registration.findById(registrationId, null, queryOpts);
    if (!registration) {
      throw new ApiError(404, 'Registration not found.');
    }

    const oldStatus = registration.status;
    if (oldStatus === newStatus) {
      return { registration, oldStatus, changed: false };
    }

    const eventId = registration.event;

    // Reserving a seat when moving into Approved (if not already reserved)
    if (newStatus === 'Approved' && !registration.seatReserved) {
      const updatedEvent = await Event.findOneAndUpdate(
        { _id: eventId, availableSeats: { $gte: 1 } },
        { $inc: { availableSeats: -1 } },
        { new: true, ...queryOpts }
      );
      if (!updatedEvent) {
        throw new ApiError(409, 'No available seats remaining for this event.');
      }
      registration.seatReserved = true;
    }

    // Releasing a seat when leaving Approved into Rejected or Cancelled
    if (
      oldStatus === 'Approved' &&
      (newStatus === 'Rejected' || newStatus === 'Cancelled' || newStatus === 'Pending') &&
      registration.seatReserved
    ) {
      await Event.findOneAndUpdate(
        { _id: eventId },
        [
          {
            $set: {
              availableSeats: {
                $min: ['$totalSeats', { $add: ['$availableSeats', 1] }],
              },
            },
          },
        ],
        { new: true, ...queryOpts }
      );
      registration.seatReserved = false;
    }

    registration.status = newStatus;
    if (reviewNote !== undefined) {
      registration.reviewNote = reviewNote;
    }
    registration.reviewedBy = reviewerId;
    registration.reviewedAt = new Date();
    await registration.save(queryOpts);

    return { registration, oldStatus, changed: true };
  };

  if (supportsTransactions()) {
    const session = await mongoose.startSession();
    try {
      let result;
      await session.withTransaction(async () => {
        result = await applyTransition(session);
      });
      return result;
    } finally {
      await session.endSession();
    }
  }

  return applyTransition(null);
};

/**
 * Safely cancels a user's own registration and releases any reserved seat.
 */
const cancelOwnRegistration = async ({ registrationId, userId }) => {
  const applyCancel = async (session = null) => {
    const queryOpts = session ? { session } : {};
    const registration = await Registration.findById(registrationId, null, queryOpts);
    if (!registration) {
      throw new ApiError(404, 'Registration not found.');
    }
    if (registration.user.toString() !== userId.toString()) {
      throw new ApiError(403, 'You can only cancel your own registrations.');
    }
    if (registration.status === 'Cancelled') {
      throw new ApiError(400, 'This registration is already cancelled.');
    }

    const oldStatus = registration.status;
    if (registration.seatReserved) {
      await Event.findOneAndUpdate(
        { _id: registration.event },
        [
          {
            $set: {
              availableSeats: {
                $min: ['$totalSeats', { $add: ['$availableSeats', 1] }],
              },
            },
          },
        ],
        { new: true, ...queryOpts }
      );
      registration.seatReserved = false;
    }

    registration.status = 'Cancelled';
    await registration.save(queryOpts);
    return { registration, oldStatus };
  };

  if (supportsTransactions()) {
    const session = await mongoose.startSession();
    try {
      let result;
      await session.withTransaction(async () => {
        result = await applyCancel(session);
      });
      return result;
    } finally {
      await session.endSession();
    }
  }

  return applyCancel(null);
};

module.exports = { transitionRegistrationStatus, cancelOwnRegistration };
