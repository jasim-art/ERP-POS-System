# Marina Shoes — مارينا للأحذية (Bilingual ERP)

Full-stack bilingual (**English / Arabic** with full **RTL** mirroring) shoe shop ERP management system modeled on an Axanta / Odoo Spiffy-style interface.

---

## Tech Stack

- **Frontend (`/client`)**: React 18, Vite, Tailwind CSS, React Router v7, `react-i18next`, Axios, Zustand, Recharts, Lucide React, React Hot Toast
- **Backend (`/server`)**: Node.js, Express, MongoDB + Mongoose, JWT + httpOnly cookies, `bcryptjs`, Zod validation, Helmet, CORS, Express Rate Limit, Multer, PDFKit, `csv-parse`
- **Shared (`/shared`)**: Shared roles, order statuses, payment methods, currency definitions, and stock thresholds

---

## Features

- **Bilingual EN / AR + RTL**:
  - Toggle on the Login page and in the top ERP navbar (`EN / العربية`), persisted in `localStorage` and user profile.
  - Dynamically updates `<html lang="ar" dir="rtl">`, loads **Cairo** for Arabic and **Lato / Inter** for English, mirrors sidebars, tables, directional icons, and formats currency & dates via `Intl`.
  - Bilingual product and category records (`{ en, ar }`) rendered in the active language.
- **Axanta-Inspired ERP UI**:
  - Exact `#F2F6FF` login page with centered Marina Shoes logo above the white card, `#2F2D6C` primary CTA, Reset Password link, `- or -` divider, secondary `Login via Marina Shoes` action, and footer.
  - Top `#006DC2` horizontal navbar with `Alt+A` full-screen **App Switcher Grid**, collapsible sidebar, Dark/Light mode toggle, low-stock alert notifications, and floating edge utility dock.
- **Complete Shoe Shop Modules**:
  - **Dashboard**: Today's sales, orders count, low-stock alerts, top-selling shoes, and 30-day sales chart.
  - **Products**: Table & Grid views, bilingual names/descriptions, multi-image upload, size/color/stock variants, search, category filter, pagination, and CSV Import/Export.
  - **POS Sales**: Fast product grid, size/color variant picker, cart, discount, customer selection, payment methods (`cash`, `card`, `transfer`), automatic stock deduction, and printable Marina Shoes receipt + PDF download.
  - **Inventory**: Stock levels per size/color, low-stock filtering, stock adjustments (`in` / `out` / `adjust`), and stock movement audit log.
  - **Customers**: Directory CRUD and per-customer purchase history.
  - **Invoices & Reports**: Invoice list, status updates (with automatic stock restoration on cancel/refund), PDF invoice download, and date-range sales analytics.
  - **Users & Roles**: Admin user management with `admin`, `manager`, and `cashier` RBAC.
  - **Settings**: Bilingual shop name, currency (`SAR`, `AED`, `EGP`, `USD`), tax rate, default language, phone, and address.

---

## Project Structure

```text
marina-shoes/
├── client/
│   ├── src/
│   │   ├── components/      # ControlPanel, LanguageSwitcher, MarinaLogo, Modal, ProtectedRoute
│   │   ├── hooks/           # useFormatters (currency, dates, localized strings)
│   │   ├── layouts/         # ERPLayout (navbar, collapsible sidebar, app grid, dock)
│   │   ├── locales/         # en.json, ar.json, i18n.js
│   │   ├── pages/           # Login, ResetPassword, Dashboard, Products, POS, Inventory, Customers, Invoices, Users, Settings, 404
│   │   ├── services/        # Axios instance with JWT & Accept-Language header
│   │   ├── store/           # Zustand auth & app stores
│   │   └── styles/          # Tailwind + print + font rules
│   ├── .env.example
│   ├── .env.development
│   └── .env.production
├── server/
│   ├── src/
│   │   ├── config/          # env.js, db.js, multer.js
│   │   ├── controllers/     # 9 modular REST controllers
│   │   ├── middleware/      # authRequired, roleRequired, locale, validate, errorHandler
│   │   ├── models/          # User, Category, Product, Customer, Order, StockMovement, Settings
│   │   ├── routes/          # Express API routers
│   │   ├── utils/           # i18nMessages, jwt, pdfInvoice, csvHelper, emailService
│   │   ├── app.js
│   │   ├── seedData.js
│   │   └── seed.js
│   ├── tests/               # Integration tests (node:test + supertest + mongodb-memory-server)
│   ├── server.js
│   ├── .env.example
│   ├── .env.development
│   └── .env.production
├── shared/
│   └── constants.js
└── package.json
```

---

## Setup & Running Locally

### 1. Install Dependencies

```bash
npm install
npm install --prefix server
npm install --prefix client
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.development` (already pre-configured for local development) in both `/server` and `/client`.

> **Tip (Running without local MongoDB)**: If you do not have MongoDB installed locally, set `USE_MEMORY_DB=true` in `server/.env.development`. The backend will automatically start an in-memory MongoDB instance and seed Marina Shoes sample data on startup.

### 3. Seed Sample Data (when using local/remote MongoDB)

```bash
npm run seed
```

**Default Seeded Accounts** (password for all: `ChangeMe123!`):
- **Admin**: `admin@marinashoes.com`
- **Manager**: `manager@marinashoes.com`
- **Cashier**: `cashier@marinashoes.com`

### 4. Start Development Servers

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`

---

## Running Tests & Production Build

```bash
# Run backend API integration tests
npm run test:server

# Build production frontend bundle
npm run build
```

## Production Deployment

1. Set production environment variables in `server/.env.production` (`NODE_ENV=production`, strong `JWT_SECRET`, `MONGO_URI`, `CLIENT_ORIGIN`) and `client/.env.production` (`VITE_API_URL`).
2. Build the client (`npm run build`) and serve `client/dist` via Nginx, Vercel, or Cloudflare Pages.
3. Run the API with `npm start --prefix server` behind HTTPS/reverse proxy.
