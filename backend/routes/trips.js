const express = require('express');
const router = express.Router();
const {
  createTrip, getAllTrips, getTripById, updateTrip, deleteTrip,
  dispatchTrip, completeTrip, cancelTrip
} = require('../controllers/tripController');
const { authenticate } = require('../middleware/auth');
const { restrict } = require('../middleware/rbac');

router.use(authenticate);

// Fleet Manager & Driver: create, edit draft trips
router.post('/', restrict('Fleet Manager', 'Driver'), createTrip);
router.put('/:id', restrict('Fleet Manager', 'Driver'), updateTrip);
router.delete('/:id', restrict('Fleet Manager'), deleteTrip);

// Dispatch / Complete / Cancel — Fleet Manager & Driver
router.patch('/:id/dispatch', restrict('Fleet Manager', 'Driver'), dispatchTrip);
router.patch('/:id/complete', restrict('Fleet Manager', 'Driver'), completeTrip);
router.patch('/:id/cancel', restrict('Fleet Manager', 'Driver'), cancelTrip);

// All authenticated users: read
router.get('/', getAllTrips);
router.get('/:id', getTripById);

module.exports = router;
