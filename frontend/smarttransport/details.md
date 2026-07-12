# TransitOps — Smart Transport Operations Platform
## Complete Technical Architecture & Developer Handover Document

Welcome to the comprehensive documentation for **TransitOps**, a modern, enterprise-grade fleet management and transport operations platform. This document serves as the ultimate guide for developers, architects, and stakeholders to understand the project's architecture, implemented features, directory structure, and future roadmap.

---

## 1. Project Vision & Overview
TransitOps is designed to be an "Odoo-style" transport operations platform. It provides a centralized hub for managing fleet assets, driver compliance, trip dispatching, maintenance scheduling, and financial analytics. The current frontend is built as a robust, high-fidelity prototype utilizing a "Plug-and-Play" mock service layer, ensuring that it is fully interactive and ready for a seamless transition to a live backend.

---

## 2. Technology Stack
The application is built on a cutting-edge frontend stack prioritizing performance, type safety, and premium aesthetics:

*   **Core Framework**: Next.js 16 (App Router) & React 19
*   **Language**: TypeScript (Strict mode enabled)
*   **Styling**: Tailwind CSS v4 (with custom HSL color tokens for a modern, glassmorphic UI)
*   **Component Library**: shadcn/ui (Radix UI / Base UI primitives)
*   **State Management**: Zustand (with LocalStorage persistence for session handling)
*   **Form Handling & Validation**: React Hook Form paired with Zod schemas
*   **Data Grids**: TanStack Table v8 (with global filtering and pagination)
*   **Data Visualization**: Recharts (for responsive, interactive charting)
*   **Icons & Utilities**: Lucide React (Icons), `date-fns` (Date parsing/formatting), `sonner` (Toast notifications)

---

## 3. Core Architecture: The "Plug-and-Play" Pattern
To accommodate rapid hackathon development while ensuring production readiness, the frontend employs a **Service Layer Architecture**.

1.  **UI Components & Pages**: Never interact with raw data directly. They only dispatch actions or fetch data through `services/api.ts`.
2.  **The API Service (`services/api.ts`)**: Currently acts as a stateful, in-memory mock client. It simulates network latency (`setTimeout`), performs complex relational mutations, and returns Promises.
3.  **The Mock Database (`services/mockData.ts`)**: Contains extensive, relational seed arrays (Vehicles, Drivers, Trips, etc.).
4.  **Backend Integration**: To connect a real backend, a developer only needs to replace the internal logic of the methods in `api.ts` with standard `fetch` or `axios` calls to the REST/GraphQL endpoints. **No UI components will need to be refactored.**

---

## 4. Complete Directory Structure
Below is the exhaustive mapping of the `frontend/smarttransport` directory:

```text
frontend/smarttransport/
├── app/                              # Next.js App Router root
│   ├── (platform)/                   # Protected route group (Requires Auth)
│   │   ├── analytics/                # /analytics: ROI metrics & CSV reports
│   │   ├── dashboard/                # /dashboard: Main KPI charts & fleet overview
│   │   ├── documents/                # /documents: Compliance tracking & uploads
│   │   ├── drivers/                  # /drivers: Driver management CRUD
│   │   ├── expenses/                 # /expenses: Fuel logs & misc operational costs
│   │   ├── maintenance/              # /maintenance: Repair logging & vehicle locking
│   │   ├── trips/                    # /trips: Dispatch engine & active route tracking
│   │   ├── vehicles/                 # /vehicles: Fleet asset management CRUD
│   │   ├── layout.tsx                # Platform shell (Sidebar, Header, Auth Guards)
│   │   └── page.tsx                  # Redirects root `/` to `/dashboard`
│   ├── login/                        # /login: Public authentication portal
│   ├── globals.css                   # Global Tailwind styles & CSS variables
│   └── layout.tsx                    # Root HTML layout and Theme Providers
├── components/                       # Reusable UI component layer
│   ├── analytics/                    # Specific columns/tables for reports
│   ├── dashboard/                    # Isolated metric cards, Recharts wrappers
│   ├── documents/                    # Document columns, mock upload dialogs
│   ├── drivers/                      # Driver tables, creation form sheets
│   ├── expenses/                     # Fuel/Expense form sheets and columns
│   ├── layout/                       # App shell elements (Sidebar, Header, Logo)
│   ├── maintenance/                  # Maintenance tables, booking forms
│   ├── shared/                       # Highly reusable UI (StatusBadge, EmptyState)
│   ├── trips/                        # Dispatch wizard sheets, completion dialogs
│   ├── ui/                           # shadcn/ui base components (buttons, inputs)
│   └── vehicles/                     # Vehicle tables, registration sheets
├── constants/                        # Hardcoded configurations
│   ├── enums.ts                      # Status strings and categorical types
│   └── navigation.ts                 # Sidebar routing links and icon mapping
├── lib/                              # Utility functions
│   ├── date.ts                       # Safe date formatting avoiding NaN crashes
│   └── utils.ts                      # Tailwind `cn` merger, Currency formatters
├── services/                         # The Service Layer
│   ├── api.ts                        # Async API client (Currently mutates mockData)
│   └── mockData.ts                   # Seeded relational arrays simulating a DB
├── store/                            # Global Client State
│   └── authStore.ts                  # Zustand store for user sessions + RBAC
├── types/                            # Global TypeScript Interfaces
│   └── index.ts                      # Defines User, Vehicle, Driver, Trip, etc.
├── package.json                      # NPM dependencies and build scripts
├── tailwind.config.ts                # Tailwind theme configuration
└── tsconfig.json                     # TypeScript compiler rules
```

---

## 5. Role-Based Access Control (RBAC) System
The platform implements strict RBAC to ensure users only see data relevant to their operational role. This is enforced via UI conditional rendering and `layout.tsx` route guards.

*   **Fleet Manager**: God-mode. Full read/write access to all modules.
*   **Driver**: 
    *   *Allowed*: Dashboard, Vehicles, Trips (View Only).
    *   *Hidden*: Maintenance, Documents, Expenses, Drivers, Analytics.
*   **Financial Analyst**:
    *   *Allowed*: Dashboard, Vehicles, Maintenance, Expenses, Analytics.
    *   *Hidden*: Drivers, Trips, Documents.
*   **Safety Officer**:
    *   *Allowed*: Dashboard, Vehicles, Drivers, Documents, Maintenance.
    *   *Hidden*: Trips, Expenses, Analytics.

*(Note: A "Demo Role Switcher" is temporarily available in the Header profile dropdown to allow easy testing of these views).*

---

## 6. Detailed Module Breakdown (Implemented Features)

### 📊 Operational Dashboard (`/dashboard`)
*   **Dynamic KPIs**: Calculates Fleet Utilization (%), total active vehicles, drivers on duty, and pending trips.
*   **Global Fleet ROI Engine**: Computes the exact return on investment formula across the entire fleet:
    `ROI = (Total Revenue - (Maintenance Cost + Fuel Cost)) / Total Acquisition Cost`
*   **Geographical Deduction**: Automatically deduces the vehicle's operating region (North, South, West, East, Central India) by parsing the first two letters of the registration plate (e.g., MH = West, DL = North).
*   **Interactive Filters**: Global selects for Vehicle Type, Status, and Region that dynamically re-render all charts and KPI cards.
*   **Visualizations**: Recharts integration for Revenue vs. Cost (Double Bar Chart) and Fleet Status (Donut Chart).

### 🚛 Fleet Registry (`/vehicles`)
*   **High-Density Data Grid**: TanStack Table implementation showing registration, model, type, capacity, and current odometer.
*   **Status Badging**: Visual indicators for `Available`, `On Trip`, `In Shop`, and `Retired`.
*   **Registration Wizard**: Slide-out `Sheet` form with Zod validation to onboard new assets.

### 👤 Driver Management (`/drivers`)
*   **Compliance Tracking**: Logs driver names, contact info, license numbers, and safety scores.
*   **License Expiry Warnings**: The data table visually flags drivers whose licenses have expired using `date-fns` comparisons.

### 🛠️ Maintenance Engine (`/maintenance`)
*   **Workflow Locking**: When a vehicle is booked for maintenance, the API automatically updates the vehicle's status to `In Shop`, preventing it from being dispatched.
*   **Completion Release**: Marking a maintenance log as completed aggregates the repair cost to the vehicle's financials and releases the vehicle back to `Available`.

### 🚀 The Complex Dispatch Engine (`/trips`)
*   This is the centerpiece of the application, handling the intricate logic of assigning resources to routes.
*   **Strict Resource Validation**: 
    *   The vehicle selection combobox explicitly filters out assets that are `In Shop`, `On Trip`, or `Retired`.
    *   The driver selection combobox filters out personnel who are `Suspended`, `Active`, or have expired licenses.
*   **Live Payload Safety Checks**: As the user types the Cargo Weight, a live summary calculates the weight utilization against the selected vehicle's `maxLoadCapacity`. If it exceeds 100%, a warning is shown and the dispatch button is disabled.
*   **Trip Completion Flow**: A dialog requires the user to input the final odometer reading (which must strictly be higher than the current reading) and fuel consumed. Submitting this:
    *   Releases the vehicle and driver back to `Available`.
    *   Updates the vehicle's master odometer.
    *   Automatically generates a Fuel Log and linked Expense record.

### 💰 Financial Ledger (`/expenses`)
*   **Unified Interface**: Utilizes shadcn `Tabs` to seamlessly switch between "Fuel Consumption Logs" and "Other Operational Expenses" (Tolls, Permits, Repairs).
*   **Linked Data**: Expenses can be tagged to specific trips, and fuel logs are strictly tied to specific vehicles.

### 📈 Reports & Analytics (`/analytics`)
*   **Computed ROI Grid**: A heavy-duty reporting table that maps over all vehicles and calculates:
    *   *Fuel Efficiency (km/L)*: Total distance driven / Total fuel consumed.
    *   *Total Operational Cost*: Combined fuel and maintenance costs.
    *   *Vehicle ROI (%)*: Revenue vs Cost against asset value.
*   **Math Safeties**: Implements strict `NaN` and `Infinity` checks (e.g., preventing division by zero if a vehicle has 0 fuel logs), safely displaying "N/A" or "0.00%".
*   **CSV Export Utility**: A built-in function that maps the table state into a raw CSV string, creates a Blob, and triggers a browser download for `transitops-report.csv`.

### 📄 Compliance Documents (`/documents`)
*   **Warning System**: The table monitors the `expiryDate` of permits, insurance, and tax documents.
    *   Displays a red `AlertTriangle` if the document is expired.
    *   Displays an amber `Clock` if the document expires within the next 30 days.
*   **Mock Upload UI**: Features a polished drag-and-drop interface mock for uploading new compliance files.

---

## 7. Data Models Overview (Reference `types/index.ts`)
The application relies on strictly typed relational models:
*   `User`: Auth details and RBAC `role`.
*   `Vehicle`: Asset details, `maxLoadCapacity`, `odometer`, `status`.
*   `Driver`: Personnel details, `licenseExpiryDate`, `safetyScore`, `status`.
*   `Trip`: Origin, destination, `cargoWeight`, `plannedDistance`, `revenue`, foreign keys to Vehicle and Driver.
*   `MaintenanceLog`: Repair details, `cost`, linked Vehicle.
*   `FuelLog`: Volume, `cost`, `odometer` at time of refuel.
*   `Expense`: Categorized ledger entries (Toll, Permit, etc.).
*   `Document`: Compliance files with `expiryDate`.

---

## 8. Pending Tasks / Future Scope (Roadmap to Production)
While the frontend logic, UI/UX, and state architecture are fully realized, the following steps are required to take TransitOps to production:

1.  **Database & API Integration (Priority 1)**:
    *   Stand up the backend server (Node.js/Python/Go) connected to PostgreSQL.
    *   Execute the schemas defined in `postgre-sql-databse-schema.sql`.
    *   Refactor `services/api.ts` to replace mock array manipulations with network `fetch` calls to the new REST/GraphQL endpoints.
2.  **Real File Storage**:
    *   Connect the `/documents` upload dialog to a cloud bucket (AWS S3, Google Cloud Storage, or Supabase Storage).
    *   Replace mock file names with actual secure, signed URLs.
3.  **Live Map Integration**:
    *   Integrate Google Maps API, Mapbox, or Leaflet into the `/trips` dashboard.
    *   Allow visual plotting of Origin -> Destination routes and real-time GPS tracking of active vehicles.
4.  **Advanced Invoicing & PDF Generation**:
    *   Implement libraries like `jspdf` or `@react-pdf/renderer` in the Analytics and Expenses modules to generate formatted, printable PDF invoices and operational reports.
5.  **State Caching Strategy**:
    *   As the database grows, relying on `useEffect` data fetching will become a bottleneck. Implement **React Query (TanStack Query)** to handle caching, background refetching, and optimistic updates.
6.  **Authentication Hardening**:
    *   Replace the mock Zustand session store with real JWT-based authentication (e.g., NextAuth.js or Supabase Auth).

---

## 9. Getting Started (Local Development)

To run this project locally and explore the architecture:

1.  **Navigate to the frontend directory**:
    ```bash
    cd frontend/smarttransport
    ```
2.  **Install Dependencies**:
    ```bash
    npm install
    ```
3.  **Run the Development Server**:
    ```bash
    npm run dev
    ```
4.  **Access the Application**:
    Open `http://localhost:3000` in your browser. Use `admin@transitops.com` and `password` to log in and explore the platform.

---
*End of Document.*
