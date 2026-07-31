<div align="center">

# 🖥️ TransitOps — Frontend

**Next.js 16 · React 19 · TypeScript 5 · Tailwind CSS 4**

The enterprise-grade client application powering the TransitOps Smart Transport Operations Platform.

[← Back to Root README](../../Readme.md) · [Backend README →](../../backend/README.md)

</div>

---

## 📖 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Key Design Patterns](#key-design-patterns)
- [Role-Based Access Control (RBAC)](#role-based-access-control-rbac)
- [State Management](#state-management)
- [Component Library](#component-library)
- [Data Flow](#data-flow)
- [Pages & Routes](#pages--routes)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Environment Variables](#environment-variables)
- [Contributing](#contributing)

---

## Overview

The TransitOps frontend is a **production-ready enterprise SaaS dashboard** built with Next.js 16's App Router. It implements:

- **Strict Role-Based Access Control** at three independent layers (route, sidebar, page component)
- **Complex Trip Dispatch Engine** with real-time multi-entity validation
- **High-density data tables** via TanStack Table with search, filtering, and pagination
- **Dark/Light theme** with system preference detection
- **Animated, premium UI** using Framer Motion and a cohesive design system

> **Current State:** The frontend runs fully on a **pluggable mock service layer** (`services/api.ts`) with in-memory state, making it demo-ready without a live backend. It is designed for a clean, one-file swap to real API calls when the backend integration phase begins.

---

## Tech Stack

| Category | Library | Version |
|---|---|---|
| Framework | Next.js | 16.2 |
| UI Library | React | 19.2 |
| Language | TypeScript | 5 |
| Styling | Tailwind CSS | 4 |
| UI Primitives | Base UI / shadcn/ui | Latest |
| State | Zustand | 5 |
| Forms | React Hook Form | 7 |
| Validation | Zod | 4 |
| Data Tables | TanStack Table | 8 |
| Charts | Recharts | 3 |
| Animations | Framer Motion | 12 |
| Date Utils | date-fns | 4 |
| Icons | Lucide React | Latest |
| Notifications | Sonner | 2 |

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                     Next.js App Router                           │
│                                                                  │
│  app/layout.tsx (RootLayout — ThemeProvider, Toaster)            │
│  │                                                               │
│  ├── app/(auth)/                                                 │
│  │   └── login/page.tsx ←── Public route (no auth required)      │
│  │                                                               │
│  └── app/(platform)/                                             │
│      ├── layout.tsx ←── PlatformLayout (AuthGuard wraps all)     │
│      │                                                           │
│      ├── page.tsx (redirects to /dashboard)                      │
│      ├── dashboard/page.tsx                                       │
│      ├── vehicles/page.tsx                                        │
│      ├── drivers/page.tsx                                         │
│      ├── trips/page.tsx                                           │
│      ├── maintenance/page.tsx                                     │
│      ├── fuel/page.tsx                                            │
│      ├── expenses/page.tsx                                        │
│      ├── analytics/page.tsx                                       │
│      ├── documents/page.tsx                                       │
│      └── profile/page.tsx                                         │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
  ┌───────────┐       ┌──────────────┐      ┌────────────────┐
  │ components│       │   features/  │      │  store/        │
  │ (shared   │       │ (business    │      │  authStore.ts  │
  │  UI)      │       │  logic)      │      │  (Zustand)     │
  └───────────┘       └──────────────┘      └────────────────┘
        │                     │
        └─────────────────────┘
                    │
                    ▼
           ┌──────────────┐
           │ services/    │
           │ api.ts       │
           │ (Mock Layer) │
           └──────────────┘
```

---

## Project Structure

```
frontend/smarttransport/
│
├── app/                                ← Next.js App Router
│   ├── layout.tsx                      ← Root layout (ThemeProvider, Toaster)
│   ├── globals.css                     ← Global styles + CSS tokens
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx                ← Public login page
│   └── (platform)/
│       ├── layout.tsx                  ← Platform layout (AuthGuard)
│       ├── page.tsx                    ← Redirect → /dashboard
│       ├── dashboard/page.tsx
│       ├── vehicles/page.tsx
│       ├── vehicles/[id]/page.tsx      ← Vehicle detail view
│       ├── drivers/page.tsx
│       ├── trips/page.tsx
│       ├── maintenance/page.tsx
│       ├── fuel/page.tsx
│       ├── expenses/page.tsx
│       ├── analytics/page.tsx
│       ├── documents/page.tsx
│       └── profile/page.tsx
│
├── components/                         ← Shared/global UI components
│   ├── layout/
│   │   ├── header.tsx                  ← Top nav (user menu, role switcher)
│   │   ├── sidebar.tsx                 ← Role-filtered navigation
│   │   ├── breadcrumb.tsx              ← Dynamic breadcrumb trail
│   │   ├── platform-layout.tsx         ← Layout composition wrapper
│   │   ├── theme-toggle.tsx            ← Dark/light mode button
│   │   └── logo.tsx                    ← TransitOps SVG logo
│   ├── shared/
│   │   ├── metric-card.tsx             ← KPI cards with trend indicators
│   │   ├── status-badge.tsx            ← Color-coded entity status pills
│   │   ├── empty-state.tsx             ← Illustrated empty state component
│   │   └── loading-spinner.tsx
│   ├── ui/                             ← shadcn/ui component library
│   │   ├── button.tsx, input.tsx, badge.tsx ...
│   │   ├── dropdown-menu.tsx
│   │   ├── sheet.tsx
│   │   ├── dialog.tsx
│   │   ├── table.tsx
│   │   └── ... (full shadcn library)
│   ├── analytics/                      ← Analytics-specific components
│   ├── documents/                      ← Document management components
│   ├── drivers/                        ← Driver form sheet
│   ├── expenses/                       ← Expense & fuel form components
│   ├── maintenance/                    ← Maintenance table + form
│   ├── trips/                          ← Dispatch form + complete dialog
│   └── vehicles/                       ← Vehicle form + data table
│
├── features/                           ← Feature-sliced business logic
│   ├── authentication/
│   │   └── hooks/use-permissions.ts    ← Role permission hook
│   ├── dashboard/
│   │   ├── components/
│   │   │   ├── alerts-panel.tsx        ← Driver license expiry alerts
│   │   │   ├── fleet-utilization-chart.tsx
│   │   │   └── vehicle-status-donut.tsx
│   │   └── hooks/use-dashboard-metrics.ts
│   ├── trips/
│   │   ├── components/
│   │   │   └── trip-dispatch-form.tsx  ← Core dispatch validation wizard
│   │   ├── hooks/
│   │   │   └── use-available-resources.ts ← Live resource filtering
│   │   ├── schemas/
│   │   │   └── trip.schemas.ts         ← Zod trip validation schema
│   │   └── services/trip.service.ts
│   ├── vehicles/
│   ├── drivers/
│   ├── maintenance/
│   ├── fuel/
│   ├── expenses/
│   ├── analytics/
│   └── documents/
│
├── constants/
│   ├── navigation.ts                   ← Route + RBAC link config (source of truth)
│   ├── enums.ts                        ← UserRole, VehicleStatus, TripStatus enums
│   ├── rbac.ts                         ← Permission matrix definitions
│   └── app.ts                          ← App-level constants (e.g., expiry warning days)
│
├── store/
│   └── authStore.ts                    ← Zustand auth store (login, logout, switchRole)
│
├── services/
│   └── api.ts                          ← Mock API service layer (plug-and-play)
│
├── types/
│   ├── index.ts                        ← Core entity interfaces (Vehicle, Driver, Trip...)
│   └── navigation.types.ts             ← NavItem type definition
│
├── hooks/
│   ├── use-mounted.ts                  ← SSR hydration guard
│   └── use-media-query.ts              ← Responsive breakpoint hook
│
├── lib/
│   ├── utils.ts                        ← cn() + shared utility functions
│   └── date.ts                         ← date-fns wrappers (formatDate, etc.)
│
├── schemas/                            ← Zod validation schemas (forms)
│
├── design-system/                      ← Design tokens and theming docs
│
├── next.config.ts                      ← Next.js configuration
├── tailwind.config.ts                  ← Tailwind theme extension
├── tsconfig.json                       ← TypeScript config with path aliases
├── eslint.config.mjs                   ← ESLint config (Next.js + TypeScript)
└── components.json                     ← shadcn/ui configuration
```

---

## Key Design Patterns

### 1. Feature-Sliced Architecture
Each feature (trips, vehicles, drivers, etc.) is isolated in `features/<name>/` with its own:
- `components/` — Feature-specific UI
- `hooks/` — Business logic hooks
- `services/` — API interaction layer
- `schemas/` — Zod form validation

### 2. Plug-and-Play Service Layer
`services/api.ts` is the single integration point for all data operations. Every page calls `apiService.getVehicles()`, `apiService.createTrip()`, etc. To connect to the real backend, replace the mock implementations in this one file.

### 3. TanStack Table Pattern
Every list view follows a three-file pattern:
```
columns.tsx     ← Column definitions with explicit string IDs
data-table.tsx  ← Generic table component with search + pagination
page.tsx        ← Page wrapper (owns data fetching + modals)
```

### 4. Sheet-Based CRUD Forms
All create/edit operations use shadcn/ui `Sheet` (side panel) components to avoid full-page navigations, keeping the user in context.

### 5. Empty State Component
Every table renders a custom `<EmptyState>` component when the data array is empty, instead of a generic "No results" message.

---

## Role-Based Access Control (RBAC)

RBAC is enforced at three independent layers:

#### Layer 1: Sidebar Navigation (`constants/navigation.ts`)
```typescript
export const NAVIGATION = [
  {
    label: 'Vehicles',
    href: '/vehicles',
    icon: Truck,
    roles: ['Fleet Manager', 'Driver', 'Financial Analyst'], // ← Only these roles see this link
  },
  // ...
];
```

#### Layer 2: Platform Layout Route Guard (`app/(platform)/layout.tsx`)
```typescript
// URL-level access guard — prevents direct URL navigation to forbidden routes
const ROUTE_ACCESS: Record<string, UserRole[]> = {
  '/vehicles': ['Fleet Manager', 'Driver', 'Financial Analyst'],
  '/analytics': ['Fleet Manager', 'Financial Analyst'],
  // ...
};
```

#### Layer 3: Page-Level Component Guard
Each page checks `user.role` and renders an `<EmptyState icon={ShieldAlert}>` component if access is denied, preventing any data from loading.

---

## State Management

Zustand (`store/authStore.ts`) manages the global authentication state:

```typescript
interface AuthState {
  user: User | null;         // Logged-in user object
  isAuthenticated: boolean;  // Auth status flag
  login: (user: User) => void;
  logout: () => void;
  switchRole: (role: UserRole) => void; // Demo role switcher
}
```

State is persisted to `localStorage` via Zustand's `persist` middleware, so sessions survive page refreshes.

---

## Component Library

TransitOps uses **shadcn/ui** built on top of **Base UI** primitives. All components are in `components/ui/` and are fully customizable.

### Key shared components:

| Component | Location | Description |
|---|---|---|
| `MetricCard` | `components/shared/` | KPI dashboard card with trend % indicator |
| `StatusBadge` | `components/shared/` | Color-coded status pill (vehicle/driver/trip) |
| `EmptyState` | `components/shared/` | Illustrated empty list state |
| `DataTable` | Various feature dirs | TanStack Table wrapper with search + pagination |
| `Header` | `components/layout/` | Top nav with user dropdown and role switcher |
| `Sidebar` | `components/layout/` | Role-filtered navigation sidebar |
| `Breadcrumbs` | `components/layout/` | Dynamic path breadcrumb |

---

## Data Flow

```
User Action (click "Add Vehicle")
           │
           ▼
    Page Component
    (useState, useEffect)
           │
           ▼
    services/api.ts
    apiService.createVehicle(data)
           │
           ▼
    Mock in-memory DB ←── (to be replaced with fetch() to backend)
           │
           ▼
    toast.success() + refetch data
           │
           ▼
    Table re-renders with new data
```

---

## Pages & Routes

| Route | Description | Access |
|---|---|---|
| `/login` | Role-based login page with 4 demo credential sets | Public |
| `/dashboard` | KPI overview, alerts, utilization charts | All roles |
| `/vehicles` | Fleet registry with CRUD | FM, Driver (R), FA (R) |
| `/vehicles/[id]` | Vehicle detail page | FM, Driver, FA |
| `/drivers` | Driver management with license tracking | FM, Driver, SO |
| `/trips` | Trip dispatch engine + management table | FM, Driver |
| `/maintenance` | Maintenance work order logs | FM, FA |
| `/fuel` | Fuel consumption logs | FM, FA |
| `/expenses` | Operational expense ledger | FM, FA |
| `/analytics` | Charts + CSV export | FM, FA |
| `/documents` | Vehicle document vault | FM, SO |
| `/profile` | User profile + password management | All roles |

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Installation

```bash
# Navigate to the frontend directory
cd frontend/smarttransport

# Install dependencies
npm install

# Start the development server
npm run dev
```

The app will be available at **http://localhost:3000**

### Demo Login (no backend needed)
The frontend works standalone with mock data. Use any of these on the login page:

| Role | Email |
|---|---|
| Fleet Manager | `fleet@transitops.com` |
| Driver | `driver@transitops.com` |
| Safety Officer | `safety@transitops.com` |
| Financial Analyst | `finance@transitops.com` |

> Password: `password123` for all roles

---

## Available Scripts

```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Create production build
npm run start    # Run production build
npm run lint     # Run ESLint checks
```

---

## Environment Variables

The frontend currently requires **no environment variables** to run in mock mode. When connecting to the real backend, create a `.env.local` file:

```env
# Backend API base URL
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## Contributing

1. Follow the Feature-Sliced architecture — new features go in `features/<name>/`
2. Every new list page must use TanStack Table with the `columns.tsx / data-table.tsx / page.tsx` pattern
3. All form data must be validated with a Zod schema before submission
4. New routes must be added to `constants/navigation.ts` with appropriate `roles` array
5. Run `npm run lint` before committing — zero errors policy

---

<div align="center">
  <em>Part of the TransitOps monorepo — <a href="../../Readme.md">View system architecture →</a></em>
</div>
