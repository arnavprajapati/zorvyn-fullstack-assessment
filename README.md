# FinTrack — Full-Stack Financial Management System

A complete financial records management platform with role-based access control, dashboard analytics, and secure authentication. Built with **Express.js**, **MongoDB**, **Redis**, and **React**.

---

## Features

| Feature | Description |
|---------|-------------|
| **Authentication** | JWT + HTTP-only cookies, refresh tokens, OTP-based 2FA via email |
| **Role-Based Access** | Three roles — Viewer, Analyst, Admin — enforced at backend + frontend |
| **Financial Records** | Full CRUD with filtering by type, category, and date range |
| **Dashboard Analytics** | Server-side aggregation for totals, category breakdown, trends |
| **Soft Delete** | Records are flagged, not destroyed — preserves audit trail |
| **Rate Limiting** | Redis-backed per-user rate limiting with `X-RateLimit` headers |
| **Input Validation** | Zod schemas with `mongo-sanitize` for NoSQL injection prevention |
| **CSRF Protection** | Double-submit cookie pattern on all mutations |
| **Unit Tests** | 32 tests (Vitest) covering validation schemas and middleware |
| **API Documentation** | Full endpoint reference in [`backend/API_DOCS.md`](backend/API_DOCS.md) |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express.js v5, ES Modules |
| Database | MongoDB (Mongoose ODM) |
| Cache/Sessions | Redis |
| Auth | JWT, bcrypt, Nodemailer (OTP) |
| Validation | Zod |
| Frontend | React 19, Vite, Tailwind CSS v4 |
| Testing | Vitest |

---

## Prerequisites

- **Node.js** v18+
- **MongoDB** (local or Atlas)
- **Redis** (local or cloud)
- **SMTP credentials** (Gmail app password or similar)

---

## Project Structure

```
├── backend/
│   ├── config/          # DB, Zod schemas, JWT, CSRF, mailer
│   ├── controllers/     # user, admin, record, dashboard
│   ├── middlewares/      # isAuth, authorizeRoles, rateLimiter, TryCatch
│   ├── models/          # User, Record (Mongoose)
│   ├── routes/          # user, admin, record, dashboard
│   ├── tests/           # validation.test.js, middleware.test.js
│   ├── API_DOCS.md      # Full API documentation
│   ├── index.js         # Entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/  # RoleGuard
│   │   ├── context/     # AppContext (auth state)
│   │   ├── pages/       # Home, Dashboard, Records, ManageUsers, Login, Register, Verify
│   │   ├── App.jsx      # Routing with role protection
│   │   └── apiIntercepter.js  # Axios instance with token refresh
│   └── package.json
└── README.md
```

---

## Setup & Installation

### 1. Clone the repository

```bash
git clone https://github.com/arnavprajapati/zorvyn-fullstack-assessment.git
cd zorvyn-fullstack-assessment
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/fintrack
REDIS_URL=redis://localhost:6379

JWT_SECRET=your_jwt_secret_here
ACTIVATION_SECRET=your_activation_secret_here

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

FRONTEND_URL=http://localhost:5173
```

### 3. Frontend setup

```bash
cd ../frontend
npm install
```

### 4. Start the services

Make sure MongoDB and Redis are running, then:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```
Backend starts at `http://localhost:5000`

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```
Frontend starts at `http://localhost:5173`

---

## Running Tests

```bash
cd backend
npm test
```

Output:
```
✓ tests/validation.test.js (27 tests)
✓ tests/middleware.test.js (5 tests)

Test Files  2 passed (2)
     Tests  32 passed (32)
```

---

## Role-Based Access Control

| Action | Viewer | Analyst | Admin |
|--------|--------|---------|-------|
| View dashboard summary | ✅ | ✅ | ✅ |
| View category/trend insights | ❌ | ✅ | ✅ |
| View financial records | ❌ | ✅ (read-only) | ✅ |
| Filter records | ❌ | ✅ | ✅ |
| Create / Edit / Delete records | ❌ | ❌ | ✅ |
| Manage users | ❌ | ❌ | ✅ |

Enforced at **two layers**:
1. **Backend** — `authorizeRoles()` middleware per route
2. **Frontend** — `<RoleGuard />` component + conditional UI rendering

---

## API Overview

All endpoints are prefixed with `/api/v1`. Full details in [`API_DOCS.md`](backend/API_DOCS.md).

| Group | Endpoints | Auth |
|-------|-----------|------|
| **Auth** | `POST /register`, `/login`, `/verify`, `/refresh`, `/logout` | Public / Cookie |
| **Profile** | `GET /me` | Any authenticated |
| **Records** | `GET /records`, `POST`, `PUT /:id`, `DELETE /:id` | Analyst (GET) / Admin (mutations) |
| **Dashboard** | `GET /summary`, `/category-totals`, `/recent`, `/monthly-trends`, `/weekly-trends` | Any authenticated |
| **Admin** | `GET /admin/users`, `POST`, `PUT /:id`, `DELETE /:id` | Admin only |

---

## Rate Limiting

| Route Group | Limit | Window |
|-------------|-------|--------|
| Record reads | 60 req | 1 min |
| Record writes | 15 req | 1 min |

Returns `429 Too Many Requests` with `Retry-After` header when exceeded.

---

## Security Highlights

- Passwords hashed with **bcrypt** (10 salt rounds)
- HTTP-only, secure cookies for token transport
- **CSRF** protection on all state-changing operations
- **mongo-sanitize** on all user inputs
- Inactive users blocked at the middleware level
- Redis session tracking prevents concurrent logins

---

## License

ISC
