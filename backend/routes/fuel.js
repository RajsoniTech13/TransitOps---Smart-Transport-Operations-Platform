const express = require('express');
const router = express.Router();
const { createFuelLog, getAllFuelLogs, getFuelLogById, deleteFuelLog } = require('../controllers/fuelController');
const { authenticate } = require('../middleware/auth');
const { restrict } = require('../middleware/rbac');

router.use(authenticate);

// Fleet Manager & Driver: create & delete
router.post('/', restrict('Fleet Manager', 'Driver'), createFuelLog);
router.delete('/:id', restrict('Fleet Manager'), deleteFuelLog);

// All authenticated users: read
router.get('/', getAllFuelLogs);
router.get('/:id', getFuelLogById);

module.exports = router;
