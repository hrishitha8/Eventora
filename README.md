# Eventora — Event and Volunteer Management System

A complete, production-quality full-stack **Event and Volunteer Management System** built with **React (Vite), Tailwind CSS, Framer Motion, Recharts, Node.js, Express.js, and MongoDB (Mongoose)**.

---

## Key Features

### Public Experience
- **Modern 3D SaaS-style UI** — Deep navy & charcoal palette, emerald green & electric blue accents, glassmorphism cards, subtle 3D depth hover transitions, and smooth Framer Motion animations.
- **8 Public Pages**: Home, About Us, Explore Events (live search, category & date filters, pagination), Event Details (registration & volunteer application modals, downloadable public event guides), Contact Us (persisted to `activityLogs` & notifies admins), Login, Registration, and Forgot/Reset Password.

### User / Volunteer Portal (6 Pages)
- **Personalized Dashboard**: Real-time KPIs, upcoming registered events, registration history, volunteer applications, recent activity log, and notifications panel.
- **My Registrations**: Filterable table with safe cancellation (automatically releases reserved seat).
- **My Volunteer Applications**: Track status, download attached supporting documents, or withdraw applications.
- **My Participated Events**: Verified record of completed participant and volunteer events.
- **Notifications**: Mark individual or all notifications as read, or delete them.
- **My Profile**: Update contact info, organization, skills, and bio.

### Admin Console (10 Pages)
- **Admin Overview**: 6 live KPI cards + **5 Recharts analytics charts** powered by MongoDB aggregations (Monthly Event Creation, Registration Trends, Volunteer Participation, Event Category Distribution, Registration Status Breakdown).
- **Event Management**: Create, Edit, Delete, Publish/Unpublish, cover image upload, capacity management, and featured event toggle.
- **Registration Approvals**: Search/filter registrations, approve (atomically reserves a seat), reject/cancel (atomically releases seat), mark participation status, and leave review notes.
- **Volunteer Management**: Filter by event, role, and status; view full motivation & experience; securely download supporting documents; approve/reject with review notes.
- **User Directory**: Searchable/paginated directory with full user history modal and account activate/deactivate controls.
- **Document Management**: Multer-validated private uploads stored outside static public routes, authorized streaming downloads, metadata in MongoDB, and clean deletions.
- **Reports & Analytics**: Filter by event, date range, registration status, and volunteer status; inspect event-wise bar chart & table; **export RFC-4180 CSV reports** (with spreadsheet formula-injection protection).
- **Admin Settings / Profile**: Update administrator profile details.

---

## Security Highlights
- Password hashing using **bcryptjs** (12 salt rounds); passwords are excluded from queries and JSON serialization.
- **JWT authentication** with expiry verification, inactive account blocking, and automatic 401 session cleanup on the client.
- **Role-Based Access Control (RBAC)**: Public registration always creates `USER` accounts; `ADMIN` accounts are provisioned solely through the secure CLI seed script.
- **Atomic / Transaction-Safe Seat Management**: Uses MongoDB transactions on replica sets/Atlas and atomic conditional updates (`availableSeats: { $gte: 1 }`) on standalone MongoDB to prevent overbooking under concurrent requests.
- **Private Document Uploads**: Strict MIME type, extension, and size validation; UUID-renamed files; path-traversal protection; authenticated streaming downloads with `X-Content-Type-Options: nosniff`.
- **Hardened API Middleware**: `helmet`, strict `cors` allowlist, `express-rate-limit` (global + stricter auth limiter), `express-mongo-sanitize`, `express-validator`, and centralized error handling.

---

## Database Schema (10 MongoDB Collections)

1. `users` — Member & administrator accounts
2. `events` — Events, capacity, seats, schedules, status, organizer details
3. `eventCategories` — Category metadata, icons, and colors
4. `registrations` — Participant registrations with unique `(user, event)` index & `seatReserved` tracking
5. `volunteerApplications` — Volunteer role applications with linked supporting document ref
6. `documents` — Private file metadata (never leaks server disk paths)
7. `notifications` — User & admin alert inbox
8. `attendance` — Attendance tracking per `(user, event, roleType)`
9. `activityLogs` — Immutable audit trail for actions across users and admins
10. `reports` — Metadata history for generated CSV exports and reports

---

## Project Folder Structure

```text
Eventora/
├── package.json                  # Convenience root scripts
├── .gitignore
├── API_DOCS.md                   # Complete REST API reference
├── postman_collection.json       # Importable Postman v2.1 collection
├── README.md
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── server.js                 # HTTP entry point & graceful shutdown
│   ├── tests/api.test.js         # Security & app load unit tests
│   ├── uploads/                  # Private storage (events, volunteers, documents, images)
│   └── src/
│       ├── app.js                # Express app & middleware pipeline
│       ├── config/               # env.js, db.js
│       ├── models/               # 10 Mongoose models
│       ├── middleware/           # auth, upload, validate, rateLimiter, errorHandler
│       ├── services/             # seatService, reportService
│       ├── validators/           # express-validator schemas
│       ├── utils/                # ApiError, asyncHandler, csv, logger, notify
│       ├── controllers/          # 11 REST controllers
│       ├── routes/               # 11 Express routers
│       └── seed/seed.js          # Idempotent CLI seeder for admin & sample data
└── client/
    ├── package.json
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx               # All 24 routes wired with ProtectedRoute / AdminRoute
        ├── index.css             # Deep navy theme, glassmorphism, 3D hover utilities
        ├── context/              # AuthContext, ToastContext
        ├── hooks/                # useDebounce
        ├── services/             # api.js (Axios + JWT), endpoints.js
        ├── utils/                # constants.js, format.js
        ├── routes/               # ProtectedRoute, AdminRoute
        ├── layouts/              # PublicLayout, UserLayout, AdminLayout
        ├── components/           # 18 reusable components
        └── pages/
            ├── public/           # 8 public pages
            ├── user/             # 6 user portal pages
            └── admin/            # 10 admin console pages
```

---

## Local Setup & Installation

### 1. Prerequisites
- **Node.js** `>= 18.0.0`
- **npm** `>= 9.0.0`
- **MongoDB** (either [MongoDB Atlas](https://www.mongodb.com/atlas) free M0 cluster **or** local MongoDB Community Server)

### 2. Install Dependencies
```bash
npm run install:all
```
Or separately:
```bash
cd server && npm install
cd ../client && npm install
```

### 3. Configure Environment Variables
Copy the example env files (a dev `server/.env` is already created locally, update `MONGODB_URI` and `JWT_SECRET` before running):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env`:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/eventora?retryWrites=true&w=majority
JWT_SECRET=generate_a_long_random_secret_string_at_least_32_characters
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

> **Note:** For local MongoDB Community Server, use `MONGODB_URI=mongodb://127.0.0.1:27017/eventora`.

### 4. Seed the Database & Create the First Admin Account
Run the idempotent CLI seed script:
```bash
npm run seed
```
This creates:
- **8 Event Categories**
- **First Admin Account** (credentials read from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in `server/.env`):
  - Default Email: `admin@eventora.org`
  - Default Password: `Admin@Eventora2026!`
- **3 Demo User Accounts** (e.g. `alex.morgan@eventora.org` / `User@Eventora2026!`)
- **8 Sample Events**, plus sample registrations, volunteer applications, attendance, and notifications.

> **Security Tip:** Always override `SEED_ADMIN_PASSWORD` before seeding a production database and rotate the password after first login.

### 5. Run Backend & Frontend
Open two terminals from the project root:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
npm run dev:server
```

**Terminal 2 — React Frontend (`http://localhost:5173`):**
```bash
npm run dev:client
```

### 6. Run Tests & Production Build
```bash
npm run test:server
npm run build:client
```

---

## Testing APIs with Postman

1. Open Postman and import `postman_collection.json` from the repository root.
2. Confirm collection variable `baseUrl` is set to `http://localhost:5000/api`.
3. Run **Auth → Login (Admin)** or **Auth → Login (User)** — the test script automatically captures the JWT into `{{token}}`.
4. Execute any protected endpoint (Events, Registrations, Volunteers, Documents, Dashboard, Reports).

Full request/response reference is available in [`API_DOCS.md`](./API_DOCS.md).

---

## Deployment Guide

### Option A: Render (Backend) + Vercel (Frontend) + MongoDB Atlas (Database)
1. **MongoDB Atlas**:
   - Create an M0 cluster, add a database user, allow network access (`0.0.0.0/0` or your host IPs), and copy the connection string.
2. **Backend (Render Web Service)**:
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Set environment variables: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL=https://your-frontend.vercel.app`, `UPLOAD_MAX_SIZE_MB=5`.
   - Run `npm run seed` once via Render Shell to provision the initial admin account and categories.
   - *Production storage note:* For ephemeral filesystems on PaaS hosts, mount a persistent disk at `server/uploads` or swap Multer disk storage for S3/Cloudinary.
3. **Frontend (Vercel)**:
   - Root Directory: `client`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Set environment variable: `VITE_API_URL=https://your-backend.onrender.com/api`.
   - Add a `vercel.json` rewrite rule so SPA routes resolve to `index.html`.
