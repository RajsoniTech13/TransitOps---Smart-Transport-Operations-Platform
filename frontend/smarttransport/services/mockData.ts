// ==============================================
// TransitOps — Relational Mock Data Store
// ==============================================
import type { User, Vehicle, Driver, Trip, MaintenanceLog, Expense, FuelLog, Document } from '@/types';

export const mockUsers: User[] = [
  { id: 'usr_1', name: 'Raj Soni', email: 'admin@transitops.com', role: 'Fleet Manager', createdAt: '2026-01-01T08:00:00Z' },
  { id: 'usr_2', name: 'Amit Sharma', email: 'amit@transitops.com', role: 'Driver', createdAt: '2026-01-05T09:00:00Z' },
  { id: 'usr_3', name: 'Sanjay Dutt', email: 'sanjay@transitops.com', role: 'Safety Officer', createdAt: '2026-01-10T10:00:00Z' },
  { id: 'usr_4', name: 'Neha Gupta', email: 'neha@transitops.com', role: 'Financial Analyst', createdAt: '2026-01-12T11:00:00Z' },
];

export const mockVehicles: Vehicle[] = [
  { id: 'veh_1', vehicleName: 'Tata Prima 4930.S', registrationNumber: 'MH-12-PQ-9876', type: 'Heavy Duty Truck', maxLoadCapacity: 40000, status: 'Available', odometer: 125000, make: 'Tata', model: 'Prima 4930.S', year: 2023 },
  { id: 'veh_2', vehicleName: 'Ashok Leyland Ecomet', registrationNumber: 'DL-01-AB-1234', type: 'Intermediate Truck', maxLoadCapacity: 15000, status: 'On Trip', odometer: 84300, make: 'Ashok Leyland', model: 'Ecomet 1615', year: 2022 },
  { id: 'veh_3', vehicleName: 'Mahindra Blazo X 35', registrationNumber: 'KA-03-HA-5678', type: 'Heavy Duty Truck', maxLoadCapacity: 35000, status: 'In Shop', odometer: 192000, make: 'Mahindra', model: 'Blazo X 35 Tip', year: 2021 },
  { id: 'veh_4', vehicleName: 'BharatBenz 2823C', registrationNumber: 'TN-07-CS-4321', type: 'Tipper Truck', maxLoadCapacity: 28000, status: 'Available', odometer: 45000, make: 'BharatBenz', model: '2823C', year: 2024 },
  { id: 'veh_5', vehicleName: 'Tata Ultra T.7', registrationNumber: 'MH-15-XY-7788', type: 'Light Commercial Vehicle', maxLoadCapacity: 7000, status: 'Available', odometer: 63000, make: 'Tata', model: 'Ultra T.7', year: 2022 },
  { id: 'veh_6', vehicleName: 'Eicher Pro 2049', registrationNumber: 'HR-55-ZZ-9900', type: 'Light Commercial Vehicle', maxLoadCapacity: 5000, status: 'On Trip', odometer: 32000, make: 'Eicher', model: 'Pro 2049', year: 2023 },
  { id: 'veh_7', vehicleName: 'Mahindra Bolero Pik-Up', registrationNumber: 'GJ-01-MM-5566', type: 'Pickup', maxLoadCapacity: 1700, status: 'Available', odometer: 110000, make: 'Mahindra', model: 'Bolero ExtraStrong', year: 2020 },
  { id: 'veh_8', vehicleName: 'Tata Winger Cargo', registrationNumber: 'UP-16-DD-3456', type: 'Delivery Van', maxLoadCapacity: 3200, status: 'On Trip', odometer: 95000, make: 'Tata', model: 'Winger Cargo V2', year: 2021 },
  { id: 'veh_9', vehicleName: 'Force Traveller Monobus', registrationNumber: 'WB-02-RR-7890', type: 'Mini Bus', maxLoadCapacity: 4500, status: 'Retired', odometer: 340000, make: 'Force', model: 'Traveller 3050', year: 2017 },
  { id: 'veh_10', vehicleName: 'Ashok Leyland Dost+', registrationNumber: 'TS-09-EE-2233', type: 'Mini Truck', maxLoadCapacity: 2500, status: 'Available', odometer: 54000, make: 'Ashok Leyland', model: 'Dost+', year: 2022 },
];

export const mockDrivers: Driver[] = [
  { id: 'drv_1', name: 'Amit Sharma', licenseNumber: 'DL-1234567890123', licenseExpiryDate: '2028-10-15', status: 'Active', safetyScore: 94, phone: '+91 98765 43210', email: 'amit@transitops.com' },
  { id: 'drv_2', name: 'Ramesh Kumar', licenseNumber: 'MH-9876543210987', licenseExpiryDate: '2026-08-20', status: 'Available', safetyScore: 88, phone: '+91 87654 32109', email: 'ramesh@transitops.com' },
  { id: 'drv_3', name: 'Vikram Singh', licenseNumber: 'KA-5544332211000', licenseExpiryDate: '2026-07-28', status: 'Available', safetyScore: 91, phone: '+91 76543 21098', email: 'vikram@transitops.com' },
  { id: 'drv_4', name: 'Sandeep Yadav', licenseNumber: 'UP-0011223344556', licenseExpiryDate: '2027-03-05', status: 'Active', safetyScore: 78, phone: '+91 95551 23456', email: 'sandeep@transitops.com' },
  { id: 'drv_5', name: 'Gurbaksh Singh', licenseNumber: 'PB-7788990011223', licenseExpiryDate: '2025-12-12', status: 'Available', safetyScore: 97, phone: '+91 99988 77665', email: 'gurbaksh@transitops.com' },
  { id: 'drv_6', name: 'Pankaj Patel', licenseNumber: 'GJ-4433221100998', licenseExpiryDate: '2026-04-18', status: 'Suspended', safetyScore: 62, phone: '+91 88877 66554', email: 'pankaj@transitops.com' },
  { id: 'drv_7', name: 'Karthik Raja', licenseNumber: 'TN-5566778899001', licenseExpiryDate: '2029-01-30', status: 'Available', safetyScore: 85, phone: '+91 77766 55443', email: 'karthik@transitops.com' },
  { id: 'drv_8', name: 'Manish Pandey', licenseNumber: 'HR-1122334455667', licenseExpiryDate: '2026-09-02', status: 'Active', safetyScore: 82, phone: '+91 66655 44332', email: 'manish@transitops.com' },
  { id: 'drv_9', name: 'Sanjay Dutt', licenseNumber: 'DL-9988776655443', licenseExpiryDate: '2030-05-24', status: 'Available', safetyScore: 90, phone: '+91 98888 77777', email: 'sanjay@transitops.com' },
  { id: 'drv_10', name: 'Rahul Verma', licenseNumber: 'MH-0011998822776', licenseExpiryDate: '2026-07-20', status: 'Available', safetyScore: 74, phone: '+91 91122 33445', email: 'rahul@transitops.com' },
];

export const mockTrips: Trip[] = [
  { id: 'trp_1', source: 'Mumbai (JNPT Port)', destination: 'Delhi (NCR Hub)', plannedDistance: 1420, cargoWeight: 38000, revenue: 185000, status: 'Completed', vehicleId: 'veh_1', driverId: 'drv_1', startedAt: '2026-07-01T06:00:00Z', completedAt: '2026-07-04T18:00:00Z' },
  { id: 'trp_2', source: 'Chennai (Automobile Zone)', destination: 'Pune (Chakan Plant)', plannedDistance: 1080, cargoWeight: 14000, revenue: 125000, status: 'Completed', vehicleId: 'veh_2', driverId: 'drv_2', startedAt: '2026-07-02T08:00:00Z', completedAt: '2026-07-04T12:00:00Z' },
  { id: 'trp_3', source: 'Kolkata (Cargo Complex)', destination: 'Patna (Warehouse)', plannedDistance: 580, cargoWeight: 4500, revenue: 62000, status: 'Completed', vehicleId: 'veh_5', driverId: 'drv_3', startedAt: '2026-07-05T05:00:00Z', completedAt: '2026-07-06T19:00:00Z' },
  { id: 'trp_4', source: 'Bangalore (Warehouse A)', destination: 'Hyderabad (DC)', plannedDistance: 570, cargoWeight: 14500, revenue: 58000, status: 'Active', vehicleId: 'veh_2', driverId: 'drv_1', startedAt: '2026-07-10T10:00:00Z' },
  { id: 'trp_5', source: 'Ahmedabad (GIDC)', destination: 'Jaipur (Industrial Area)', plannedDistance: 680, cargoWeight: 4800, revenue: 75000, status: 'Active', vehicleId: 'veh_6', driverId: 'drv_4', startedAt: '2026-07-11T07:00:00Z' },
  { id: 'trp_6', source: 'Delhi (Okhla)', destination: 'Noida (Sector 62)', plannedDistance: 45, cargoWeight: 3100, revenue: 12000, status: 'Active', vehicleId: 'veh_8', driverId: 'drv_8', startedAt: '2026-07-12T09:00:00Z' },
  { id: 'trp_7', source: 'Guwahati (Tezpur Port)', destination: 'Shillong (Hub)', plannedDistance: 100, cargoWeight: 22000, revenue: 35000, status: 'Pending', vehicleId: 'veh_4', driverId: 'drv_5', startedAt: '2026-07-13T06:00:00Z' },
  { id: 'trp_8', source: 'Mumbai (Thane)', destination: 'Nashik (GIDC)', plannedDistance: 170, cargoWeight: 1200, revenue: 18000, status: 'Pending', vehicleId: 'veh_7', driverId: 'drv_7', startedAt: '2026-07-13T08:00:00Z' },
  { id: 'trp_9', source: 'Hyderabad', destination: 'Vijayawada', plannedDistance: 275, cargoWeight: 2400, revenue: 26000, status: 'Completed', vehicleId: 'veh_10', driverId: 'drv_10', startedAt: '2026-07-06T10:00:00Z', completedAt: '2026-07-07T02:00:00Z' },
  { id: 'trp_10', source: 'Kochi (Port)', destination: 'Coimbatore (Mill)', plannedDistance: 190, cargoWeight: 26000, revenue: 42000, status: 'Completed', vehicleId: 'veh_4', driverId: 'drv_7', startedAt: '2026-07-08T09:00:00Z', completedAt: '2026-07-09T01:00:00Z' },
  { id: 'trp_11', source: 'Indore', destination: 'Bhopal', plannedDistance: 195, cargoWeight: 6000, revenue: 24000, status: 'Cancelled', vehicleId: 'veh_5', driverId: 'drv_3', startedAt: '2026-07-07T06:00:00Z' },
];

export const mockMaintenanceLogs: MaintenanceLog[] = [
  { id: 'mnt_1', vehicleId: 'veh_1', description: 'Engine oil and coolant change, fuel filter replacement', cost: 18500, loggedDate: '2026-06-15T10:00:00Z', status: 'Completed', type: 'Preventative' },
  { id: 'mnt_2', vehicleId: 'veh_2', description: 'Brake pad replacement and brake line bleeding', cost: 12000, loggedDate: '2026-06-20T14:30:00Z', status: 'Completed', type: 'Repair' },
  { id: 'mnt_3', vehicleId: 'veh_3', description: 'Transmission overhaul and clutch plate repair', cost: 65000, loggedDate: '2026-07-10T09:00:00Z', status: 'In Progress', type: 'Repair' },
  { id: 'mnt_4', vehicleId: 'veh_5', description: 'Tyre rotation and alignment calibration', cost: 4500, loggedDate: '2026-06-28T11:00:00Z', status: 'Completed', type: 'Preventative' },
  { id: 'mnt_5', vehicleId: 'veh_7', description: 'Suspension check and shock absorber replacement', cost: 22000, loggedDate: '2026-07-05T08:30:00Z', status: 'Completed', type: 'Repair' },
  { id: 'mnt_6', vehicleId: 'veh_4', description: 'Scheduled major inspection 50,000 km', cost: 8000, loggedDate: '2026-07-14T09:00:00Z', status: 'Scheduled', type: 'Preventative' },
];

export const mockExpenses: Expense[] = [
  { id: 'exp_1', tripId: 'trp_1', category: 'Fuel', cost: 72000, loggedDate: '2026-07-02T10:00:00Z', description: 'Refueled 800L in Ahmedabad' },
  { id: 'exp_2', tripId: 'trp_1', category: 'Toll', cost: 4500, loggedDate: '2026-07-03T15:00:00Z', description: 'Fastag NH toll gates total' },
  { id: 'exp_3', tripId: 'trp_2', category: 'Fuel', cost: 38000, loggedDate: '2026-07-03T09:00:00Z', description: 'Refueled 420L in Bangalore' },
  { id: 'exp_4', tripId: 'trp_2', category: 'Other', cost: 1500, loggedDate: '2026-07-04T12:00:00Z', description: 'Loading assistance fee' },
  { id: 'exp_5', tripId: 'trp_3', category: 'Fuel', cost: 21000, loggedDate: '2026-07-05T18:00:00Z', description: 'Fuel refill 230L' },
  { id: 'exp_6', tripId: 'trp_3', category: 'Toll', cost: 1800, loggedDate: '2026-07-06T08:00:00Z', description: 'Kolkata-Patna NH tolls' },
  { id: 'exp_7', tripId: 'trp_9', category: 'Fuel', cost: 8500, loggedDate: '2026-07-06T14:00:00Z', description: '90L fuel refill' },
  { id: 'exp_8', tripId: 'trp_10', category: 'Fuel', cost: 16000, loggedDate: '2026-07-08T18:00:00Z', description: '180L fuel refill' },
  { id: 'exp_9', tripId: 'trp_10', category: 'Permit', cost: 2500, loggedDate: '2026-07-08T10:00:00Z', description: 'Interstate border road entry tax' },
  { id: 'exp_10', tripId: 'trp_4', category: 'Toll', cost: 1200, loggedDate: '2026-07-11T12:00:00Z', description: 'Fastag toll NH44' },
];

export const mockFuelLogs: FuelLog[] = [
  { id: 'fuel_1', vehicleId: 'veh_1', volume: 450, cost: 40500, loggedDate: '2026-07-01T14:00:00Z', odometer: 125100 },
  { id: 'fuel_2', vehicleId: 'veh_1', volume: 350, cost: 31500, loggedDate: '2026-07-03T18:00:00Z', odometer: 125950 },
  { id: 'fuel_3', vehicleId: 'veh_2', volume: 220, cost: 19800, loggedDate: '2026-07-02T16:00:00Z', odometer: 84400 },
  { id: 'fuel_4', vehicleId: 'veh_2', volume: 200, cost: 18200, loggedDate: '2026-07-03T19:00:00Z', odometer: 85100 },
  { id: 'fuel_5', vehicleId: 'veh_5', volume: 120, cost: 10800, loggedDate: '2026-07-05T12:00:00Z', odometer: 63150 },
  { id: 'fuel_6', vehicleId: 'veh_5', volume: 110, cost: 10200, loggedDate: '2026-07-06T15:00:00Z', odometer: 63500 },
  { id: 'fuel_7', vehicleId: 'veh_6', volume: 90, cost: 8100, loggedDate: '2026-07-11T11:00:00Z', odometer: 32200 },
  { id: 'fuel_8', vehicleId: 'veh_8', volume: 60, cost: 5400, loggedDate: '2026-07-12T10:00:00Z', odometer: 95120 },
  { id: 'fuel_9', vehicleId: 'veh_10', volume: 90, cost: 8500, loggedDate: '2026-07-06T12:00:00Z', odometer: 54150 },
  { id: 'fuel_10', vehicleId: 'veh_4', volume: 180, cost: 16000, loggedDate: '2026-07-08T15:00:00Z', odometer: 45180 },
];

export const mockDocuments: Document[] = [
  { id: 'doc_1', title: 'Commercial Driving License - CDL', type: 'License', expiryDate: '2028-10-15', status: 'Valid', entityId: 'drv_1', entityType: 'Driver' },
  { id: 'doc_2', title: 'Heavy Vehicle Operator License', type: 'License', expiryDate: '2026-08-20', status: 'Valid', entityId: 'drv_2', entityType: 'Driver' },
  { id: 'doc_3', title: 'Commercial Vehicle Insurance Policy', type: 'Insurance', expiryDate: '2026-07-28', status: 'Expiring Soon', entityId: 'veh_1', entityType: 'Vehicle' },
  { id: 'doc_4', title: 'National Transport Permit', type: 'Permit', expiryDate: '2026-05-15', status: 'Expired', entityId: 'veh_1', entityType: 'Vehicle' },
  { id: 'doc_5', title: 'Road Tax Certificate', type: 'Tax', expiryDate: '2027-03-31', status: 'Valid', entityId: 'veh_2', entityType: 'Vehicle' },
  { id: 'doc_6', title: 'Hazardous Cargo Driving Permit', type: 'License', expiryDate: '2025-12-12', status: 'Valid', entityId: 'drv_5', entityType: 'Driver' },
  { id: 'doc_7', title: 'Pollution Under Control (PUC)', type: 'Permit', expiryDate: '2026-07-20', status: 'Expiring Soon', entityId: 'veh_5', entityType: 'Vehicle' },
  { id: 'doc_8', title: 'Fitness Certificate Stage Carriage', type: 'Permit', expiryDate: '2026-09-02', status: 'Valid', entityId: 'veh_3', entityType: 'Vehicle' },
  { id: 'doc_9', title: 'Driver Physical Fitness Certificate', type: 'License', expiryDate: '2026-04-18', status: 'Expired', entityId: 'drv_6', entityType: 'Driver' },
  { id: 'doc_10', title: 'All India Tourist Permit', type: 'Permit', expiryDate: '2029-01-30', status: 'Valid', entityId: 'veh_4', entityType: 'Vehicle' },
];
