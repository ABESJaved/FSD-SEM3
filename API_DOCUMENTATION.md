# FootballHub — REST API Documentation

**Base URL (Local):** `http://localhost:5000/api`  
**Base URL (Prod):** `https://<your-render-service>.onrender.com/api`

Authentication uses an HTTP-only cookie (`fh_token`) set on login/register. For API tools like Postman or `curl`, `Authorization: Bearer <token>` is also accepted.

---

## Health Check

### `GET /api/health`
Public. Verifies API availability and live MongoDB connection state. Returns HTTP `200` when connected or `503` when degraded/disconnected.
```json
{
  "success": true,
  "service": "FootballHub API",
  "status": "ok",
  "database": "connected",
  "uptimeSeconds": 42,
  "environment": "development",
  "timestamp": "2026-12-29T06:12:00.000Z"
}
```

---

## Authentication

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register a new `VISITOR` account (ignores forged `role`) |
| POST | `/api/auth/login` | Public | Authenticate user and set HTTP-only JWT cookie |
| POST | `/api/auth/logout` | Public | Clear authentication cookie |
| GET | `/api/auth/me` | Auth | Get currently logged-in user profile |
| PUT | `/api/auth/profile` | Auth | Update display name and/or password |

**Example `POST /api/auth/register` body:**
```json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "password": "StrongPassword123"
}
```

---

## Tournaments

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/tournaments` | Public | List tournaments (`search`, `status`, `format`, `page`, `limit`) |
| GET | `/api/tournaments/:id` | Public | Get tournament details, matches, and standings/bracket |
| GET | `/api/tournaments/:id/standings` | Public | Get automatically calculated standings or knockout bracket |
| POST | `/api/tournaments` | Admin | Create a tournament |
| PUT | `/api/tournaments/:id` | Admin | Update tournament details or participating teams |
| DELETE | `/api/tournaments/:id` | Admin | Delete tournament (`?force=true` removes associated matches) |

**Example `GET /api/tournaments/:id/standings` response (League):**
```json
{
  "success": true,
  "data": {
    "type": "league",
    "tournament": { "_id": "...", "name": "FootballHub Premier League", "format": "League" },
    "totalMatches": 18,
    "completedMatches": 12,
    "standings": [
      {
        "position": 1,
        "team": { "_id": "...", "name": "Northbridge Athletic", "shortName": "NBA" },
        "played": 3,
        "won": 3,
        "drawn": 0,
        "lost": 0,
        "goalsFor": 7,
        "goalsAgainst": 3,
        "goalDifference": 4,
        "points": 9,
        "form": ["W", "W", "W"]
      }
    ]
  }
}
```

---

## Teams

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/teams` | Public | List teams with squad count & W-D-L record (`search`, `page`, `limit`) |
| GET | `/api/teams/:id` | Public | Team details, squad players, matches, tournaments & performance |
| POST | `/api/teams` | Admin | Create a team |
| PUT | `/api/teams/:id` | Admin | Update team details |
| DELETE | `/api/teams/:id` | Admin | Delete team (blocked if referenced in matches; `?force=true` deletes squad) |

---

## Players

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/players` | Public | List players (`search`, `position`, `team`, `sort`, `page`, `limit`) |
| GET | `/api/players/:id` | Public | Get player profile & statistics |
| POST | `/api/players` | Admin | Add player (unique jersey number per team enforced) |
| PUT | `/api/players/:id` | Admin | Update player profile, team assignment, or stats |
| DELETE | `/api/players/:id` | Admin | Remove player |

---

## Matches

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/matches` | Public | List matches (`tournament`, `team`, `status`, `date`, `sort`, `page`, `limit`) |
| GET | `/api/matches/:id` | Public | Get single match details |
| POST | `/api/matches` | Admin | Schedule match (prevents self-match & duplicate fixtures) |
| PUT | `/api/matches/:id` | Admin | Update match or record/correct final score |
| DELETE | `/api/matches/:id` | Admin | Delete match (standings update automatically) |

---

## Statistics

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/statistics/overview` | Public | KPI totals, top scorers, top assists, team/match/tournament chart data |
| GET | `/api/statistics/top-scorers` | Public | Top goal scorers (`limit`, `team`) |

---

## Users (Admin Only)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/users` | Admin | List user accounts (`search`, `role`, `page`, `limit`) |
| PUT | `/api/users/:id` | Admin | Update user role (`ADMIN`/`VISITOR`), `isActive`, or `name` |
| DELETE | `/api/users/:id` | Admin | Delete user account (cannot delete self) |

---

## File Uploads (Admin Only)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/uploads` | Admin | Upload JPG/PNG/WebP/GIF image via `multipart/form-data` field `image` |

Returns `{ "success": true, "data": { "url": "/uploads/<filename>" } }`.

---

## Error Response Format
```json
{
  "success": false,
  "message": "Human-readable error explanation",
  "details": [{ "field": "endDate", "message": "End date must be on or after the start date" }]
}
```
Common status codes: `200`, `201`, `400` (validation), `401` (unauthenticated), `403` (forbidden), `404` (not found), `409` (conflict/duplicate), `429` (rate limit exceeded), `500` (server error).
