const VehicleDocument = require('../models/VehicleDocument');
const Vehicle = require('../models/Vehicle');
const { success, created, paginated, parsePagination } = require('../utils/helpers');
const { AppError } = require('../middleware/errorHandler');

async function createDocument(req, res, next) {
  try {
    const { vehicle_id, document_name, document_url, expiry_date } = req.body;

    if (!vehicle_id || !document_name || !document_url) {
      throw new AppError('vehicle_id, document_name, and document_url are required.', 400);
    }

    const vehicle = await Vehicle.findById(vehicle_id);
    if (!vehicle) throw new AppError('Vehicle not found.', 404);

    const doc = await VehicleDocument.create({ vehicle_id, document_name, document_url, expiry_date });
    created(res, { document: doc });
  } catch (err) {
    next(err);
  }
}

async function getAllDocuments(req, res, next) {
  try {
    const { vehicle_id, page, limit } = {
      ...parsePagination(req.query),
      vehicle_id: req.query.vehicle_id,
    };
    const rows = await VehicleDocument.findAll({ vehicle_id, page, limit });
    paginated(res, rows, page, limit, rows.length);
  } catch (err) {
    next(err);
  }
}

async function getDocumentById(req, res, next) {
  try {
    const doc = await VehicleDocument.findById(req.params.id);
    if (!doc) throw new AppError('Document not found.', 404);
    success(res, { document: doc });
  } catch (err) {
    next(err);
  }
}

async function deleteDocument(req, res, next) {
  try {
    const result = await VehicleDocument.delete(req.params.id);
    if (!result) throw new AppError('Document not found.', 404);
    success(res, { message: 'Document deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { createDocument, getAllDocuments, getDocumentById, deleteDocument };
