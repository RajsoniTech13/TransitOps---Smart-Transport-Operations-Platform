const express = require('express');
const router = express.Router();
const {
  createMaintenance, getAllMaintenance, getMaintenanceById, completeMaintenance
} = require('../controllers/maintenanceController');
const { authenticate } = require('../middleware/auth');
const { restrict } = require('../middleware/rbac');

router.use(authenticate);

// Fleet Manager: create & complete
router.post('/', restrict('Fleet Manager'), createMaintenance);
router.patch('/:id/complete', restrict('Fleet Manager'), completeMaintenance);

// All authenticated users: read
router.get('/', getAllMaintenance);
router.get('/:id', getMaintenanceById);

module.exports = router;
