const express = require('express');
const router = express.Router();
const { createDocument, getAllDocuments, getDocumentById, deleteDocument } = require('../controllers/documentController');
const { authenticate } = require('../middleware/auth');
const { restrict } = require('../middleware/rbac');

router.use(authenticate);

// Fleet Manager: manage documents
router.post('/', restrict('Fleet Manager'), createDocument);
router.delete('/:id', restrict('Fleet Manager'), deleteDocument);

// All authenticated users: read
router.get('/', getAllDocuments);
router.get('/:id', getDocumentById);

module.exports = router;
