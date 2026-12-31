# GreenLoop – Waste Recycling Marketplace

**Waste Less. Live Greener.**

GreenLoop is a full-stack digital waste recycling marketplace built with the MERN stack (**MongoDB, Express.js, React.js, Node.js**) and **Tailwind CSS**. It connects **Households**, **Scrap Collectors**, **Recycling Companies**, and **Administrators** to streamline doorstep recyclable waste collection, real-time pickup tracking, and material processing.

---

## Key Features

- **Landing Page & Marketplace Explorer**: Environmental hero section, About Us, How It Works, dynamic Recyclable Materials explorer, partner Recycling Companies filter, real-time MongoDB Environmental Impact stats, Benefits, and working Contact form.
- **Authentication & Role-Based Access Control (RBAC)**:
  - Registration with full field validation for **Household**, **Scrap Collector**, and **Recycling Company** accounts.
  - Password hashing with `bcryptjs` and stateless JWT authentication.
  - Password reset flow (`/forgot-password`) and role-protected dashboards.
- **Household Dashboard**:
  - Live KPI cards (Total Requests, Pending, Active, Completed) and kg recycled.
  - Functional **Schedule Waste Pickup** form supporting 8 waste categories (`Plastic`, `Paper`, `Cardboard`, `Metal`, `Glass`, `Electronic Waste`, `Organic Waste`, `Mixed Waste`).
  - 6-stage **Pickup Tracking** timeline (`Pending` → `Accepted` → `Collector Assigned` → `In Progress` → `Completed` / `Cancelled`).
- **Scrap Collector Dashboard**:
  - Browse available pickup requests with household address, phone, and waste details.
  - **Atomic exclusive acceptance** (`findOneAndUpdate`) prevents multiple collectors from accepting the same request.
  - Step-by-step status progression through completion.
- **Recycling Company Dashboard**:
  - View available collected recyclable batches, filter by category, claim materials atomically, and update processing status (`Accepted` → `Processing` → `Completed`).
- **Admin Dashboard**:
  - Platform-wide real-time statistics, user management (search, filter, suspend/activate, delete), pickup monitoring, and full CRUD management for waste categories.

---
## Waste Recycling Workflow

GreenLoop follows a simple workflow to make recyclable waste collection easier:

1. **Household Registration:** Households create an account and log in to the platform.
2. **Schedule Pickup:** Households select the waste category and submit a pickup request.
3. **Collector Acceptance:** Scrap collectors browse available requests and accept a pickup.
4. **Pickup Tracking:** The household can track the pickup through different status stages.
5. **Material Recycling:** Recycling companies view collected recyclable materials, claim batches, and update their processing status.
6. **Admin Monitoring:** Administrators monitor users, pickup requests, waste categories, and platform activities.

This workflow connects households, scrap collectors, and recycling companies to support organized waste collection and recycling.
## Project Structure

```text
wastemanagement/
├── .env.example
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── seed.js
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── tests/api.test.js
└── frontend/
    ├── package.json
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── api/apiClient.js
        ├── components/
        ├── context/
        ├── pages/
        │   ├── household/
        │   ├── collector/
        │   ├── recycler/
        │   └── admin/
        ├── App.jsx
        └── main.jsx
```

---

## Prerequisites

- **Node.js** v18+ (tested on Node v26)
- **MongoDB** (local Community Server `mongodb://127.0.0.1:27017/greenloop` or MongoDB Atlas URI)
  - *Optional quick demo*: You can also set `USE_MEMORY_DB=true` in `backend/.env` to boot with an ephemeral in-memory MongoDB server pre-seeded with sample accounts.

---

## Installation & Setup

### 1. Configure Environment Variables

Copy `.env.example` into `backend/.env`:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` and verify your `MONGO_URI` and `JWT_SECRET`.

### 2. Install Backend Dependencies & Seed Data

```bash
cd backend
npm install
npm run seed
```

> **Seeded Demo Accounts** (password: `Password123!`):
> - **Admin**: `admin@greenloop.com`
> - **Household**: `maya@greenloop.com`
> - **Scrap Collector**: `collector@greenloop.com`
> - **Recycling Company**: `recycler@greenloop.com`

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

---

## Running the Application

Start the **Backend API** (port `5000`):

```bash
cd backend
npm run dev
```

Start the **Frontend Vite Server** (port `5173`):

```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Running Automated Tests & Production Build

Run the end-to-end backend API & MongoDB integration test suite:

```bash
cd backend
npm test
```

Build the frontend for production:

```bash
cd frontend
npm run build
```

---

## API Overview

| Endpoint | Method | Role | Description |
| :--- | :--- | :--- | :--- |
| `/api/auth/register` | POST | Public | Register household, collector, or recycler |
| `/api/auth/login` | POST | Public | Authenticate user & issue JWT |
| `/api/auth/forgot-password` | POST | Public | Reset password via verified email & phone |
| `/api/auth/me` | GET | Authenticated | Get logged-in user profile |
| `/api/users/profile` | GET / PUT | Authenticated | View or update profile |
| `/api/pickups` | POST | Household | Schedule a new waste pickup |
| `/api/pickups` | GET | Authenticated | List role-permitted pickup requests |
| `/api/pickups/:id/accept` | PATCH | Collector | Atomically accept a pending pickup |
| `/api/pickups/:id/status` | PATCH | Household/Collector/Admin | Update pickup tracking status |
| `/api/recyclers/materials` | GET | Recycler/Admin | View available & claimed material batches |
| `/api/recyclers/materials/:id/accept` | PATCH | Recycler | Atomically claim a collected material batch |
| `/api/recyclers/materials/:id/status` | PATCH | Recycler | Update recycling processing status |
| `/api/admin/users` | GET / PATCH / DELETE | Admin | Manage registered users |
| `/api/admin/categories` | POST / PUT / DELETE | Admin | Manage waste categories |
| `/api/stats/public` | GET | Public | Public environmental stats & categories |
| `/api/stats/dashboard` | GET | Authenticated | Real-time role dashboard metrics |
> This repository is a work in progress, created to bring together ideas, code, and useful resources in one place; explore the project, learn from its contents, and feel free to contribute improvements, report issues, or suggest new features that can help make it better for everyone.
