# Zorvyn — API Documentation

Base URL: `http://localhost:5000/api/v1`

All protected endpoints require an `accessToken` cookie (set automatically on login).  
All mutation endpoints (POST, PUT, DELETE) also require a valid `X-CSRF-Token` header.

---

## Table of Contents

1. [Authentication](#1-authentication)
2. [Admin — User Management](#2-admin--user-management)
3. [Financial Records](#3-financial-records)
4. [Dashboard Analytics](#4-dashboard-analytics)
5. [Role-Based Access Matrix](#5-role-based-access-matrix)
6. [Rate Limiting](#6-rate-limiting)
7. [Error Handling](#7-error-handling)

---

## 1. Authentication

### POST `/register`

Register a new user account.

**Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepass1"
}
```

**Validation:**

| Field    | Type   | Rules                         |
|----------|--------|-------------------------------|
| name     | string | min 3 characters              |
| email    | string | valid email format            |
| password | string | min 8 characters              |

**Response:** `201 Created`

```json
{
  "message": "OTP sent to your email",
  "activationToken": "<jwt>"
}
```

---

### POST `/verify/:token`

Verify the activation token from the registration email link.

**Params:** `token` — JWT activation token

**Response:** `200 OK`

```json
{ "message": "Account activated" }
```

---

### POST `/login`

Login with email and password. Sets `accessToken`, `refreshToken`, and `csrfToken` cookies.

**Body:**

```json
{
  "email": "john@example.com",
  "password": "securepass1"
}
```

**Response:** `200 OK`

```json
{
  "message": "OTP sent to your email"
}
```

---

### POST `/verify`

Verify OTP received via email after login.

**Body:**

```json
{
  "otp": "123456",
  "activationToken": "<jwt>"
}
```

**Response:** `200 OK` — Sets HTTP-only cookies (`accessToken`, `refreshToken`, `csrfToken`)

```json
{
  "message": "Login successful",
  "user": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "viewer",
    "status": "active"
  }
}
```

---

### GET `/me`

Get the authenticated user's profile.

**Auth:** `accessToken` cookie required

**Response:** `200 OK`

```json
{
  "user": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "viewer",
    "status": "active",
    "createdAt": "2026-04-01T..."
  }
}
```

---

### POST `/refresh`

Refresh the access token using the refresh token cookie.

**Response:** `200 OK` — Sets new `accessToken` cookie

```json
{ "message": "Token refreshed" }
```

---

### POST `/logout`

Logout and invalidate the session.

**Auth:** `accessToken` cookie + `X-CSRF-Token` header

**Response:** `200 OK`

```json
{ "message": "Logged out successfully" }
```

---

### POST `/refresh-csrf`

Get a fresh CSRF token.

**Auth:** `accessToken` cookie required

**Response:** `200 OK` — Sets new `csrfToken` cookie

```json
{ "message": "CSRF token refreshed" }
```

---

## 2. Admin — User Management

> All endpoints require **admin** role + `accessToken` + `X-CSRF-Token` (for mutations).

### GET `/admin/users`

List all users.

**Response:** `200 OK`

```json
{
  "users": [
    {
      "_id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "viewer",
      "status": "active",
      "createdAt": "2026-04-01T..."
    }
  ]
}
```

---

### POST `/admin/users`

Create a new user (bypasses OTP verification).

**Headers:** `X-CSRF-Token: <token>`

**Body:**

```json
{
  "name": "Analyst User",
  "email": "analyst@example.com",
  "password": "password123",
  "role": "analyst"
}
```

**Validation:**

| Field    | Type   | Rules                                           |
|----------|--------|-------------------------------------------------|
| name     | string | min 3 characters                                |
| email    | string | valid email, must be unique                     |
| password | string | min 8 characters                                |
| role     | string | `viewer`, `analyst`, or `admin` (default: `viewer`) |

**Response:** `201 Created`

```json
{
  "message": "User created successfully",
  "user": {
    "_id": "...",
    "name": "Analyst User",
    "email": "analyst@example.com",
    "role": "analyst",
    "status": "active"
  }
}
```

---

### PUT `/admin/users/:id`

Update a user's role or status. Admins cannot modify their own account.

**Headers:** `X-CSRF-Token: <token>`

**Params:** `id` — User's MongoDB ObjectId

**Body (all fields optional):**

```json
{
  "role": "admin",
  "status": "inactive"
}
```

**Validation:**

| Field  | Type   | Rules                            |
|--------|--------|----------------------------------|
| role   | string | `viewer`, `analyst`, or `admin`  |
| status | string | `active` or `inactive`           |

**Response:** `200 OK`

```json
{
  "message": "User updated successfully",
  "user": { "_id": "...", "name": "...", "role": "admin", "status": "active" }
}
```

**Error:** `400` if trying to modify own account.

---

### DELETE `/admin/users/:id`

Delete a user permanently. Admins cannot delete their own account.

**Headers:** `X-CSRF-Token: <token>`

**Params:** `id` — User's MongoDB ObjectId

**Response:** `200 OK`

```json
{ "message": "User deleted successfully" }
```

---

## 3. Financial Records

> All endpoints require authentication.  
> **GET** requires `analyst` or `admin` role.  
> **POST / PUT / DELETE** require `admin` role only.  
> Rate limited: 60 reads/min, 15 writes/min per user.

### GET `/records`

List the authenticated user's financial records with filtering and pagination.

**Query Parameters:**

| Param     | Type   | Description                           | Example          |
|-----------|--------|---------------------------------------|------------------|
| type      | string | Filter by `income` or `expense`       | `?type=expense`  |
| category  | string | Filter by exact category name         | `?category=Food` |
| startDate | string | Records on or after this date (ISO)   | `?startDate=2026-01-01` |
| endDate   | string | Records on or before this date (ISO)  | `?endDate=2026-03-31`   |
| page      | number | Page number (default: 1)              | `?page=2`        |
| limit     | number | Records per page (default: 20, max: 100) | `?limit=50`  |

**Response:** `200 OK`

```json
{
  "records": [
    {
      "_id": "...",
      "user": "...",
      "amount": 5000,
      "type": "income",
      "category": "Salary",
      "date": "2026-04-01T00:00:00.000Z",
      "notes": "March salary",
      "isDeleted": false,
      "createdAt": "2026-04-01T..."
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 42,
    "pages": 3
  }
}
```

> Soft-deleted records (`isDeleted: true`) are automatically excluded.

---

### POST `/records`

Create a new financial record.

**Headers:** `X-CSRF-Token: <token>`

**Body:**

```json
{
  "amount": 250.50,
  "type": "expense",
  "category": "Food",
  "date": "2026-04-01",
  "notes": "Lunch with team"
}
```

**Validation:**

| Field    | Type   | Rules                                |
|----------|--------|--------------------------------------|
| amount   | number | must be positive (> 0)               |
| type     | string | `income` or `expense`                |
| category | string | 1–50 characters, required            |
| date     | string | valid date string (ISO parseable)    |
| notes    | string | max 500 characters, optional (default: `""`) |

**Response:** `201 Created`

```json
{
  "message": "Record created successfully",
  "record": { "_id": "...", "amount": 250.50, "type": "expense", ... }
}
```

---

### PUT `/records/:id`

Update an existing record. All fields are optional (partial update).

**Headers:** `X-CSRF-Token: <token>`

**Params:** `id` — Record's MongoDB ObjectId

**Body (all fields optional):**

```json
{
  "amount": 300,
  "category": "Transport"
}
```

**Response:** `200 OK`

```json
{
  "message": "Record updated successfully",
  "record": { ... }
}
```

**Error:** `404` if record not found or belongs to a different user.

---

### DELETE `/records/:id`

Soft-delete a financial record. The record is marked with `isDeleted: true` and `deletedAt` timestamp, but remains in the database.

**Headers:** `X-CSRF-Token: <token>`

**Params:** `id` — Record's MongoDB ObjectId

**Response:** `200 OK`

```json
{ "message": "Record deleted successfully" }
```

---

## 4. Dashboard Analytics

> All endpoints require authentication (any role).  
> These endpoints use **MongoDB Aggregation Pipelines** for server-side computation.  
> Soft-deleted records are automatically excluded.

### GET `/dashboard/summary`

Returns total income, total expenses, net balance, and record count for the authenticated user.

**Response:** `200 OK`

```json
{
  "totalIncome": 150000,
  "totalExpenses": 42000,
  "netBalance": 108000,
  "recordCount": 85
}
```

---

### GET `/dashboard/category-totals`

Returns spending/income grouped by category and type, sorted by total descending.

**Response:** `200 OK`

```json
{
  "categoryTotals": [
    { "category": "Salary", "type": "income", "total": 120000, "count": 4 },
    { "category": "Food", "type": "expense", "total": 15000, "count": 30 },
    { "category": "Transport", "type": "expense", "total": 8000, "count": 20 }
  ]
}
```

---

### GET `/dashboard/recent`

Returns the most recent financial records.

**Query Parameters:**

| Param | Type   | Description              | Default | Max |
|-------|--------|--------------------------|---------|-----|
| limit | number | Number of records to return | 10   | 50  |

**Response:** `200 OK`

```json
{
  "recent": [
    {
      "_id": "...",
      "amount": 250,
      "type": "expense",
      "category": "Food",
      "date": "2026-04-01T...",
      "notes": "Lunch"
    }
  ]
}
```

---

### GET `/dashboard/monthly-trends`

Returns income, expenses, and net per month. Uses `$year` and `$month` aggregation operators.

**Query Parameters:**

| Param  | Type   | Description                 | Default | Max |
|--------|--------|-----------------------------|---------|-----|
| months | number | Number of months to look back | 12    | 24  |

**Response:** `200 OK`

```json
{
  "trends": [
    { "year": 2026, "month": 1, "income": 50000, "expenses": 12000, "net": 38000, "count": 15 },
    { "year": 2026, "month": 2, "income": 50000, "expenses": 18000, "net": 32000, "count": 22 }
  ]
}
```

---

### GET `/dashboard/weekly-trends`

Returns income, expenses, and net per ISO week.

**Query Parameters:**

| Param | Type   | Description                 | Default | Max |
|-------|--------|-----------------------------|---------|-----|
| weeks | number | Number of weeks to look back | 8      | 52  |

**Response:** `200 OK`

```json
{
  "trends": [
    { "year": 2026, "week": 12, "income": 12000, "expenses": 3500, "net": 8500, "count": 8 },
    { "year": 2026, "week": 13, "income": 15000, "expenses": 6000, "net": 9000, "count": 11 }
  ]
}
```

---

## 5. Role-Based Access Matrix

| Endpoint                    | Viewer | Analyst | Admin |
|-----------------------------|--------|---------|-------|
| `GET /me`                   | ✅     | ✅      | ✅    |
| `GET /dashboard/summary`    | ✅     | ✅      | ✅    |
| `GET /dashboard/category-totals` | ✅ | ✅     | ✅    |
| `GET /dashboard/recent`     | ✅     | ✅      | ✅    |
| `GET /dashboard/monthly-trends`  | ✅ | ✅     | ✅    |
| `GET /dashboard/weekly-trends`   | ✅ | ✅     | ✅    |
| `GET /records`              | ❌     | ✅      | ✅    |
| `POST /records`             | ❌     | ❌      | ✅    |
| `PUT /records/:id`          | ❌     | ❌      | ✅    |
| `DELETE /records/:id`       | ❌     | ❌      | ✅    |
| `GET /admin/users`          | ❌     | ❌      | ✅    |
| `POST /admin/users`         | ❌     | ❌      | ✅    |
| `PUT /admin/users/:id`      | ❌     | ❌      | ✅    |
| `DELETE /admin/users/:id`   | ❌     | ❌      | ✅    |

**Enforcement layers:**

1. `isAuth` — Verifies JWT, checks session in Redis, blocks inactive users
2. `authorizeRoles(...roles)` — Factory middleware that checks `req.user.role`
3. `verifyCSRFToken` — Required on all mutation endpoints (POST/PUT/DELETE)

---

## 6. Rate Limiting

Rate limiting is implemented using **Redis** with a sliding window counter.

| Route Group          | Limit        | Window | Redis Prefix |
|----------------------|--------------|--------|--------------|
| Record reads (GET)   | 60 requests  | 1 min  | `rl:rec:r`   |
| Record writes (POST/PUT/DELETE) | 15 requests | 1 min | `rl:rec:w` |

**Response headers on every request:**

```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 42
```

**When limit is exceeded:** `429 Too Many Requests`

```json
{
  "message": "Too many requests. Please try again later.",
  "retryAfter": 34
}
```

```
Retry-After: 34
```

> The rate limiter uses a **fail-open** strategy: if Redis is unavailable, requests pass through.

---

## 7. Error Handling

All errors follow a consistent JSON structure:

```json
{ "message": "Human-readable error description" }
```

### Standard Status Codes

| Code | Meaning              | Example                              |
|------|----------------------|--------------------------------------|
| 200  | Success              | Record updated, user listed          |
| 201  | Created              | Record or user created               |
| 400  | Bad Request          | Validation error, duplicate email    |
| 401  | Unauthorized         | Session expired                      |
| 403  | Forbidden            | Inactive account, insufficient role  |
| 404  | Not Found            | Record or user not found             |
| 429  | Too Many Requests    | Rate limit exceeded                  |
| 500  | Internal Server Error| Unexpected server failure            |

### Validation Errors

Validation is handled by **Zod** schemas. On failure, the first validation issue is returned:

```json
{ "message": "Amount must be a positive number" }
```

### Security

- All inputs are sanitized with `mongo-sanitize` to prevent NoSQL injection
- Passwords are hashed with `bcrypt` (10 salt rounds)
- Tokens use HTTP-only, secure cookies
- CSRF protection on all state-changing operations

---

## Data Persistence

| Technology | Purpose                                      |
|------------|----------------------------------------------|
| MongoDB    | Primary database (via Mongoose ODM)           |
| Redis      | Session management, user caching, OTP storage, rate limiting |

### Key Models

**User** — `name`, `email`, `password`, `role` (viewer/analyst/admin), `status` (active/inactive)

**Record** — `user`, `amount`, `type` (income/expense), `category`, `date`, `notes`, `isDeleted`, `deletedAt`

### Soft Delete

Records are never permanently deleted via the API. The `DELETE /records/:id` endpoint sets:

```json
{ "isDeleted": true, "deletedAt": "2026-04-01T12:00:00.000Z" }
```

All queries (listings, aggregations, dashboard) automatically filter out soft-deleted records.
