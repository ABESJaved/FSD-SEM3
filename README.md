# FootballHub — Full-Stack Football Tournament Management System

FootballHub is a modern, full-stack **MERN** web application for organizing football leagues and knockout tournaments digitally. Administrators can create tournaments, register teams, manage squads and player statistics, schedule fixtures, and record verified match scores — while league standings and analytics update **automatically** from completed match records. Visitors can explore everything without needing an admin account.

**GitHub Repository:** https://github.com/ABESJaved/FSD-SEM3

---

## Features

### Public Experience
- **Landing Page**: Stadium hero banner, featured tournaments, upcoming matches, recent results, top performing teams, top goal scorers, and platform KPIs.
- **Tournaments & Details**: Search and filter by status/format; switch between automatic league tables / knockout brackets, fixtures, results, and registered teams.
- **Teams & Squads**: Club profiles, coaching staff, home stadiums, performance summaries, full player squads, and match histories.
- **Players & Profiles**: Search, filter by position/team, sort by goals/assists/appearances, view full stat profiles (G, A, Apps, G+A, Yellow/Red cards).
- **Fixtures & Match Results**: Filter by tournament, team, date, and status with pagination.
- **Automatic Points Table**: Real-time calculation from completed matches (`Win = 3`, `Draw = 1`, `Loss = 0`; ranked by Points → GD → GF → Name) with column sorting and last-5 form badges. Separate **Knockout Bracket** view for single-elimination cups.
- **Statistics & Analytics**: Interactive **Recharts** visualizations (Goals For vs Against per Team, Goals per Match trend, Top Scorers & Assists comparison) backed by live MongoDB aggregations.

### Admin Dashboard (Protected RBAC)
- **Dashboard Overview**: Platform KPIs, quick actions, team scoring chart, and next scheduled fixtures.
- **Tournament Management**: Create, edit, and safely delete tournaments (prevents duplicate team registrations, invalid dates, removing teams with matches, and accidental deletion without confirmation).
- **Team Management**: Full CRUD with image uploads, color-coded club monogram crests, coach, stadium, and location fields.
- **Player Management**: Full CRUD with photo uploads, jersey-number uniqueness per team, positions, and stat tracking.
- **Match Management**: Schedule fixtures, prevent teams from playing themselves, block duplicate fixtures in the same round/date, and enter/edit final scores with automatic standings recalculation.
- **User Management**: View registered accounts, toggle `ADMIN`/`VISITOR` roles, activate/deactivate, and remove accounts.
- **Admin Settings**: Update display name and password securely.

### Security
- `bcryptjs` password hashing (never stores plaintext passwords)
- JWT authentication via **HTTP-only cookies** (with `Authorization: Bearer` support for API clients)
- Backend role-based access control (`ADMIN` vs `VISITOR`)
- `helmet` security headers, strict CORS with credentials, rate limiting on auth/API routes
- `zod` request validation, safe error handling, Multer image MIME/extension/size validation

> **Note on Live Matches:** FootballHub intentionally avoids displaying fake "Live" match indicators. Matches use verified statuses (`Scheduled`, `Completed`, `Postponed`, `Cancelled`).

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, Tailwind CSS v4, React Router DOM 7, Axios, Lucide React, Recharts, Context API |
| **Backend** | Node.js, Express.js, Mongoose, JWT, bcryptjs, Multer, Zod, Helmet, CORS, Express Rate Limit |
| **Database** | MongoDB Atlas (or local MongoDB) |
| **Testing** | Node.js built-in test runner (`node --test`) + `mongodb-memory-server` |
| **Deployment** | Vercel (Frontend), Render (Backend), MongoDB Atlas (Database) |

---

## Screenshots

> Add screenshots of your live/local deployment here:
- `Home Page` — Stadium hero & live overview
- `Tournament Points Table & Knockout Bracket`
- `Statistics Dashboard (Recharts)`
- `Admin Control Center`

---

## Project Structure

```text
Football Hub Project Sem-3/
├── backend/
│   ├── src/
│   │   ├── config/          # Env validation & MongoDB connection
│   │   ├── controllers/     # REST API request handlers
│   │   ├── middleware/      # Auth, RBAC, validation, rate limits, uploads, errors
│   │   ├── models/          # Mongoose schemas (User, Tournament, Team, Player, Match)
│   │   ├── routes/          # Express route definitions + Zod schemas
│   │   ├── seeds/           # Environment-based idempotent seed script & sample data
│   │   ├── services/        # Automatic standings/bracket & statistics services
│   │   ├── utils/           # ApiError, asyncHandler, pagination, JWT cookies
│   │   ├── app.js           # Express app factory
│   │   └── server.js        # Server entrypoint
│   ├── tests/api.test.js    # Integration test suite
│   ├── uploads/             # Uploaded logos/photos (gitignored)
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/images/       # Stadium hero artwork
│   ├── src/
│   │   ├── api/             # Axios client & URL helpers
│   │   ├── components/      # Layouts, UI kit, charts, StandingsTable, KnockoutBracket
│   │   ├── context/         # AuthContext & ToastContext
│   │   ├── pages/
│   │   │   ├── public/      # 14 public pages
│   │   │   └── admin/       # 11 admin views (covering all 13 admin workflows)
│   │   └── utils/           # Formatters & constants
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── render.yaml              # Render deployment blueprint
├── API_DOCUMENTATION.md
├── PROJECT_REQUIREMENTS.md
└── DEVELOPMENT_PROGRESS.md
```

---

## Getting Started (Local Development)

### Prerequisites
- Node.js **v18+** (tested on v24)
- npm **v9+**
- A MongoDB Atlas cluster URI (or local MongoDB running on port `27017`)

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy the example env files:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
(On Windows PowerShell: `Copy-Item backend/.env.example backend/.env`)

Update `backend/.env` with:
- `MONGODB_URI`: your MongoDB Atlas connection string
- `JWT_SECRET`: generate one using `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`: credentials for initial admin seeding (never commit `.env`!)

### 3. Seed Sample Data & Admin Account
```bash
npm run seed
```
This idempotently creates:
- 1 Admin account (using `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `backend/.env`)
- 8 fictional clubs with generated monogram crests
- 48 players (6 per team) with realistic sample statistics
- 2 tournaments (`FootballHub Premier League` — League, `Champions Challenge Cup` — Knockout)
- Completed matches & upcoming fixtures

To reset sample domain data before re-seeding:
```bash
npm run seed:reset
```

### 4. Run Backend & Frontend Together (Recommended on Windows PowerShell)
From the project root, start both servers with a single command:
```powershell
npm run dev
```
This launches:
- **Backend API:** `http://localhost:5000`
- **Health Check:** `http://localhost:5000/api/health` (verifies Express + live MongoDB state)
- **Frontend Web:** `http://localhost:5173` (proxies `/api` and `/uploads` to `http://127.0.0.1:5000`)

Or run them separately in two terminals:
```powershell
npm run dev:backend
npm run dev:frontend
```

> **Troubleshooting "Cannot connect to the FootballHub server":**
> 1. Confirm `backend/.env` exists (copy from `backend/.env.example`) and contains a valid `MONGODB_URI` and `JWT_SECRET`.
> 2. Open `http://localhost:5000/api/health` — it must return `"status": "ok"` and `"database": "connected"`.
> 3. If using MongoDB Atlas, verify your IP address is allowed in **Network Access**.
> 4. If running the Vite frontend alone (`npm run dev:frontend`), the backend API must also be running on port `5000`. Use `npm run dev` from the project root to start both together.

### 5. Run Automated Backend Tests
The backend integration suite spins up an isolated in-memory MongoDB instance via `mongodb-memory-server` and verifies auth, RBAC, CRUD, validation, automatic standings math, tie-breakers, knockout brackets, and statistics:
```bash
npm run test:backend
```

### 6. Build Frontend for Production
```bash
npm run build
```

---

## Deployment Guide

### Database (MongoDB Atlas)
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow network access (`0.0.0.0/0` for Render free tier).
3. Copy the `mongodb+srv://...` connection string into your backend `MONGODB_URI` variable.

### Backend (Render)
1. Connect your GitHub repository (`ABESJaved/FSD-SEM3`) on [Render](https://render.com).
2. Use the included `render.yaml` blueprint (or create a Web Service with Root Directory `backend`, Build `npm install`, Start `npm start`, Health Check `/api/health`).
3. Set environment variables: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL), `COOKIE_SAME_SITE=none`, `COOKIE_SECURE=true`, `NODE_ENV=production`.

### Frontend (Vercel)
1. Import the repository on [Vercel](https://vercel.com) with Root Directory `frontend`.
2. Framework preset: **Vite** (`npm run build`, output `dist`).
3. Add environment variable: `VITE_API_URL=https://footballhub-api-a3lq.onrender.com/api`.
4. `frontend/vercel.json` is already configured for SPA route rewrites (including `/dashboard`, `/tournaments/:id`, `/teams/:id`, `/players/:id`, and `/admin/*`).

### Live Links
- **Frontend (Vercel):** _Pending Vercel import (`ABESJaved/FSD-SEM3`, Root Directory: `frontend`)_
- **Backend (Render):** https://footballhub-api-a3lq.onrender.com
- **API Health Check:** https://footballhub-api-a3lq.onrender.com/api/health
- **Database:** MongoDB Atlas (`Cluster0`, AWS Mumbai `ap-south-1`, seeded with 2 tournaments, 8 teams, 48 players, 24 matches)
- **Repository:** https://github.com/ABESJaved/FSD-SEM3

---

## External Credentials Required
No secrets or admin passwords are committed to this repository. Before running against a persistent database or deploying live, you must provide:
1. `MONGODB_URI` (MongoDB Atlas connection string)
2. `JWT_SECRET` (random 32+ character string)
3. `ADMIN_EMAIL` and `ADMIN_PASSWORD` (for the one-time `npm run seed` command)
4. GitHub, Vercel, and Render account authorization for cloud deployment
