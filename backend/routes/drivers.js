const express = require('express');
const router = express.Router();
const {
  createDriver, getAllDrivers, getDriverById,
  updateDriver, deleteDriver, getAvailableDrivers
} = require('../controllers/driverController');
const { authenticate } = require('../middleware/auth');
const { restrict } = require('../middleware/rbac');

router.use(authenticate);

// Fleet Manager: full CRUD
router.post('/', restrict('Fleet Manager'), createDriver);
router.put('/:id', restrict('Fleet Manager'), updateDriver);
router.delete('/:id', restrict('Fleet Manager'), deleteDriver);

// All authenticated users: read
router.get('/', getAllDrivers);
router.get('/available', getAvailableDrivers);
router.get('/:id', getDriverById);

module.exports = router;
