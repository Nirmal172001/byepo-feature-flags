# Multi-Tenant Feature Flag Management System

Byepo Technologies - Technical Assessment

## What This Project Does

This is a SaaS-style feature flag system with 3 separate frontend apps and 1 backend API.

- **Super Admin** can create organisations
- **Org Admin** can create and manage feature flags
- **End User** can check if a feature is enabled for their organisation

---

## Tech Stack

- Backend: Node.js + Express + PostgreSQL
- Frontend: React + Vite + Tailwind CSS
- Auth: Custom JWT (no third-party auth)

---

## How to Run This Project

### Step 1 — Requirements

- Node.js installed
- PostgreSQL installed and running

### Step 2 — Database Setup

Open PostgreSQL and run:

```sql
CREATE DATABASE byepo_flags;

\c byepo_flags

CREATE TABLE organisations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('super_admin', 'org_admin', 'end_user')),
  org_id INTEGER REFERENCES organisations(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE feature_flags (
  id SERIAL PRIMARY KEY,
  flag_key VARCHAR(255) NOT NULL,
  is_enabled BOOLEAN DEFAULT false,
  org_id INTEGER NOT NULL REFERENCES organisations(id),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(flag_key, org_id)
);
```

### Step 3 — Backend

```bash
cd backend
npm install
npm run dev
```

Backend runs on: http://localhost:5000

### Step 4 — Super Admin App

```bash
cd super-admin-app
npm install
npm run dev
```

Opens on: http://localhost:5173
Login: admin@byepo.com / superadmin123

### Step 5 — Admin App

```bash
cd admin-app
npm install
npm run dev
```

Opens on: http://localhost:5174

### Step 6 — User App

```bash
cd user-app
npm install
npm run dev
```

Opens on: http://localhost:5175

---

## How to Use

### As Super Admin

1. Go to http://localhost:5173
2. Login with admin@byepo.com / superadmin123
3. Create an organisation
4. Note the Organisation ID shown

### As Org Admin

1. Go to http://localhost:5174
2. Click Sign Up
3. Enter your details + Organisation ID from Super Admin
4. Create feature flags and enable/disable them

### As End User

1. Go to http://localhost:5175
2. Click Sign Up
3. Enter your details + Organisation ID
4. Type a flag key and check if it is enabled

---

## Self Assessment

| Category    | Score | Notes                                         |
| ----------- | ----- | --------------------------------------------- |
| Performance | 7/10  | DB connection pooling, no N+1 queries         |
| Readability | 8/10  | Separated controllers, routes, middleware     |
| Stability   | 7/10  | Error handling on all API routes              |
| Testability | 5/10  | No unit tests written due to time constraints |
