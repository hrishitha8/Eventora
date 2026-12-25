const fs = require('fs');
const path = require('path');
const Document = require('../models/Document');
const Event = require('../models/Event');
const VolunteerApplication = require('../models/VolunteerApplication');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { resolveSafeUploadPath, safeUnlink } = require('../middleware/upload');
const { logActivity } = require('../utils/logger');

const uploadDoc = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please attach a file to upload.');
  }

  const {
    documentType = req.user.role === 'ADMIN' ? 'Event Document' : 'Volunteer Supporting Document',
    description = '',
    eventId = null,
    volunteerApplicationId = null,
  } = req.body;

  // Non-admins can only upload supporting documents
  const effectiveType =
    req.user.role === 'ADMIN' ? documentType : 'Volunteer Supporting Document';

  if (eventId) {
    const exists = await Event.exists({ _id: eventId });
    if (!exists) {
      safeUnlink(req.file.path);
      throw new ApiError(404, 'Referenced event does not exist.');
    }
  }

  if (volunteerApplicationId) {
    const app = await VolunteerApplication.findById(volunteerApplicationId);
    if (!app) {
      safeUnlink(req.file.path);
      throw new ApiError(404, 'Referenced volunteer application does not exist.');
    }
    if (app.user.toString() !== req.user._id.toString() && req.user.role !== 'ADMIN') {
      safeUnlink(req.file.path);
      throw new ApiError(403, 'Not authorized to attach a document to this application.');
    }
  }

  const storageDir = req._resolvedUploadFolder || 'documents';
  const doc = await Document.create({
    originalName: path.basename(req.file.originalname).slice(0, 255),
    storedName: req.file.filename,
    storageDir,
    mimeType: req.file.mimetype,
    sizeBytes: req.file.size,
    documentType: effectiveType,
    description,
    uploadedBy: req.user._id,
    event: eventId || null,
    volunteerApplication: volunteerApplicationId || null,
    isPrivate: true,
  });

  if (volunteerApplicationId) {
    await VolunteerApplication.findByIdAndUpdate(volunteerApplicationId, {
      supportingDocument: doc._id,
    });
  }

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'DOCUMENT_UPLOADED',
    entityType: 'Document',
    entityId: doc._id,
    description: `${req.user.fullName} uploaded "${doc.originalName}" (${doc.documentType}).`,
    ipAddress: req.ip,
  });

  res.status(201).json({
    success: true,
    message: 'Document uploaded successfully.',
    data: { document: doc },
  });
});

const listDocuments = asyncHandler(async (req, res) => {
  const { eventId, documentType, page = 1, limit = 20 } = req.query;
  const filter = {};

  if (req.user.role !== 'ADMIN') {
    filter.$or = [
      { uploadedBy: req.user._id },
      { documentType: { $in: ['Event Document', 'Guidelines'] } },
    ];
  }
  if (eventId) filter.event = eventId;
  if (documentType) filter.documentType = documentType;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));

  const [documents, total] = await Promise.all([
    Document.find(filter)
      .populate('uploadedBy', 'fullName email role')
      .populate('event', 'title category eventDate')
      .populate('volunteerApplication', 'preferredRole status')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Document.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      documents,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    },
  });
});

const downloadDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) {
    throw new ApiError(404, 'Document not found.');
  }

  const isOwner = doc.uploadedBy.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'ADMIN';
  const isEventGuide = ['Event Document', 'Guidelines'].includes(doc.documentType);

  if (!isAdmin && !isOwner && !isEventGuide) {
    throw new ApiError(403, 'You are not authorized to download this document.');
  }

  const filePath = resolveSafeUploadPath(doc.storageDir, doc.storedName);
  if (!fs.existsSync(filePath)) {
    throw new ApiError(404, 'Document file is missing from storage.');
  }

  const safeDownloadName = doc.originalName.replace(/["\r\n]/g, '_');
  res.setHeader('Content-Type', doc.mimeType || 'application/octet-stream');
  res.setHeader('Content-Disposition', `attachment; filename="${safeDownloadName}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: 'Failed to stream document.' });
    }
  });
  stream.pipe(res);
});

const deleteDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) {
    throw new ApiError(404, 'Document not found.');
  }

  if (req.user.role !== 'ADMIN' && doc.uploadedBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You are not authorized to delete this document.');
  }

  try {
    const filePath = resolveSafeUploadPath(doc.storageDir, doc.storedName);
    safeUnlink(filePath);
  } catch {
    // proceed with DB cleanup
  }

  if (doc.volunteerApplication) {
    await VolunteerApplication.findByIdAndUpdate(doc.volunteerApplication, {
      supportingDocument: null,
    });
  }

  await Document.findByIdAndDelete(doc._id);

  await logActivity({
    actor: req.user._id,
    actorRole: req.user.role,
    action: 'DOCUMENT_DELETED',
    entityType: 'Document',
    entityId: doc._id,
    description: `${req.user.fullName} deleted document "${doc.originalName}".`,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: 'Document deleted successfully.',
  });
});

module.exports = { uploadDoc, listDocuments, downloadDocument, deleteDocument };
