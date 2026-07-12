const fs = require('fs');
const path = require('path');
const { addDays, subDays } = require('date-fns');

// --- Helper Functions ---
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomDate = (start, end) => new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));

// --- Data Generation ---
const NUM_VEHICLES = 30;
const NUM_DRIVERS = 25;
const NUM_TRIPS = 150;

const vehicleModels = ['Volvo FH16', 'Scania R500', 'Mercedes-Benz Actros', 'Ford Transit', 'Toyota HiAce'];
const vehicleTypes = ['Heavy Truck', 'Medium Truck', 'Van', 'Bus'];
const regions = ['North', 'South', 'East', 'West', 'Central'];
const vehicleStatuses = ['Available', 'On Trip', 'In Shop', 'Retired'];

const driverNames = ['John Doe', 'Jane Smith', 'Michael Johnson', 'Sarah Williams', 'David Brown', 'Emily Davis', 'James Miller', 'Linda Wilson'];
const driverStatuses = ['Available', 'On Trip', 'Off Duty', 'Suspended'];

const tripStatuses = ['Draft', 'Dispatched', 'Completed', 'Cancelled'];
const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose'];

// 1. Users
const users = [
  { id: 1, email: 'admin@transitops.com', role: 'Fleet Manager', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 2, email: 'driver@transitops.com', role: 'Driver', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 3, email: 'safety@transitops.com', role: 'Safety Officer', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 4, email: 'finance@transitops.com', role: 'Financial Analyst', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

// 2. Vehicles
const vehicles = Array.from({ length: NUM_VEHICLES }).map((_, i) => ({
  id: i + 1,
  registrationNumber: `REG-${1000 + i}`,
  vehicleName: `Fleet-${i + 1}`,
  model: randomItem(vehicleModels),
  type: randomItem(vehicleTypes),
  maxLoadCapacity: randomInt(1000, 25000),
  currentOdometer: randomInt(10000, 150000),
  acquisitionCost: randomInt(25000, 120000),
  status: randomItem(vehicleStatuses),
  region: randomItem(regions),
  createdAt: subDays(new Date(), randomInt(100, 1000)).toISOString(),
  updatedAt: new Date().toISOString(),
}));

// 3. Drivers
const drivers = Array.from({ length: NUM_DRIVERS }).map((_, i) => ({
  id: i + 1,
  userId: i === 0 ? 2 : null, // Link first driver to the Driver user account
  name: randomItem(driverNames) + ' ' + i,
  licenseNumber: `DL-${80000 + i}`,
  licenseCategory: randomItem(['Class A', 'Class B', 'Class C']),
  licenseExpiryDate: addDays(new Date(), randomInt(30, 1000)).toISOString(),
  contactNumber: `+1-555-${String(randomInt(1000, 9999))}`,
  safetyScore: randomInt(60, 100),
  status: randomItem(driverStatuses),
  createdAt: subDays(new Date(), randomInt(50, 500)).toISOString(),
  updatedAt: new Date().toISOString(),
}));

// 4. Trips
const trips = Array.from({ length: NUM_TRIPS }).map((_, i) => {
  const status = randomItem(tripStatuses);
  const startOdometer = randomInt(10000, 50000);
  const plannedDistance = randomInt(50, 800);
  const isCompleted = status === 'Completed';

  return {
    id: i + 1,
    source: randomItem(cities),
    destination: randomItem(cities),
    vehicleId: randomInt(1, NUM_VEHICLES),
    driverId: randomInt(1, NUM_DRIVERS),
    cargoWeight: randomInt(500, 20000),
    plannedDistance,
    startOdometer: status !== 'Draft' ? startOdometer : null,
    endOdometer: isCompleted ? startOdometer + plannedDistance + randomInt(-10, 20) : null,
    fuelConsumed: isCompleted ? randomInt(10, 150) : null,
    status,
    revenue: randomInt(500, 5000),
    dispatchedAt: status !== 'Draft' ? subDays(new Date(), randomInt(1, 10)).toISOString() : null,
    completedAt: isCompleted ? subDays(new Date(), randomInt(0, 8)).toISOString() : null,
    createdAt: subDays(new Date(), randomInt(11, 30)).toISOString(),
    updatedAt: new Date().toISOString(),
  };
});

// 5. Maintenance Logs
const maintenanceLogs = Array.from({ length: 40 }).map((_, i) => {
  const isResolved = Math.random() > 0.3;
  return {
    id: i + 1,
    vehicleId: randomInt(1, NUM_VEHICLES),
    description: randomItem(['Oil Change', 'Brake Replacement', 'Tire Rotation', 'Engine Tune-up', 'Transmission Repair']),
    cost: randomInt(100, 2000),
    status: isResolved ? 'Completed' : 'Open',
    loggedDate: subDays(new Date(), randomInt(1, 60)).toISOString(),
    resolvedDate: isResolved ? subDays(new Date(), randomInt(0, 30)).toISOString() : null,
    createdAt: new Date().toISOString(),
  };
});

// 6. Fuel Logs
const fuelLogs = Array.from({ length: 100 }).map((_, i) => ({
  id: i + 1,
  vehicleId: randomInt(1, NUM_VEHICLES),
  tripId: Math.random() > 0.5 ? randomInt(1, NUM_TRIPS) : null,
  liters: randomInt(20, 200),
  cost: randomInt(50, 400),
  loggedDate: subDays(new Date(), randomInt(1, 90)).toISOString(),
  createdAt: new Date().toISOString(),
}));

// 7. Expenses
const expenseTypes = ['Fuel', 'Toll', 'Maintenance', 'Other'];
const expenses = Array.from({ length: 120 }).map((_, i) => ({
  id: i + 1,
  vehicleId: randomInt(1, NUM_VEHICLES),
  tripId: Math.random() > 0.4 ? randomInt(1, NUM_TRIPS) : null,
  expenseType: randomItem(expenseTypes),
  cost: randomInt(20, 1500),
  description: 'Expense record ' + i,
  loggedDate: subDays(new Date(), randomInt(1, 100)).toISOString(),
  createdAt: new Date().toISOString(),
}));

// 8. Documents
const documents = Array.from({ length: 45 }).map((_, i) => ({
  id: i + 1,
  vehicleId: randomInt(1, NUM_VEHICLES),
  documentName: randomItem(['Registration', 'Insurance', 'Emissions Test', 'Permit']),
  documentUrl: 'https://example.com/doc.pdf',
  expiryDate: addDays(new Date(), randomInt(-30, 365)).toISOString(),
  createdAt: new Date().toISOString(),
}));

// --- Write Files ---
const dir = path.join(__dirname, 'data');
if (!fs.existsSync(dir)){
    fs.mkdirSync(dir);
}

const writeTS = (filename, varName, data, imports = '') => {
  const content = `// Auto-generated mock data
${imports}
export const ${varName} = ${JSON.stringify(data, null, 2)};
`;
  fs.writeFileSync(path.join(dir, filename), content);
};

writeTS('users.data.ts', 'MOCK_USERS', users, `import type { User } from '@/types/database.types';\n`);
writeTS('vehicles.data.ts', 'MOCK_VEHICLES', vehicles, `import type { Vehicle } from '@/types/database.types';\n`);
writeTS('drivers.data.ts', 'MOCK_DRIVERS', drivers, `import type { Driver } from '@/types/database.types';\n`);
writeTS('trips.data.ts', 'MOCK_TRIPS', trips, `import type { Trip } from '@/types/database.types';\n`);
writeTS('maintenance.data.ts', 'MOCK_MAINTENANCE', maintenanceLogs, `import type { MaintenanceLog } from '@/types/database.types';\n`);
writeTS('fuel-logs.data.ts', 'MOCK_FUEL_LOGS', fuelLogs, `import type { FuelLog } from '@/types/database.types';\n`);
writeTS('expenses.data.ts', 'MOCK_EXPENSES', expenses, `import type { Expense } from '@/types/database.types';\n`);
writeTS('documents.data.ts', 'MOCK_DOCUMENTS', documents, `import type { VehicleDocument } from '@/types/database.types';\n`);

console.log('Mock data generated successfully!');
