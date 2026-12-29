# FootballHub — Project Requirements Specification

## 1. Project Objectives
FootballHub digitizes football tournament administration by replacing manual spreadsheets with a centralized, role-protected MERN web application. It provides:
- Seamless tournament, team, player, and fixture administration for organizers.
- Automatic, tamper-proof league standings calculated strictly from completed match records.
- Structured knockout bracket views for elimination tournaments.
- Public read-only access for spectators to browse fixtures, results, tables, clubs, players, and analytics.

## 2. User Roles

| Capability | Visitor | Admin |
| --- | :---: | :---: |
| Browse tournaments, teams, players | Yes | Yes |
| View fixtures, results, points tables, brackets | Yes | Yes |
| View statistics & Recharts analytics | Yes | Yes |
| Search, filter, sort, paginate | Yes | Yes |
| Register / Login / Logout | Yes | Yes |
| Create / Edit / Delete tournaments | No (403) | Yes |
| Add / Edit / Delete teams & logos | No (403) | Yes |
| Add / Edit / Delete players & stats | No (403) | Yes |
| Schedule matches & update final scores | No (403) | Yes |
| Manage user accounts & roles | No (403) | Yes |

All write permissions are strictly enforced on the Express backend via JWT authentication and `requireAdmin` middleware.

## 3. Functional Requirements
1. **Authentication & Authorization**: Register (always assigns `VISITOR`), login, logout, session check (`/api/auth/me`), profile update, bcrypt password hashing, HTTP-only JWT cookie.
2. **Tournament Management**: Supports `League` and `Knockout` formats; `Upcoming`, `Ongoing`, `Completed` statuses; date range validation; duplicate team registration prevention; safe deletion warning when matches exist.
3. **Team Management**: Team profile, coach, location, stadium, founding year, primary color crest fallback, logo upload, automatic squad & W-D-L record aggregation.
4. **Player Management**: Full profile, position (`Goalkeeper`, `Defender`, `Midfielder`, `Forward`), unique jersey number per team, statistics (`appearances`, `goals`, `assists`, `yellowCards`, `redCards`), photo upload.
5. **Match & Fixture Management**: Schedule matches inside tournaments, enforce team membership, block self-matches and duplicate round/day fixtures, record final scores, update status (`Scheduled`, `Completed`, `Postponed`, `Cancelled`).
6. **Automatic Points Table & Knockout Bracket**: Computes `P`, `W`, `D`, `L`, `GF`, `GA`, `GD`, `Pts`, and last-5 `Form` directly from completed matches using `Pts = 3W + D` and ranking `Pts → GD → GF → Name`. Separate bracket view for Knockout format.
7. **Analytics & Charts**: Database-backed totals, Goals For vs Against bar chart, Goals per Match trend area chart, Top Scorers & Assists horizontal bar chart, Golden Boot & Assist leaderboards, Tournament Performance Summary.
8. **Search, Filters & Pagination**: Backend-powered search and filtering across tournaments, teams, players, matches, and users.

## 4. Non-Functional Requirements
- **Security**: Helmet headers, CORS allowlist with credentials, rate limiting on auth & API routes, Zod validation, Multer file type/size restrictions (JPG/PNG/WebP/GIF, default max 2 MB), zero hardcoded secrets.
- **Usability & Accessibility**: Dark navy (`#101820`) + football green (`#16A34A`) design system, Inter typography, loading/error/empty states on every page, toast feedback, confirmation dialogs before destructive actions.
- **Responsiveness**: Full layout support across desktop, laptop, tablet, and mobile viewports with a collapsible navigation drawer and admin sidebar.
- **Maintainability**: Clean MVC + Services backend structure, reusable React UI components, automated integration tests using `node --test` and `mongodb-memory-server`.
