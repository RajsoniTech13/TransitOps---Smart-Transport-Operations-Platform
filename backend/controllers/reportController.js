const { query } = require('../config/database');
const { success } = require('../utils/helpers');
const { AppError } = require('../middleware/errorHandler');
const createCsvWriter = require('csv-writer').createObjectCsvStringifier;
const PDFDocument = require('pdfkit');

/**
 * GET /api/reports/dashboard
 * All KPIs for the dashboard
 */
async function getDashboard(req, res, next) {
  try {
    // Vehicle counts by status
    const vehicleStatuses = await query(
      `SELECT status, COUNT(*)::int AS count FROM vehicles WHERE deleted_at IS NULL GROUP BY status`
    );
    const vehicleMap = {};
    vehicleStatuses.rows.forEach(r => { vehicleMap[r.status] = r.count; });
    const totalVehicles = Object.values(vehicleMap).reduce((a, b) => a + b, 0);

    // Driver counts by status
    const driverStatuses = await query(
      `SELECT status, COUNT(*)::int AS count FROM drivers WHERE deleted_at IS NULL GROUP BY status`
    );
    const driverMap = {};
    driverStatuses.rows.forEach(r => { driverMap[r.status] = r.count; });
    const totalDrivers = Object.values(driverMap).reduce((a, b) => a + b, 0);

    // Trip counts by status
    const tripStatuses = await query(
      `SELECT status, COUNT(*)::int AS count FROM trips GROUP BY status`
    );
    const tripMap = {};
    tripStatuses.rows.forEach(r => { tripMap[r.status] = r.count; });

    // Fleet Utilization: vehicles on trip / total vehicles * 100
    const fleetUtilization = totalVehicles > 0
      ? ((vehicleMap['On Trip'] || 0) / totalVehicles * 100).toFixed(1)
      : '0.0';

    // Open maintenance count
    const { rows: maintRows } = await query(
      `SELECT COUNT(*)::int AS count FROM maintenance_logs WHERE status = 'Open'`
    );

    // Vehicle type distribution
    const vehicleTypes = await query(
      `SELECT type, COUNT(*)::int AS count FROM vehicles WHERE deleted_at IS NULL GROUP BY type ORDER BY count DESC`
    );

    success(res, {
      dashboard: {
        vehicles: {
          total: totalVehicles,
          available: vehicleMap['Available'] || 0,
          onTrip: vehicleMap['On Trip'] || 0,
          inShop: vehicleMap['In Shop'] || 0,
          retired: vehicleMap['Retired'] || 0,
          byType: vehicleTypes.rows,
        },
        drivers: {
          total: totalDrivers,
          available: driverMap['Available'] || 0,
          onTrip: driverMap['On Trip'] || 0,
          offDuty: driverMap['Off Duty'] || 0,
          suspended: driverMap['Suspended'] || 0,
        },
        trips: {
          draft: tripMap['Draft'] || 0,
          dispatched: tripMap['Dispatched'] || 0,
          completed: tripMap['Completed'] || 0,
          cancelled: tripMap['Cancelled'] || 0,
        },
        maintenance: {
          open: maintRows[0].count,
        },
        fleetUtilization: parseFloat(fleetUtilization),
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/reports/vehicle-analytics
 * Per-vehicle: fuel efficiency, operational cost, ROI
 */
async function getVehicleAnalytics(req, res, next) {
  try {
    const { rows } = await query(
      `SELECT
         v.id,
         v.registration_number,
         v.vehicle_name,
         v.type,
         v.status,
         v.acquisition_cost,
         v.current_odometer,
         COALESCE(fuel_agg.total_liters, 0)::numeric AS total_fuel_liters,
         COALESCE(fuel_agg.total_fuel_cost, 0)::numeric AS total_fuel_cost,
         COALESCE(maint_agg.total_maint_cost, 0)::numeric AS total_maintenance_cost,
         COALESCE(trip_agg.total_revenue, 0)::numeric AS total_revenue,
         COALESCE(trip_agg.total_distance, 0)::numeric AS total_distance
       FROM vehicles v
       LEFT JOIN (
         SELECT vehicle_id,
                SUM(liters) AS total_liters,
                SUM(cost) AS total_fuel_cost
         FROM fuel_logs GROUP BY vehicle_id
       ) fuel_agg ON v.id = fuel_agg.vehicle_id
       LEFT JOIN (
         SELECT vehicle_id,
                SUM(cost) AS total_maint_cost
         FROM maintenance_logs GROUP BY vehicle_id
       ) maint_agg ON v.id = maint_agg.vehicle_id
       LEFT JOIN (
         SELECT vehicle_id,
                SUM(revenue) AS total_revenue,
                SUM(CASE WHEN end_odometer IS NOT NULL AND start_odometer IS NOT NULL
                         THEN end_odometer - start_odometer ELSE 0 END) AS total_distance
         FROM trips WHERE status = 'Completed' GROUP BY vehicle_id
       ) trip_agg ON v.id = trip_agg.vehicle_id
       WHERE v.deleted_at IS NULL
       ORDER BY v.vehicle_name`
    );

    // Compute derived metrics
    const analytics = rows.map(r => {
      const fuelEfficiency = r.total_fuel_liters > 0
        ? parseFloat((r.total_distance / r.total_fuel_liters).toFixed(2))
        : null; // km per liter

      const operationalCost = parseFloat((r.total_fuel_cost + r.total_maintenance_cost).toFixed(2));

      const roi = r.acquisition_cost > 0
        ? parseFloat(((r.total_revenue - operationalCost) / r.acquisition_cost * 100).toFixed(2))
        : null;

      return {
        ...r,
        fuelEfficiency,        // km/L
        operationalCost,       // total fuel + maintenance
        roi,                   // percentage
      };
    });

    success(res, { analytics });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/reports/fleet-summary
 * Aggregate fleet metrics
 */
async function getFleetSummary(req, res, next) {
  try {
    const { rows } = await query(
      `SELECT
         COUNT(*)::int AS total_vehicles,
         COUNT(*) FILTER (WHERE status = 'Available')::int AS available_vehicles,
         COUNT(*) FILTER (WHERE status = 'On Trip')::int AS on_trip_vehicles,
         COUNT(*) FILTER (WHERE status = 'In Shop')::int AS in_shop_vehicles,
         COUNT(*) FILTER (WHERE status = 'Retired')::int AS retired_vehicles,
         COALESCE(SUM(acquisition_cost), 0)::numeric AS total_acquisition_cost
       FROM vehicles WHERE deleted_at IS NULL`
    );

    const costRows = await query(
      `SELECT
         COALESCE(SUM(fl.cost), 0)::numeric AS total_fuel_cost,
         COALESCE(SUM(fl.liters), 0)::numeric AS total_fuel_liters,
         COALESCE(SUM(ml.cost), 0)::numeric AS total_maintenance_cost,
         COALESCE(SUM(t.revenue), 0)::numeric AS total_revenue,
         COALESCE(SUM(CASE WHEN t.end_odometer IS NOT NULL AND t.start_odometer IS NOT NULL
                           THEN t.end_odometer - t.start_odometer ELSE 0 END), 0)::numeric AS total_distance
       FROM vehicles v
       LEFT JOIN fuel_logs fl ON v.id = fl.vehicle_id
       LEFT JOIN maintenance_logs ml ON v.id = ml.vehicle_id
       LEFT JOIN trips t ON v.id = t.vehicle_id AND t.status = 'Completed'
       WHERE v.deleted_at IS NULL`
    );

    const c = costRows.rows[0];
    const v = rows.rows[0];
    const totalOpCost = parseFloat((c.total_fuel_cost + c.total_maintenance_cost).toFixed(2));
    const fleetRoi = v.total_acquisition_cost > 0
      ? parseFloat(((c.total_revenue - totalOpCost) / v.total_acquisition_cost * 100).toFixed(2))
      : 0;
    const fleetFuelEff = c.total_fuel_liters > 0
      ? parseFloat((c.total_distance / c.total_fuel_liters).toFixed(2))
      : 0;
    const fleetUtil = v.total_vehicles > 0
      ? parseFloat((v.on_trip_vehicles / v.total_vehicles * 100).toFixed(1))
      : 0;

    success(res, {
      summary: {
        ...v,
        totalFuelCost: c.total_fuel_cost,
        totalFuelLiters: c.total_fuel_liters,
        totalMaintenanceCost: c.total_maintenance_cost,
        totalRevenue: c.total_revenue,
        totalDistance: c.total_distance,
        totalOperationalCost: totalOpCost,
        fleetRoi,
        fleetFuelEfficiency: fleetFuelEff,
        fleetUtilization: fleetUtil,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/reports/export/csv?type=vehicle-analytics
 * CSV export
 */
async function exportCsv(req, res, next) {
  try {
    const type = req.query.type || 'vehicle-analytics';

    if (type === 'vehicle-analytics') {
      const { rows } = await query(
        `SELECT
           v.registration_number, v.vehicle_name, v.type, v.status, v.acquisition_cost,
           COALESCE(fuel_agg.total_liters, 0)::numeric AS total_fuel_liters,
           COALESCE(fuel_agg.total_fuel_cost, 0)::numeric AS total_fuel_cost,
           COALESCE(maint_agg.total_maint_cost, 0)::numeric AS total_maintenance_cost,
           COALESCE(trip_agg.total_revenue, 0)::numeric AS total_revenue,
           COALESCE(trip_agg.total_distance, 0)::numeric AS total_distance
         FROM vehicles v
         LEFT JOIN (SELECT vehicle_id, SUM(liters) AS total_liters, SUM(cost) AS total_fuel_cost FROM fuel_logs GROUP BY vehicle_id) fuel_agg ON v.id = fuel_agg.vehicle_id
         LEFT JOIN (SELECT vehicle_id, SUM(cost) AS total_maint_cost FROM maintenance_logs GROUP BY vehicle_id) maint_agg ON v.id = maint_agg.vehicle_id
         LEFT JOIN (SELECT vehicle_id, SUM(revenue) AS total_revenue, SUM(CASE WHEN end_odometer IS NOT NULL AND start_odometer IS NOT NULL THEN end_odometer - start_odometer ELSE 0 END) AS total_distance FROM trips WHERE status = 'Completed' GROUP BY vehicle_id) trip_agg ON v.id = trip_agg.vehicle_id
         WHERE v.deleted_at IS NULL
         ORDER BY v.vehicle_name`
      );

      const data = rows.map(r => ({
        'Registration Number': r.registration_number,
        'Vehicle Name': r.vehicle_name,
        'Type': r.type,
        'Status': r.status,
        'Acquisition Cost': r.acquisition_cost,
        'Total Fuel (L)': r.total_fuel_liters,
        'Total Fuel Cost': r.total_fuel_cost,
        'Total Maintenance Cost': r.total_maintenance_cost,
        'Total Revenue': r.total_revenue,
        'Total Distance (km)': r.total_distance,
        'Fuel Efficiency (km/L)': r.total_fuel_liters > 0 ? (r.total_distance / r.total_fuel_liters).toFixed(2) : 'N/A',
        'Operational Cost': (r.total_fuel_cost + r.total_maint_cost).toFixed(2),
        'ROI (%)': r.acquisition_cost > 0 ? ((r.total_revenue - r.total_fuel_cost - r.total_maint_cost) / r.acquisition_cost * 100).toFixed(2) : 'N/A',
      }));

      const csvStringifier = createCsvWriter({
        header: Object.keys(data[0] || {}).map(key => ({ id: key, title: key })),
      });
      const csv = csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(data);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=vehicle-analytics.csv');
      return res.send(csv);
    }

    throw new AppError(`Unknown export type: ${type}. Supported: vehicle-analytics`, 400);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/reports/export/pdf
 * PDF export of vehicle analytics
 */
async function exportPdf(req, res, next) {
  try {
    const { rows } = await query(
      `SELECT
         v.registration_number, v.vehicle_name, v.type, v.status, v.acquisition_cost,
         COALESCE(fuel_agg.total_liters, 0)::numeric AS total_fuel_liters,
         COALESCE(fuel_agg.total_fuel_cost, 0)::numeric AS total_fuel_cost,
         COALESCE(maint_agg.total_maint_cost, 0)::numeric AS total_maintenance_cost,
         COALESCE(trip_agg.total_revenue, 0)::numeric AS total_revenue,
         COALESCE(trip_agg.total_distance, 0)::numeric AS total_distance
       FROM vehicles v
       LEFT JOIN (SELECT vehicle_id, SUM(liters) AS total_liters, SUM(cost) AS total_fuel_cost FROM fuel_logs GROUP BY vehicle_id) fuel_agg ON v.id = fuel_agg.vehicle_id
       LEFT JOIN (SELECT vehicle_id, SUM(cost) AS total_maint_cost FROM maintenance_logs GROUP BY vehicle_id) maint_agg ON v.id = maint_agg.vehicle_id
       LEFT JOIN (SELECT vehicle_id, SUM(revenue) AS total_revenue, SUM(CASE WHEN end_odometer IS NOT NULL AND start_odometer IS NOT NULL THEN end_odometer - start_odometer ELSE 0 END) AS total_distance FROM trips WHERE status = 'Completed' GROUP BY vehicle_id) trip_agg ON v.id = trip_agg.vehicle_id
       WHERE v.deleted_at IS NULL
       ORDER BY v.vehicle_name`
    );

    const doc = new PDFDocument({ margin: 40, size: 'A4', landscape: true });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=vehicle-analytics.pdf');
    doc.pipe(res);

    doc.fontSize(18).text('TransitOps — Vehicle Analytics Report', { align: 'center' });
    doc.fontSize(10).text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
    doc.moveDown(1);

    // Table
    const cols = ['Reg No', 'Name', 'Type', 'Status', 'Fuel(L)', 'Fuel $', 'Maint $', 'Revenue', 'Dist(km)', 'km/L', 'Op Cost', 'ROI%'];
    const colWidths = [80, 80, 60, 55, 45, 50, 50, 60, 55, 40, 55, 45];
    const startX = 40;
    let y = doc.y;

    // Header row
    doc.fontSize(7).fillColor('#1c1917');
    let x = startX;
    cols.forEach((col, i) => {
      doc.text(col, x, y, { width: colWidths[i], align: 'left' });
      x += colWidths[i];
    });
    y += 15;
    doc.moveTo(startX, y).lineTo(startX + colWidths.reduce((a, b) => a + b, 0), y).stroke('#e7e5e4');
    y += 5;

    // Data rows
    doc.fontSize(7).fillColor('#44403c');
    for (const r of rows) {
      const fuelEff = r.total_fuel_liters > 0 ? (r.total_distance / r.total_fuel_liters).toFixed(1) : '-';
      const opCost = (r.total_fuel_cost + r.total_maint_cost).toFixed(0);
      const roi = r.acquisition_cost > 0 ? ((r.total_revenue - r.total_fuel_cost - r.total_maint_cost) / r.acquisition_cost * 100).toFixed(1) : '-';

      const vals = [
        r.registration_number, r.vehicle_name, r.type, r.status,
        r.total_fuel_liters.toString(), r.total_fuel_cost.toFixed(0),
        r.total_maint_cost.toFixed(0), r.total_revenue.toFixed(0),
        r.total_distance.toFixed(0), fuelEff, opCost, roi
      ];

      x = startX;
      for (let i = 0; i < vals.length; i++) {
        doc.text(vals[i], x, y, { width: colWidths[i], align: 'left' });
        x += colWidths[i];
      }
      y += 14;

      // Page break
      if (y > 540) {
        doc.addPage({ margin: 40, size: 'A4', landscape: true });
        y = 40;
      }
    }

    doc.end();
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/reports/license-expiry-alerts
 * Drivers with expiring licenses
 */
async function getLicenseExpiryAlerts(req, res, next) {
  try {
    const days = parseInt(req.query.days, 10) || parseInt(process.env.LICENSE_EXPIRY_WARNING_DAYS, 10) || 30;
    const { query: q } = require('../config/database');
    const { rows } = await q(
      `SELECT * FROM drivers
       WHERE license_expiry_date BETWEEN CURRENT_DATE AND CURRENT_DATE + $1
         AND deleted_at IS NULL
       ORDER BY license_expiry_date ASC`,
      [days]
    );
    success(res, { alerts: rows, warningDays: days });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboard, getVehicleAnalytics, getFleetSummary,
  exportCsv, exportPdf, getLicenseExpiryAlerts
};
