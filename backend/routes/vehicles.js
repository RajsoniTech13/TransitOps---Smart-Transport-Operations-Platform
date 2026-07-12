const express = require('express');
const router = express.Router();
const {
  createVehicle, getAllVehicles, getVehicleById,
  updateVehicle, deleteVehicle, getAvailableVehicles
} = require('../controllers/vehicleController');
const { authenticate } = require('../middleware/auth');
const { restrict } = require('../middleware/rbac');

router.use(authenticate);

// Fleet Manager: full CRUD
router.post('/', restrict('Fleet Manager'), createVehicle);
router.put('/:id', restrict('Fleet Manager'), updateVehicle);
router.delete('/:id', restrict('Fleet Manager'), deleteVehicle);

// All authenticated users: read
router.get('/', getAllVehicles);
router.get('/available', getAvailableVehicles);
router.get('/:id', getVehicleById);

module.exports = router;
