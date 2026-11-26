# GasTrack — Full-Stack LPG Store Management System

**GasTrack** is a production-grade, web-based inventory, order, and sales management system engineered for an LPG (Liquefied Petroleum Gas) cylinder retail store. The project is structured as a monorepo containing a high-performance **Express 4 + PostgreSQL** REST API and a modern, accessible **React 18 + Vite + Tailwind CSS** frontend styled according to the official Figma low-fidelity to high-fidelity design specifications.

---

## System Architecture & Tech Stack

```mermaid
flowchart LR
    A["Customer / Staff / Rider Browser"] -->|"HTTP / REST API (JWT)"| B["Node.js + Express 4 Backend"]
    B -->|"pg Connection Pool (Raw SQL)"| C[("PostgreSQL 14+ Database")]
    B -->|"Multer"| D["Local Storage (/uploads/products)"]
    A -->|"React 18 + Vite"| E["Tailwind UI Kit + TanStack Query"]
```

### Backend (`/backend`)
* **Runtime & Framework**: Node.js 20+, Express 4, CommonJS
* **Database**: PostgreSQL with plain parameterized SQL queries via `pg` (No ORM, guaranteeing explicit SQL mastery)
* **Migrations**: Sequential SQL migration runner (`npm run migrate`)
* **Validation**: Zod schema validation on body, query, and path parameters
* **Authentication & Authorization**: Stateless JWT (15-minute expiration), `bcryptjs` password hashing, role-based guards (`owner`, `staff`, `rider`, `customer`)
* **Security & Performance**: Helmet HTTP headers, dynamic CORS origin reflecting, login rate limiting (`express-rate-limit`), Multer photo uploads (JPG/PNG <= 2MB)
* **Testing**: Automated integration testing via Jest and Supertest

### Frontend (`/frontend`)
* **Framework & Build**: React 18/19, Vite, React Router 6/7
* **Styling**: Tailwind CSS 3 with exact palette tokens and `@fontsource` local typography (Bebas Neue for headings, Inter for body)
* **Server State**: TanStack React Query (caching, auto-invalidation, 30s auto-polling)
* **Forms & Validation**: `react-hook-form` + `zod` resolver
* **Data Visualization**: Recharts (interactive daily & monthly revenue analytics)
* **Icons & Notifications**: `lucide-react`, `react-hot-toast`
* **Reliability**: Class-based `ErrorBoundary` and Vitest component testing

---

## Brand Palette & Design Tokens

| Token | Hex | Role in GasTrack |
| :--- | :--- | :--- |
| **`onyx`** | `#0D0D0D` | Primary dark: headers, navigation sidebars, bold typography |
| **`bone`** | `#F2EFEA` | Primary light: page background canvas, cards |
| **`fern`** | `#14532D` | Money actions: Place Order, Complete Swap Sale, Mark Delivered |
| **`rust`** | `#C15A2B` | Danger & warnings: Out of stock, critical deficits, cancellations |
| **`slate`** | `#1E3A5F` | Informational links, customer phone callouts, in-transit status |
| **`honey`** | `#E0A800` | Accents, focus rings (2px), Pending status (always onyx text) |

---

## Wireframe & Screen Matrix (W01 – W13)

| Wireframe | Screen Name | Role | Primary Features |
| :--- | :--- | :--- | :--- |
| **W01** | **Sign In** | Public | Credential auth, role landing redirect, guest guard |
| **W02** | **Customer Registration** | Public | Self-registration with PH phone & address validation |
| **W03** | **Product Shop** | Customer | Brand chips, size filters, live stock status, 1-click cart |
| **W03A**| **Product Details** | Customer | High-res cylinder photos, cylinder swap toggle, specs |
| **W03C**| **Cart** | Customer | Quantity stepper, swap indicator, delete confirmation |
| **W03B**| **Checkout** | Customer | Pre-filled address, delivery fee breakdown, COD placement |
| **W04** | **My Orders** | Customer | Visual 4-step progress timeline, re-order quick button |
| **Account**| **Profile** | Customer | Address and contact number update |
| **W10** | **Rider Deliveries** | Rider | Assigned drops, tap-to-call, Google Maps, Mark Delivered |
| **W05** | **Staff Dashboard** | Staff/Owner | 4 live KPI cards, low stock list, pending orders preview |
| **W06** | **Inventory Management**| Staff/Owner | Full/empty stock counts, supplier delivery restock modal |
| **W13** | **Product Catalog** | Staff/Owner | Add/edit cylinder models, prices, min-stock, photo upload |
| **W07** | **Customers Directory** | Staff/Owner | DPA-compliant buyer search, walk-in buyer creation |
| **W08** | **Swap Sales (POS)** | Staff/Owner | Fast over-the-counter POS (full -1, empty +1, cash logged) |
| **W09** | **Order Queue** | Staff/Owner | Confirm orders, assign riders, encode phone orders |
| **W11** | **Sales Reports** | Owner | Date filters, Recharts graph, CSV export, Print styling |
| **W12** | **User Management** | Owner | Staff/rider account creation, activation/deactivation |

---

## Monorepo Directory Layout

```
GasTrack/
├── GasTrack_API_Collection.json   # Ready-to-import Postman / Thunder Client collection
├── package.json                   # Root monorepo workspace scripts
├── README.md                      # Complete system documentation
├── backend/                       # Express + PostgreSQL REST API
│   ├── .env.example               # Environment template
│   ├── package.json
│   ├── db/
│   │   ├── migrate.js             # Migration runner (runs 001 to 005)
│   │   ├── seed.js                # Database seeder
│   │   ├── migrations/            # Plain SQL migration files
│   │   └── seeds/seedData.js      # Seed definitions
│   ├── src/
│   │   ├── app.js                 # Express middleware pipeline
│   │   ├── server.js              # Server entrypoint
│   │   ├── config/                # Database pool & environment configs
│   │   ├── controllers/           # Thin route controllers
│   │   ├── middleware/            # Auth, authorization, rate limiting, upload
│   │   ├── routes/                # Express API router modules
│   │   ├── services/              # Pure business logic and SQL transactions
│   │   └── validators/            # Zod validation schemas
│   ├── tests/                     # Jest + Supertest integration tests
│   └── uploads/products/          # Statically served cylinder images
└── frontend/                      # React 18 + Vite frontend
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── api/                   # Centralized Axios API services
        ├── components/
        │   ├── layout/            # Auth, Customer, Rider, Staff layouts
        │   ├── shared/            # ErrorBoundary, Logo, ProductImage, Stepper
        │   └── ui/                # UI kit (Button, Modal, Card, Table, Badge)
        ├── features/              # Feature modules (auth, shop, cart, orders, etc.)
        └── utils/                 # Money, date, and error helpers
```

---

## Quick Start & Setup Guide

### 1. Prerequisites
* **Node.js 20+** installed
* **PostgreSQL 14+** running on `localhost:5432`

### 2. Backend Setup
1. Open terminal and navigate to `backend`:
   ```powershell
   cd backend
   npm install
   ```
2. Create your `.env` file (copy from `.env.example`):
   ```dotenv
   PORT=5000
   NODE_ENV=development
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=gastrack
   DB_USER=postgres
   DB_PASSWORD=your_postgres_password
   JWT_SECRET=super_secret_jwt_key_gastrack_2026_change_me
   JWT_EXPIRES_IN=15m
   CORS_ORIGIN=*
   ```
3. Run migrations and seed data:
   ```powershell
   npm run migrate
   npm run seed
   ```
4. Start the backend development server:
   ```powershell
   npm run dev
   ```
   *(Backend starts on `http://localhost:5000`)*

### 3. Frontend Setup
1. Open a second terminal and navigate to `frontend`:
   ```powershell
   cd frontend
   npm install
   ```
2. Create your `.env` file (copy from `.env.example`):
   ```dotenv
   VITE_API_URL=http://localhost:5000/api
   ```
3. Start the frontend development server:
   ```powershell
   npm run dev
   ```
   *(Frontend runs on `http://localhost:5173`)*

---

## System Accounts

| Role | Name | Username | Password | Default Home Route |
| :--- | :--- | :--- | :--- | :--- |
| **Owner** | Fernando Dela Cruz | `Fernando` | `fernando@owner` | `/staff/dashboard` |
| **Staff** | Liezel Pinoy | `Liezel` | `liezel@staff` | `/staff/dashboard` |
| **Rider** | Carlo Santos | `Carlo` | `carlo@rider` | `/rider/deliveries` |
| **Customer** | Juan Dela Cruz | `juan` | `juan@customer` | `/shop` |

---

## Initial Product Catalog

| Brand | Size | Retail Price (PHP) |
| :--- | :--- | :--- |
| **TOWNGAZ** | 11kg | ₱1,335.00 |
| **M - GAZ** | 11kg | ₱1,320.00 |
| **ISLAND** | 11kg | ₱1,390.00 |
| **GASUL** | 11kg | ₱1,455.00 |
| **SALES** | 11kg | ₱1,350.00 |
| **PETRON GASUL (Gasulet)** | 2.5kg | ₱480.00 |

---

## Testing & Quality Assurance

Run all test suites from the root directory:
```powershell
# Run both backend and frontend test suites
npm test

# Run backend integration tests only (Jest)
npm run test:backend

# Run frontend component/unit tests only (Vitest)
npm run test:frontend
```

---

## Instructor Presentation & Defense Walkthrough

To demonstrate the full fulfillment lifecycle to your capstone advisor or instructor:

1. **Step 1 — Customer Places Order (Shop & Checkout)**:
   - Sign in as `juan` / `juan@customer`.
   - Browse the catalog, add an 11kg cylinder to cart with **Swap: Yes**.
   - Navigate to **Cart** &rarr; **Checkout**, verify delivery address, and click **Place Order**.
   - View the order in **My Orders** in `Pending` state.
2. **Step 2 — Staff Confirms & Dispatches (Store Console)**:
   - Sign in as `Liezel` / `liezel@staff`.
   - View the new pending order on the **Dashboard** and open **Order Queue**.
   - Click **Confirm Order** (confirm delivery fee).
   - Click **Assign Rider** &rarr; select `Carlo`.
3. **Step 3 — Rider Delivers & Collects COD (Rider Mobile Shell)**:
   - Sign in as `Carlo` / `carlo@rider`.
   - On **My Deliveries**, view the newly assigned drop.
   - Click **Start Delivery** (status &rarr; `out_for_delivery`).
   - Click **Mark Delivered & Collected** &rarr; confirm the dialog verifying cash collection and empty tank retrieval.
4. **Step 4 — Automated Inventory Deduction & Financial Reporting**:
   - Return to Staff or Owner session.
   - On **Inventory**, note that full cylinder stock has automatically deducted by 1, and empty returns has incremented by 1!
   - On **Sales Reports** (Owner), review today's gross revenue and download the exported CSV.

---

## GitHub Repository Setup & Push Guide

To upload this project to your GitHub account:

1. **Initialize Git** in the project root:
   ```powershell
   git init
   git branch -M main
   ```

2. **Stage and Commit all project files**:
   ```powershell
   git add .
   git commit -m "feat: initial commit - GasTrack LPG store management system"
   ```

3. **Link to your GitHub repository and Push**:
   Create a new empty repository on [GitHub](https://github.com/new) (e.g. named `GasTrack`), then run:
   ```powershell
   git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/GasTrack.git
   git push -u origin main
   ```
