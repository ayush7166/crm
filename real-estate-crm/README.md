# 🏠 Uptown Lead Management System

A professional, full-stack Lead Management CRM for real estate teams, built with React, Node.js, Express, MongoDB, Redis, and Docker. Manage leads from first contact through closed deals with structured tracking, analytics, and team collaboration.

---

## 📸 App Preview

![](screenshot/1.png)
![](screenshot/2.png)
![](screenshot/3.png)
![](screenshot/4.png)
![](screenshot/5.png)
![](screenshot/6.png)
![](screenshot/7.png)
![](screenshot/8.png)

---
## 🎯 Core Features

- ✅ **User Authentication** — JWT-based login with role-based access control (Admin / Agent)

- ✅ **Bootstrap Admin Flow** — Secure first-admin setup with one-time bootstrap endpoint

- ✅ **Dashboard Analytics** — Real-time metrics including total leads, conversion rate, status distribution, source tracking, budget analysis, and follow-up scheduling

- ✅ **Lead Management** — Full CRUD operations with search, regex filtering, multi-criteria sorting, and pagination

- ✅ **Lead Lifecycle Tracking** — Status pipeline (New → Contacted → Site Visit → Closed) with timestamped activity logs

- ✅ **Notes & Activities** — Timestamped notes with embedded activity timeline for complete lead history

- ✅ **Follow-up Scheduling** — Track overdue and today's follow-ups with dedicated dashboard widgets

- ✅ **Lead Export** — Export leads to CSV format for external reporting and analysis

- ✅ **Admin User Management** — Create agents, reset passwords, activate/deactivate users, and delete accounts

- ✅ **Redis Caching** — Optimized dashboard stats caching with MongoDB fallback

- ✅ **Containerized Deployment** — Complete Docker Compose setup with MongoDB, Redis, backend, and frontend services

- ✅ **Structured Logging** — Winston-based logging with HTTP request tracking and error reporting

- ✅ **Rate Limiting** — Protection against brute-force attacks on authentication endpoints

- ✅ **Input Validation** — Field-level validation using express-validator

- ✅ **Security Headers** — Helmet.js security headers with CORS protection

---

## 🧱 Tech Stack

| Layer | Technology | Version |
|---|---|---|
| **Frontend** | React | 18.2.0 |
| | React Router | 6.14.0 |
| | Axios | 1.4.0 |
| | Recharts (Charts) | 2.7.2 |
| | CSS Custom Properties | — |
| **Backend** | Node.js | 18+ |
| | Express.js | 4.18.2 |
| | Mongoose (MongoDB ODM) | 7.4.0 |
| | jsonwebtoken (JWT) | 9.0.2 |
| | bcryptjs (Password hashing) | 2.4.3 |
| | ioredis (Redis client) | 5.3.2 |
| | express-validator | 7.0.1 |
| | Winston (Logger) | 3.9.0 |
| | Helmet (Security) | 7.0.0 |
| | Compression | 1.7.4 |
| | Morgan (HTTP logger) | 1.10.0 |
| **Database** | MongoDB | 6.0 |
| **Cache** | Redis | 7-alpine |
| **Containerization** | Docker | — |
| | Docker Compose | — |

---

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)

**Prerequisites:** Docker and Docker Compose installed

```bash
git clone <repo-url>
cd <project-dir>
docker-compose up --build -d
```

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api/v1
- **Health Check:** http://localhost:5000/health


Default credentials:
```
Email: admin@crm.local
Password: Admin@1234!
```

#### Seed Dummy Leads (Optional)

Populate the database with 10 sample leads for testing:

```bash
docker exec crm-backend npm run seed:dummy-leads
```

#### Custom Seeding

Override default admin credentials via environment variables:

```bash
SEED_ADMIN_NAME="Your Name"
SEED_ADMIN_EMAIL="your-email@example.com"
SEED_ADMIN_PASSWORD="YourSecurePassword123!"
```

---

### Option 2: Local Development

**Prerequisites:** 
- Node.js 18+
- MongoDB 6+ (running locally or remote URI)
- Redis 7+ (optional; falls back to MongoDB if unavailable)

#### Backend Setup

```bash
cd backend
npm install
npm run dev
```

Runs on `http://localhost:5000`

#### Frontend Setup (New Terminal)

```bash
cd frontend
npm install
npm start
```

Runs on `http://localhost:3000` (proxy configured to `/api/v1`)

#### Seed Admin Locally

```bash
cd backend
npm run seed
```

---

## 🌍 Environment Variables

### Backend Configuration

Create `backend/.env` file:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGO_URI=mongodb://localhost:27017/crm

# Redis (optional; cache service has built-in fallback)
REDIS_URL=redis://localhost:6379

# CORS
CORS_ORIGIN=http://localhost:3000

# JWT
JWT_SECRET=your-long-random-secret-key-change-in-production
JWT_EXPIRES_IN=7d

# Admin Bootstrap
ADMIN_SECRET=admin-setup-secret
```

**Docker Compose Environment:** Environment variables are pre-configured in `docker-compose.yml`. For production, update these values directly in the compose file or use a `.env` file with `docker-compose --env-file`.

### Frontend Configuration

The frontend is configured via `package.json`:

```json
{
  "proxy": "http://localhost:5000"
}
```

This proxy setting forwards all API calls from `http://localhost:3000/api/v1` to `http://localhost:5000/api/v1` during development.

---

## 🏗️ Architecture

### Layered Design Pattern

The backend follows a strict three-tier layered architecture:

```
┌──────────────────────────────────────────────────────────┐
│ HTTP Layer: Controllers                                  │
│ ├─ Request parsing & validation (express-validator)    │
│ ├─ Invoke services                                       │
│ └─ Send HTTP responses (status codes, JSON)              │
└────────────────┬─────────────────────────────────────────┘
                 │
┌────────────────▼─────────────────────────────────────────┐
│ Business Logic Layer: Services                           │
│ ├─ Implement business rules                              │
│ ├─ Coordinate multiple repositories                      │
│ ├─ Orchestrate workflows                                 │
│ └─ Throw semantic errors                                 │
└────────────────┬─────────────────────────────────────────┘
                 │
┌────────────────▼─────────────────────────────────────────┐
│ Data Access Layer: Repositories                          │
│ ├─ Mongoose queries only                                 │
│ ├─ No business logic                                     │
│ ├─ Swappable (easy to change persistence)                │
│ └─ Return raw documents                                  │
└──────────────────────────────────────────────────────────┘
```

**Benefits:**
- Clear separation of concerns
- Easier testing and maintenance
- Simple to add new features
- Repositories can be swapped (e.g., MongoDB → PostgreSQL)

### API Design

**Versioning:** All endpoints use `/api/v1` prefix, enabling future API versions without breaking current clients.

**RESTful principles:**
- `GET` — retrieve resources
- `POST` — create resources
- `PUT` — update resources
- `DELETE` — remove resources

**Route conflicts handled:** The `/leads/export` endpoint is defined before `/:id` to prevent `export` from being interpreted as a dynamic ID parameter.

**Atomic operations:** `POST /leads/:id/notes` is a dedicated endpoint to ensure atomic `$push` updates to the notes array, preventing race conditions.

---

## 📊 Database Schema

### Lead Document

```javascript
{
  _id: ObjectId,
  
  // Identity
  name: String (required, max 100 chars),
  phone: String (required, max 20 chars),
  email: String (required, valid email),
  
  // Requirements
  budget: Number (≥ 0),
  location: String (max 200 chars),
  propertyType: Enum ('1BHK', '2BHK', '3BHK', 'Plot', 'Villa', 'Commercial', 'Other'),
  
  // Classification
  source: Enum ('Facebook', 'Google', 'Referral', 'Walk-in', 'Website', 'Other'),
  status: Enum ('New', 'Contacted', 'Site Visit', 'Closed'),
  
  // Ownership & Follow-up
  assignedAgent: String (max 100 chars, free-text for now),
  followUpDate: Date (nullable),
  
  // Timeline
  activities: [
    {
      action: Enum ('created', 'status_changed', 'note_added', 'field_updated'),
      detail: String (max 500 chars),
      performedBy: String,
      createdAt: Date
    }
  ],
  
  // Notes
  notes: [
    {
      content: String (required),
      createdBy: String (default: 'Agent'),
      createdAt: Date,
      updatedAt: Date
    }
  ],
  
  // Metadata
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes for Query Optimization:**
- `{ name: 1 }` — Search by name
- `{ phone: 1 }` — Search by phone
- `{ status: 1, createdAt: -1 }` — Filter by status, sort by recency
- `{ source: 1, createdAt: -1 }` — Filter by source, sort by recency
- `{ createdAt: -1 }` — Sort by creation date

**Design Rationale:**
- **Embedded Notes:** Notes are always displayed with a lead and are never queried independently. Embedding avoids joins and keeps the lead document self-contained.
- **Embedded Activities:** Activities track lifecycle events and enable the lead timeline. Embedding them in the lead document provides a single-read history.
- **First-class `followUpDate`:** Enables range queries for overdue and today's follow-ups, efficient sorting, and dashboard aggregations.

### User Document

```javascript
{
  _id: ObjectId,
  name: String (required, 2–100 chars),
  email: String (required, unique, valid email),
  password: String (required, ≥ 8 chars, hashed with bcrypt),
  role: Enum ('admin', 'agent', default: 'agent'),
  isActive: Boolean (default: true),
  mustChangePassword: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

**Design Rationale:**
- **`mustChangePassword`:** Admins can create or reset users. New/reset users are forced to change their password on first login for security.
- **`isActive`:** Soft-delete pattern. Deactivated users cannot log in, and Redis cache is invalidated immediately for revocation.
- **`role`:** Controls access to endpoints. `admin` can manage users; `agent` can only manage leads.

---

## 🔌 API Reference

### Authentication

#### Bootstrap (One-Time Setup)

**`POST /api/v1/auth/bootstrap`** — Create the first admin account (rate-limited to 5 requests/15 min)

**Request Body:**
```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "SecurePassword123!"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "Admin User",
      "email": "admin@example.com",
      "role": "admin",
      "mustChangePassword": false
    }
  }
}
```

**Errors:**
- `400 Bad Request` — Validation failed (name, email, password format)
- `409 Conflict` — Admin already exists or email taken
- `429 Too Many Requests` — Rate limit exceeded

---

#### Login

**`POST /api/v1/auth/login`** — Authenticate and receive JWT (rate-limited to 10 requests/15 min)

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "SecurePassword123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "Admin User",
      "email": "admin@example.com",
      "role": "admin",
      "mustChangePassword": false,
      "isActive": true
    }
  }
}
```

**Errors:**
- `400 Bad Request` — Missing email or password
- `401 Unauthorized` — Invalid credentials or user inactive
- `429 Too Many Requests` — Rate limit exceeded

---

#### Get Current User

**`GET /api/v1/auth/me`** — Get authenticated user info (requires JWT)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin",
    "isActive": true,
    "mustChangePassword": false
  }
}
```

**Errors:**
- `401 Unauthorized` — Missing or invalid token

---

#### Change Password

**`PUT /api/v1/auth/change-password`** — Update password (requires JWT)

**Request Body:**
```json
{
  "currentPassword": "OldPassword123!",
  "newPassword": "NewPassword456!"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "Password changed successfully",
    "mustChangePassword": false
  }
}
```

**Errors:**
- `400 Bad Request` — Invalid new password format (min 8 chars)
- `401 Unauthorized` — Incorrect current password

---

### Leads

All lead endpoints require JWT authentication.

#### List Leads

**`GET /api/v1/leads`** — Retrieve paginated, filterable, and sortable leads

**Query Parameters:**
| Parameter | Type | Description | Example |
|---|---|---|---|
| `page` | number | Page number (1-indexed) | `1` |
| `limit` | number | Leads per page (default: 10, max: 100) | `20` |
| `search` | string | Regex search on name/phone/email | `John\|+919` |
| `status` | string | Filter by status (comma-separated) | `New,Contacted` |
| `source` | string | Filter by source (comma-separated) | `Facebook,Referral` |
| `sortBy` | string | Field to sort by | `name`, `createdAt`, `followUpDate` |
| `sortOrder` | string | Sort direction | `asc`, `desc` |

**Example Request:**
```bash
GET /api/v1/leads?page=1&limit=10&status=New&source=Facebook&sortBy=createdAt&sortOrder=desc
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "leads": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "phone": "+919876543210",
        "email": "john@example.com",
        "budget": 5000000,
        "location": "Mumbai",
        "propertyType": "2BHK",
        "source": "Facebook",
        "status": "New",
        "assignedAgent": "Raj Kumar",
        "followUpDate": "2026-05-15T00:00:00Z",
        "notes": [...],
        "activities": [...],
        "createdAt": "2026-05-01T12:00:00Z",
        "updatedAt": "2026-05-01T12:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 42,
      "pages": 5
    }
  }
}
```

**Errors:**
- `400 Bad Request` — Invalid pagination or sort parameters
- `401 Unauthorized` — Missing or invalid token

---

#### Create Lead

**`POST /api/v1/leads`** — Create a new lead

**Request Body:**
```json
{
  "name": "John Doe",
  "phone": "+919876543210",
  "email": "john@example.com",
  "budget": 5000000,
  "location": "Mumbai",
  "propertyType": "2BHK",
  "source": "Facebook",
  "assignedAgent": "Raj Kumar"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "phone": "+919876543210",
    "email": "john@example.com",
    "budget": 5000000,
    "location": "Mumbai",
    "propertyType": "2BHK",
    "source": "Facebook",
    "status": "New",
    "assignedAgent": "Raj Kumar",
    "notes": [],
    "activities": [{ "action": "created", "performedBy": "System", "createdAt": "..." }],
    "createdAt": "2026-05-01T12:00:00Z"
  }
}
```

**Errors:**
- `400 Bad Request` — Validation failed (missing required fields, invalid email, invalid enum values)
- `409 Conflict` — Email already exists

---

#### Get Lead by ID

**`GET /api/v1/leads/:id`** — Retrieve a single lead with full details

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "phone": "+919876543210",
    "email": "john@example.com",
    "budget": 5000000,
    "location": "Mumbai",
    "propertyType": "2BHK",
    "source": "Facebook",
    "status": "New",
    "assignedAgent": "Raj Kumar",
    "followUpDate": "2026-05-15T00:00:00Z",
    "notes": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "content": "Interested in 2BHK properties",
        "createdBy": "Raj Kumar",
        "createdAt": "2026-05-01T14:30:00Z"
      }
    ],
    "activities": [
      {
        "action": "created",
        "performedBy": "System",
        "createdAt": "2026-05-01T12:00:00Z"
      }
    ],
    "createdAt": "2026-05-01T12:00:00Z",
    "updatedAt": "2026-05-01T14:30:00Z"
  }
}
```

**Errors:**
- `404 Not Found` — Lead with given ID not found
- `400 Bad Request` — Invalid ObjectId format

---

#### Update Lead

**`PUT /api/v1/leads/:id`** — Update lead fields (agents can update their own leads; admins can update all)

**Request Body (partial update):**
```json
{
  "name": "John Smith",
  "status": "Contacted",
  "followUpDate": "2026-05-20T00:00:00Z"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Smith",
    "status": "Contacted",
    "followUpDate": "2026-05-20T00:00:00Z",
    "activities": [
      { "action": "status_changed", "detail": "New → Contacted", "performedBy": "Agent Name" },
      { "action": "field_updated", "detail": "name", "performedBy": "Agent Name" }
    ],
    "updatedAt": "2026-05-01T15:00:00Z"
  }
}
```

**Errors:**
- `400 Bad Request` — Validation failed (invalid enum values, invalid email format)
- `404 Not Found` — Lead not found

---

#### Delete Lead

**`DELETE /api/v1/leads/:id`** — Delete a lead (admin only)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "Lead deleted successfully"
  }
}
```

**Errors:**
- `403 Forbidden` — User is not an admin
- `404 Not Found` — Lead not found

---

#### Add Note to Lead

**`POST /api/v1/leads/:id/notes`** — Append a timestamped note to a lead

**Request Body:**
```json
{
  "content": "Follow up on Monday morning",
  "createdBy": "Raj Kumar"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "notes": [
      {
        "_id": "507f1f77bcf86cd799439013",
        "content": "Follow up on Monday morning",
        "createdBy": "Raj Kumar",
        "createdAt": "2026-05-01T16:00:00Z"
      }
    ],
    "activities": [
      {
        "action": "note_added",
        "detail": "Follow up on Monday morning",
        "performedBy": "System"
      }
    ]
  }
}
```

**Errors:**
- `400 Bad Request` — Empty note content
- `404 Not Found` — Lead not found

---

#### Export Leads

**`GET /api/v1/leads/export`** — Export leads as CSV file

**Query Parameters:** Same as `/leads` list endpoint (search, filter, sort)

**Response (200):** CSV file with columns: Name, Email, Phone, Budget, Location, Property Type, Source, Status, Assigned Agent, Follow-up Date, Created At

**Example:**
```bash
GET /api/v1/leads/export?status=New&source=Facebook
```

---

### Dashboard

#### Get Dashboard Stats

**`GET /api/v1/dashboard/stats`** — Get aggregated metrics (cached for 60 seconds)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "total": 42,
    "newCount": 15,
    "contactedCount": 12,
    "siteVisitCount": 10,
    "closedCount": 5,
    "staleLeads": 3,
    "conversionRate": 11.9,
    "contactRate": 52.4,
    "overdueFollowUps": 2,
    "todayFollowUps": 7,
    "avgBudget": 4500000,
    "totalPipeline": 189000000,
    "statusDistribution": [
      { "name": "New", "value": 15 },
      { "name": "Contacted", "value": 12 },
      { "name": "Site Visit", "value": 10 },
      { "name": "Closed", "value": 5 }
    ],
    "sourceDistribution": [
      { "name": "Facebook", "value": 18 },
      { "name": "Google", "value": 12 },
      { "name": "Referral", "value": 8 },
      { "name": "Walk-in", "value": 3 },
      { "name": "Website", "value": 1 }
    ],
    "propertyTypeDistribution": [
      { "name": "2BHK", "value": 18 },
      { "name": "3BHK", "value": 15 },
      { "name": "1BHK", "value": 8 },
      { "name": "Plot", "value": 1 }
    ],
    "leadsOverTime": [
      { "month": "Mar 2026", "count": 12 },
      { "month": "Apr 2026", "count": 18 },
      { "month": "May 2026", "count": 12 }
    ]
  }
}
```

**Errors:**
- `401 Unauthorized` — Missing or invalid token

---

### Users (Admin Only)

#### List Users

**`GET /api/v1/users`** — Get all users (admin only)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "507f1f77bcf86cd799439011",
      "name": "Admin User",
      "email": "admin@example.com",
      "role": "admin",
      "isActive": true,
      "mustChangePassword": false,
      "createdAt": "2026-05-01T12:00:00Z"
    }
  ]
}
```

---

#### Get User Directory

**`GET /api/v1/users/directory`** — Get safe user metadata (accessible to all authenticated users)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "507f1f77bcf86cd799439011",
      "name": "Raj Kumar",
      "email": "raj@example.com",
      "role": "agent"
    }
  ]
}
```

---

#### Create User

**`POST /api/v1/users`** — Create a new user (admin only)

**Request Body:**
```json
{
  "name": "New Agent",
  "email": "agent@example.com",
  "password": "TempPassword123!",
  "role": "agent"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439012",
    "name": "New Agent",
    "email": "agent@example.com",
    "role": "agent",
    "mustChangePassword": true,
    "isActive": true
  }
}
```

---

#### Update User

**`PUT /api/v1/users/:id`** — Update user details (admin only)

**Request Body:**
```json
{
  "name": "Updated Name",
  "role": "admin",
  "isActive": false
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439012",
    "name": "Updated Name",
    "email": "agent@example.com",
    "role": "admin",
    "isActive": false
  }
}
```

---

#### Reset User Password

**`POST /api/v1/users/:id/reset-password`** — Force user to change password on next login (admin only)

**Request Body:**
```json
{
  "temporaryPassword": "NewTempPassword456!"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "Password reset. User must change on next login.",
    "mustChangePassword": true
  }
}
```

---

#### Delete User

**`DELETE /api/v1/users/:id`** — Delete a user account (admin only)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "message": "User deleted successfully"
  }
}
```

---

## 🎯 Frontend Architecture

### Routing

Protected routes require valid JWT authentication. Role-based access enforced on the frontend with fallback backend checks.

| Route | Component | Access | Purpose |
|---|---|---|---|
| `/login` | Login | Public | User authentication |
| `/` | Redirect → `/dashboard` | Authenticated | Home redirect |
| `/dashboard` | Dashboard | Admin, Agent | Analytics and metrics |
| `/leads` | Leads List | Admin, Agent | Browse and filter leads |
| `/leads/new` | AddLead | Admin, Agent | Create new lead |
| `/leads/:id` | LeadDetail | Admin, Agent | View lead details and add notes |
| `/leads/:id/edit` | EditLead | Admin, Agent | Update lead information |
| `/change-password` | ChangePassword | Authenticated | Forced password update |
| `/users` | Users | Admin Only | User management interface |

### Authentication State Management

Auth state persists in `localStorage` via React Context:

```javascript
// localStorage keys
crm_token    // JWT token
crm_user     // User object
```

**Axios Integration:**
- JWT automatically attached to all requests via interceptor
- `401` responses trigger logout and redirect to login
- Auth state cleared on invalid token

### Key Components

- **Layout.js** — Navigation bar, sidebar, role-based menu items
- **Pagination.js** — Reusable pagination component for lead lists
- **StatusBadge.js** — Visual status indicator component

### State Management

React Context API for lightweight state management:
- `AuthContext` — User authentication and role
- Lead and dashboard state managed via component `useState` and API calls

---

## 🔐 Authentication & Authorization

### Bootstrap Flow

1. User calls `POST /api/v1/auth/bootstrap` with name, email, password
2. System checks if any admin exists
3. If no admin exists, creates first admin account
4. If admin already exists, returns `409 Conflict` error
5. Rate limited to 5 requests per 15 minutes

### JWT Strategy

- Token format: `Bearer <jwt>`
- Stored in `localStorage` (frontend)
- Extracted from `Authorization` header (backend)
- Decoded to extract `{ id, role }` for authorization checks

### Role-Based Access Control (RBAC)

**Admin Role:**
- Create, read, update, delete all leads
- Delete leads
- Full user management (create, update, reset password, delete)
- View all dashboard stats

**Agent Role:**
- Create and manage own leads
- View global dashboard stats (scoped to own leads in future)
- Access user directory for dropdowns
- Change own password

### Password Reset Flow

1. Admin calls `POST /api/v1/users/:id/reset-password` with temporary password
2. User receives temporary password via out-of-band channel (email/SMS)
3. On login, user is forced to `/change-password` due to `mustChangePassword: true`
4. User submits current (temporary) and new password
5. `mustChangePassword` is set to `false`

### Active Status Enforcement

- `isActive: false` blocks login immediately
- Every authenticated request checks `isActive` status
- Redis cache invalidated on user update for immediate revocation

---

## 💾 Redis Caching Strategy

### Cache-Aside Pattern

Dashboard stats are cached in Redis with automatic MongoDB fallback:

```javascript
// On GET /dashboard/stats:
1. Check Redis for cached stats (key: 'dashboard:stats')
2. If found and valid (< 60s), return cached data
3. If not found or expired:
   a. Query MongoDB for fresh aggregations
   b. Store in Redis with 60s TTL
   c. Return data to client
4. If Redis unavailable:
   a. Fall back to MongoDB directly (no caching)
   b. Return data to client
```

**Benefits:**
- Reduces repeated aggregation queries
- Sub-second response times for dashboard
- Graceful fallback if Redis is down

### User Active Status Cache

User `isActive` status is cached with immediate invalidation:

```javascript
// On user update:
1. Update MongoDB
2. Invalidate Redis cache entry (key: 'user:<id>:active')
3. Return updated user
```

---

## 🐳 Docker & Deployment

### Docker Compose Architecture

```yaml
Services:
├── mongodb:6.0
│   └─ Health check: mongosh ping
├── redis:7-alpine
│   └─ Health check: redis-cli ping
├── backend (Node.js + Express)
│   ├─ Depends on: mongodb (healthy), redis (healthy)
│   ├─ Port: 5000 → localhost:5000
│   └─ Environment: Production settings
├── frontend (React + Nginx)
│   ├─ Depends on: backend
│   ├─ Port: 80 → localhost:3000
│   └─ Static hosting + /api proxy
└── Volumes:
    └── mongodb_data (persistent storage)

Network: crm-network (bridge)
```

### Health Checks

Services are configured with health checks to ensure proper startup order:

- **MongoDB:** `mongosh --eval "db.adminCommand('ping')"`
- **Redis:** `redis-cli ping`
- **Backend:** Starts only after both MongoDB and Redis are healthy

### Environment Variables (Docker)

```yaml
# backend service environment
NODE_ENV: production
PORT: 5000
MONGO_URI: mongodb://mongodb:27017/crm
REDIS_URL: redis://redis:6379
CORS_ORIGIN: http://localhost:3000
JWT_SECRET: <long-random-secret>
JWT_EXPIRES_IN: 7d
ADMIN_SECRET: crm-admin-setup-2024
```

### Building for Production

```bash
# Build images
docker-compose build

# Run production stack
docker-compose up

# View logs
docker-compose logs -f backend

# Scale backend (if needed)
docker-compose up -d --scale backend=3
```

---

## 🧰 Middleware & Security

### Request Validation

- **express-validator:** Field-level validation for all inputs
- **Regex search sanitization:** Escapes special characters to prevent injection
- **Input size limits:** 10KB max for JSON/urlencoded bodies

### Error Handling

**Centralized error handler middleware:**
- Catches all thrown errors and validation failures
- Standardizes error responses with status codes and messages
- Logs errors to Winston for monitoring

**HTTP Status Codes:**
- `200` — Success (GET, PUT, DELETE)
- `201` — Resource created (POST)
- `400` — Validation or client error
- `401` — Authentication required
- `403` — Authorization denied (admin/agent role check)
- `404` — Resource not found
- `409` — Conflict (duplicate email, admin already exists)
- `429` — Rate limit exceeded
- `500` — Server error

### Security Headers (Helmet.js)

Automatically adds HTTP security headers:
- `Content-Security-Policy`
- `X-Frame-Options`
- `X-Content-Type-Options`
- `Strict-Transport-Security` (HTTPS only in production)

### Rate Limiting

- **Bootstrap endpoint:** 5 requests per 15 minutes (prevent admin creation spam)
- **Login endpoint:** 10 requests per 15 minutes (prevent brute-force attacks)

### CORS Protection

- Configured to allow requests from `CORS_ORIGIN` only (default: `http://localhost:3000`)
- Allowed methods: `GET, POST, PUT, DELETE`
- Allowed headers: `Content-Type, Authorization`

---

## 📝 Logging

Winston-based structured logging with multiple outputs:

- **Console:** Development logging
- **File:** Persistent logs (if configured)
- **HTTP requests:** Morgan integration logs all incoming requests
- **Error tracking:** Stack traces and error context

**Log Levels:**
- `error` — Application errors
- `warn` — Warnings (e.g., Redis unavailable)
- `info` — General information (database connections, startup)
- `http` — HTTP request logs

---

## 🎨 Frontend Styling

- **CSS Custom Properties:** Root-level color and spacing variables for consistent theming
- **Component Scoping:** Each component has scoped CSS to avoid conflicts
- **Responsive Design:** Mobile-first approach with media queries
- **Chart Visualization:** Recharts for interactive dashboard charts

---

## 🔄 Data Flow Example: Creating a Lead

```
User (Frontend)
    ↓ (form submission)
AddLead.js (validate form)
    ↓ (POST /api/v1/leads)
leadController.createLead()
    ↓ (validate request)
leadService.createLead()
    ↓ (business logic)
leadRepository.create()
    ↓ (Mongoose save)
MongoDB (persist document)
    ↓ (return created lead)
leadService (add activity)
    ↓ (return lead + activity)
leadController (send 201 response)
    ↓ (HTTP response)
Axios interceptor (update localStorage)
    ↓ (redirect to lead detail)
LeadDetail.js (display new lead)
```

---

## 🎯 Key Design Decisions & Trade-offs

### Decision 1: Embedded Notes & Activities

**Choice:** Embed notes and activities inside the lead document

**Trade-off:**
- ✅ Pro: Simple reads, no joins, one database round-trip
- ✅ Pro: Atomic `$push` prevents race conditions
- ✅ Pro: Lead document is self-contained
- ❌ Con: Document size grows with activity; eventual cleanup needed for very old leads
- ❌ Con: Cannot query notes independently

**Rationale:** Notes are always accessed with a lead and are never queried alone. The simplicity and atomicity outweigh size concerns for typical real estate CRM usage.

---

### Decision 2: JWT in localStorage

**Choice:** Store JWT in `localStorage` for client-side authentication

**Trade-off:**
- ✅ Pro: Simple to implement
- ✅ Pro: Works across browser tabs
- ❌ Con: Vulnerable to XSS attacks (if malicious script runs, token is exposed)
- ❌ Con: Not HttpOnly, so accessible to JavaScript

**Rationale:** This is an acceptable trade-off for internal/demo use. In production, migrate to `httpOnly` cookies + refresh tokens.

---

### Decision 3: React Context vs Redux

**Choice:** Use React Context API instead of Redux

**Trade-off:**
- ✅ Pro: Minimal boilerplate
- ✅ Pro: Built-in to React
- ✅ Pro: Sufficient for current app complexity
- ❌ Con: Potential performance issues with large state
- ❌ Con: No DevTools for time-travel debugging

**Rationale:** Context is lightweight and adequate for the current application. If state complexity grows significantly, migrate to Redux.

---

### Decision 4: Mongoose vs Raw MongoDB Driver

**Choice:** Use Mongoose ODM

**Trade-off:**
- ✅ Pro: Schema validation, middleware hooks, type safety
- ✅ Pro: Better developer experience
- ✅ Pro: Built-in query helpers and chainable API
- ❌ Con: Slight performance overhead
- ❌ Con: Additional abstraction layer

**Rationale:** Mongoose's validation and ergonomics outweigh the minimal performance cost for a real estate CRM.

---

### Decision 5: Text-based Agent Assignment

**Choice:** Store `assignedAgent` as free-text string instead of User reference

**Trade-off:**
- ✅ Pro: Flexible, no strict foreign key
- ✅ Pro: Simple schema, no migration needed
- ❌ Con: Cannot enforce agent existence
- ❌ Con: Cannot easily update all leads if agent name changes

**Rationale:** Designed for demo/internal use. In production, change to User reference and add cascading update logic.

---

### Decision 6: REST API vs GraphQL

**Choice:** REST API with versioning

**Trade-off:**
- ✅ Pro: Simple, predictable, easy to cache
- ✅ Pro: Matches HTTP semantics naturally
- ✅ Pro: No N+1 query issues (via proper endpoint design)
- ❌ Con: Multiple round-trips for related data (not applicable here)

**Rationale:** REST is sufficient for a CRUD-focused CRM. GraphQL is overkill for this use case.

---

## 🚀 Deployment & Scaling Considerations

### Horizontal Scaling

The backend is **stateless** and can be scaled horizontally behind a load balancer:

```yaml
# docker-compose example with 3 backend instances
backend:
  deploy:
    replicas: 3
```

### Load Balancer Setup (Nginx/HAProxy)

```nginx
upstream backend {
  server backend-1:5000;
  server backend-2:5000;
  server backend-3:5000;
}

server {
  listen 8000;
  location /api/v1 {
    proxy_pass http://backend;
    proxy_set_header X-Forwarded-For $remote_addr;
  }
}
```

### Database Replication

- **MongoDB Replication:** Deploy MongoDB replica set for high availability
- **Data Persistence:** Use external volumes or managed MongoDB service (Atlas)

### Caching Layer

- **Redis Replication:** Deploy Redis Sentinel for failover
- **Multi-tier Cache:** Add CDN for static frontend assets

### Monitoring & Observability

- **Application Monitoring:** New Relic, DataDog, or similar
- **Log Aggregation:** ELK Stack (Elasticsearch, Logstash, Kibana)
- **APM:** Application Performance Monitoring for slow queries
- **Alerting:** Prometheus + Grafana for metrics

### CI/CD Pipeline

```yaml
# GitHub Actions example
name: CI/CD
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build Docker images
        run: docker-compose build
      - name: Push to registry
        run: docker push myregistry.azurecr.io/...
      - name: Deploy to AKS
        run: kubectl apply -f k8s-manifests/
```

---

## 🔮 Future Improvements & Roadmap

### Short Term (1–2 weeks)
1. **Automated Tests** — Jest + Supertest for backend; React Testing Library for frontend
2. **Bulk Lead Import** — CSV file upload endpoint for lead migration
3. **Email Notifications** — Send follow-up reminders and status change notifications
4. **Search Optimization** — Full-text search using MongoDB Atlas Search or Elasticsearch

### Medium Term (1–2 months)
1. **Audit Logging** — Track all lead and user changes with timestamps and user IDs
2. **Real-time Collaboration** — Socket.io for multi-agent live updates
3. **Advanced Reporting** — Customizable reports, data export to Excel, PDF generation
4. **Lead Scoring** — Algorithmic lead qualification based on engagement and budget

### Long Term (3–6 months)
1. **CRM Integrations** — Sync with Salesforce, HubSpot, Pipedrive
2. **WhatsApp/SMS Integration** — Send status updates and follow-up reminders via messaging
3. **Mobile App** — React Native mobile companion app
4. **AI-Powered Insights** — Predictive lead scoring, automated follow-up suggestions
5. **Workflow Automation** — Custom lead pipelines and automated stage transitions

---

## 📦 Project Structure

```
.
├── docker-compose.yml              # Multi-service orchestration
├── backend/
│   ├── Dockerfile                  # Backend container config
│   ├── package.json                # Dependencies
│   ├── scripts/
│   │   ├── seed-admin.js           # First admin bootstrap
│   │   └── seedDummyLeads.js       # Dummy data for testing
│   └── src/
│       ├── app.js                  # Express app setup
│       ├── server.js               # Entry point
│       ├── config/
│       │   ├── index.js            # Config loader
│       │   ├── database.js         # MongoDB connection
│       │   └── redis.js            # Redis client
│       ├── models/
│       │   ├── Lead.js             # Lead schema
│       │   └── User.js             # User schema
│       ├── controllers/            # HTTP handlers
│       ├── services/               # Business logic
│       ├── repositories/           # Data access
│       ├── routes/                 # Express routes
│       ├── middleware/             # Auth, validation, errors
│       └── utils/
│           ├── AppError.js         # Custom error class
│           └── logger.js           # Winston logging
├── frontend/
│   ├── Dockerfile                  # Frontend container config
│   ├── nginx.conf                  # Nginx server config
│   ├── package.json                # Dependencies
│   ├── public/
│   │   └── index.html              # HTML entry point
│   └── src/
│       ├── App.js                  # Main app component
│       ├── index.js                # React entry point
│       ├── context/
│       │   └── AuthContext.js      # Auth state management
│       ├── pages/                  # Page components
│       ├── components/             # Reusable components
│       ├── services/
│       │   └── api.js              # Axios configuration
│       └── utils/
│           └── leads.js            # Helper functions
└── screenshot/                     # App screenshots
```

---

## ❓ FAQ

**Q: How do I reset a user's password?**
A: Use `POST /api/v1/users/:id/reset-password` with a temporary password. The user will be forced to change it on next login.

**Q: Can agents delete leads?**
A: No, only admins can delete leads. Agents can create, read, and update leads.

**Q: What happens if Redis is down?**
A: The cache service falls back to MongoDB. All features work normally, just without caching benefits.

**Q: How do I add new lead fields?**
A: Update the Lead schema in `backend/src/models/Lead.js`, add validation in controllers, update the API response, and update the frontend form component.

**Q: Can I use the system without Docker?**
A: Yes, use Option 2 (Local Development) with Node.js 18+, MongoDB 6+, and optionally Redis.

**Q: How do I deploy to production?**
A: Use `docker-compose build` to build images, push to a container registry (Docker Hub, ECR, ACR), and deploy to a container orchestration platform (AWS ECS, Azure ACI, Kubernetes).

---

## 📄 License

This project is provided as-is for educational and commercial use.

---

## 🤝 Support

For issues or questions, refer to the API documentation above or check the backend logs:

```bash
docker-compose logs -f backend
```

---

**Last Updated:** May 2026  
**Version:** 1.0.0
