const express = require('express');
const documentController = require('../controllers/documentController');
const { protect } = require('../middleware/auth');
const { uploadDocument } = require('../middleware/upload');
const { validate } = require('../middleware/validate');
const { mongoIdParam } = require('../validators/schemas');

const router = express.Router();

router.use(protect);

router.post(
  '/upload',
  (req, _res, next) => {
    req.uploadFolder = req.user.role === 'ADMIN' ? 'events' : 'volunteers';
    next();
  },
  uploadDocument.single('file'),
  documentController.uploadDoc
);
router.get('/', documentController.listDocuments);
router.get('/:id/download', mongoIdParam('id'), validate, documentController.downloadDocument);
router.delete('/:id', mongoIdParam('id'), validate, documentController.deleteDocument);

module.exports = router;
