# raziya-sultana ACADEMY — Tuition Management

A production-oriented MERN starter for managing tuition batches, students, monthly fees, receipts, notices and notifications.

## Requirements
- Node.js 20+
- MongoDB 7+ (local or Atlas)
- npm

## 1. Configure the backend
```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```
Set `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env`.
The seed command creates the first admin and sample batches/students. Change the seeded password immediately.

## 2. Configure the frontend
In another terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open http://localhost:5173 and sign in using the admin credentials from `.env`.

## Production
```bash
# backend
cd backend && npm install && npm start

# frontend
cd frontend && npm install && npm run build
```
Serve `frontend/dist` through a static host or reverse proxy and point `VITE_API_URL` at the deployed API. Set `NODE_ENV=production`, a strong unique JWT secret, HTTPS, restrictive `CLIENT_ORIGIN`, and managed MongoDB backups.

## Included modules
- Admin login, JWT authentication, protected API and frontend routes
- Batch management and student CRUD/search/filter/export
- Monthly fee records, manual payment marking and downloadable receipts
- Notices, targeted notification composition and provider adapter placeholder
- Dashboard analytics and recent activity
- Batch-wise attendance with monthly student percentages, daily calendar view, low-attendance flags, and CSV/PDF exports
- Responsive mobile-first admin shell with dark/light theme toggle

## API overview
All protected endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Admin login |
| GET | `/api/auth/me` | Current admin |
| GET/POST | `/api/sections` | List/create batches |
| PATCH/DELETE | `/api/sections/:id` | Update/delete batch |
| GET/POST | `/api/students` | List/create students |
| GET/PATCH/DELETE | `/api/students/:id` | Read/update/delete student |
| GET/POST | `/api/fees` | List/create fee records |
| PATCH | `/api/fees/:id/pay` | Mark fee paid |
| GET | `/api/fees/:id/receipt` | Receipt data |
| GET/POST | `/api/notices` | List/create notices |
| POST | `/api/notifications/send` | Send notification via adapter |
| GET | `/api/dashboard/stats` | Dashboard summary |

## Important production notes
- SMS/WhatsApp delivery is intentionally adapter-based. Add credentials and implement the provider in `backend/src/services/notificationService.js`; do not expose provider secrets in the browser.
- PDF receipt download is generated client-side from verified fee receipt data. A server-side signed PDF can be added if required.
- Attendance is represented as a batch-level placeholder in this first release.
- Add rate limiting, monitoring, automated tests, audit logs, backups and a secrets manager before handling real student data at scale.
- The API validates inputs, scopes all records to the authenticated admin, uses Helmet/CORS and centralized errors. Review retention, consent and applicable Indian data-protection requirements before sending messages.
