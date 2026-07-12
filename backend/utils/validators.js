const { AppError } = require('../middleware/errorHandler');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');

/**
 * Validate trip creation rules before dispatch
 * Called when creating OR dispatching a trip
 */
async function validateTripForDispatch(vehicle_id, driver_id, cargo_weight) {
  // 1. Check vehicle exists
  const vehicle = await Vehicle.findById(vehicle_id);
  if (!vehicle) {
    throw new AppError('Vehicle not found.', 404);
  }

  // 2. Retired or In Shop vehicles cannot be dispatched
  if (vehicle.status === 'Retired') {
    throw new AppError(`Vehicle '${vehicle.vehicle_name}' is retired and cannot be dispatched.`, 400);
  }
  if (vehicle.status === 'In Shop') {
    throw new AppError(`Vehicle '${vehicle.vehicle_name}' is currently in the shop for maintenance.`, 400);
  }
  if (vehicle.status === 'On Trip') {
    throw new AppError(`Vehicle '${vehicle.vehicle_name}' is already on a trip.`, 400);
  }

  // 3. Check driver exists
  const driver = await Driver.findById(driver_id);
  if (!driver) {
    throw new AppError('Driver not found.', 404);
  }

  // 4. Suspended drivers cannot be assigned
  if (driver.status === 'Suspended') {
    throw new AppError(`Driver '${driver.name}' is suspended and cannot be assigned to trips.`, 400);
  }

  // 5. Expired license check
  if (new Date(driver.license_expiry_date) < new Date()) {
    throw new AppError(`Driver '${driver.name}' has an expired license (expired: ${driver.license_expiry_date}).`, 400);
  }

  // 6. Driver already on trip
  if (driver.status === 'On Trip') {
    throw new AppError(`Driver '${driver.name}' is already on a trip.`, 400);
  }

  // 7. Off Duty driver
  if (driver.status === 'Off Duty') {
    throw new AppError(`Driver '${driver.name}' is currently off duty.`, 400);
  }

  // 8. Cargo weight check
  if (cargo_weight > vehicle.max_load_capacity) {
    throw new AppError(
      `Cargo weight (${cargo_weight} kg) exceeds vehicle's maximum capacity (${vehicle.max_load_capacity} kg).`,
      400
    );
  }

  return { vehicle, driver };
}

/**
 * Validate that a trip can be completed
 */
async function validateTripCompletion(trip) {
  if (trip.status === 'Completed') {
    throw new AppError('This trip is already completed.', 400);
  }
  if (trip.status === 'Cancelled') {
    throw new AppError('Cannot complete a cancelled trip.', 400);
  }
  if (trip.status === 'Draft') {
    throw new AppError('Dispatch the trip before completing it.', 400);
  }
}

/**
 * Validate that a trip can be cancelled
 */
async function validateTripCancellation(trip) {
  if (trip.status === 'Completed') {
    throw new AppError('Cannot cancel a completed trip.', 400);
  }
  if (trip.status === 'Cancelled') {
    throw new AppError('This trip is already cancelled.', 400);
  }
  if (trip.status === 'Draft') {
    throw new AppError('Draft trips should be deleted, not cancelled.', 400);
  }
}

module.exports = { validateTripForDispatch, validateTripCompletion, validateTripCancellation };
