const express = require('express');
const router = express.Router();
const {
  getDashboard, getVehicleAnalytics, getFleetSummary,
  exportCsv, exportPdf, getLicenseExpiryAlerts
} = require('../controllers/reportController');
const { authenticate } = require('../middleware/auth');

// All authenticated users can view reports
router.use(authenticate);

router.get('/dashboard', getDashboard);
router.get('/vehicle-analytics', getVehicleAnalytics);
router.get('/fleet-summary', getFleetSummary);
router.get('/license-expiry-alerts', getLicenseExpiryAlerts);
router.get('/export/csv', exportCsv);
router.get('/export/pdf', exportPdf);

module.exports = router;
