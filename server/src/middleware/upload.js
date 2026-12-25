const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const ALLOWED_DOC_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'text/csv',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const ALLOWED_DOC_EXTS = new Set([
  '.pdf',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.txt',
  '.csv',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
]);

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const sanitizeFolder = (folder) => {
  if (folder === 'events' || folder === 'volunteers' || folder === 'images') {
    return folder;
  }
  return 'documents';
};

const createStorage = (defaultFolder = 'documents') =>
  multer.diskStorage({
    destination(req, _file, cb) {
      const requested = sanitizeFolder(req.body?.storageDir || req.uploadFolder || defaultFolder);
      const targetDir = path.join(env.UPLOAD_ROOT, requested);
      ensureDir(targetDir);
      req._resolvedUploadFolder = requested;
      cb(null, targetDir);
    },
    filename(_req, file, cb) {
      const ext = path.extname(file.originalname).toLowerCase().replace(/[^a-z0-9.]/g, '');
      const safeExt = ALLOWED_DOC_EXTS.has(ext) ? ext : '';
      cb(null, `${uuidv4()}${safeExt}`);
    },
  });

const documentFileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_DOC_MIMES.has(file.mimetype) || !ALLOWED_DOC_EXTS.has(ext)) {
    return cb(
      new ApiError(
        400,
        'Invalid file type. Allowed: PDF, DOC, DOCX, XLS, XLSX, TXT, CSV, JPG, PNG, WEBP.'
      )
    );
  }
  return cb(null, true);
};

const imageFileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_IMAGE_MIMES.has(file.mimetype) || !ALLOWED_IMAGE_EXTS.has(ext)) {
    return cb(new ApiError(400, 'Invalid image format. Allowed: JPG, PNG, WEBP.'));
  }
  return cb(null, true);
};

const maxBytes = env.UPLOAD_MAX_SIZE_MB * 1024 * 1024;

const uploadDocument = multer({
  storage: createStorage('documents'),
  limits: { fileSize: maxBytes, files: 1 },
  fileFilter: documentFileFilter,
});

const uploadVolunteerDoc = multer({
  storage: createStorage('volunteers'),
  limits: { fileSize: maxBytes, files: 1 },
  fileFilter: documentFileFilter,
});

const uploadEventImage = multer({
  storage: createStorage('images'),
  limits: { fileSize: maxBytes, files: 1 },
  fileFilter: imageFileFilter,
});

const safeUnlink = (filePath) => {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // ignore cleanup failure
  }
};

const resolveSafeUploadPath = (storageDir, storedName) => {
  const folder = sanitizeFolder(storageDir);
  const safeName = path.basename(storedName);
  const baseDir = path.resolve(env.UPLOAD_ROOT, folder);
  const resolved = path.resolve(baseDir, safeName);
  if (!resolved.startsWith(baseDir + path.sep)) {
    throw new ApiError(400, 'Invalid file path detected.');
  }
  return resolved;
};

// Ensure base upload folders exist on boot
['events', 'volunteers', 'documents', 'images'].forEach((dir) =>
  ensureDir(path.join(env.UPLOAD_ROOT, dir))
);

module.exports = {
  uploadDocument,
  uploadVolunteerDoc,
  uploadEventImage,
  safeUnlink,
  resolveSafeUploadPath,
};
