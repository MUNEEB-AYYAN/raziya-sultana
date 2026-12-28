# raziya-sultana ACADEMY – Attendance module

The batch-wise attendance module is integrated into the existing MERN project.

## Included functionality

- Select a tuition batch and attendance date.
- Load active students currently assigned to that batch.
- Mark each student as Present, Absent, or Leave.
- Mark all students Present as a starting point.
- Add optional remarks.
- Save or edit attendance for a date (saving again updates the same student/batch/date record).
- View monthly batch totals and student-wise attendance percentages.
- Expand each student to view a day-by-day monthly calendar (Present, Absent, Leave, or not marked).
- Highlight students below 75% attendance.
- Export the monthly report to CSV or PDF.
- All attendance API routes use the existing JWT `protect` middleware and are scoped to the signed-in admin.

## Backend additions

- `backend/src/models/Attendance.js`
- `backend/src/controllers/attendanceController.js`
- `backend/src/routes/attendanceRoutes.js`
- `backend/src/app.js` mounts `/api/attendance`.

## Frontend additions/changes

- `frontend/src/pages/Attendance.jsx`
- `frontend/src/App.jsx` adds `/attendance`.
- `frontend/src/components/Sidebar.jsx` adds Attendance navigation.
- `frontend/src/components/Layout.jsx` adds the page title.
- `frontend/src/pages/Batches.jsx` links to Attendance.

## Run locally

1. In `backend`, create `.env` using `.env.example` as a template and enter your own MongoDB URI and a newly generated JWT secret.
2. In the backend terminal run `npm install` (if dependencies are not installed), then `npm run dev`.
3. In the frontend terminal run `npm install` (if dependencies are not installed), then `npm run dev`.
4. Sign in as the admin, open **Attendance**, select a batch and date, mark statuses, and save.

No new npm packages are required.

## Attendance API

All routes require the existing admin Bearer token.

- `GET /api/attendance/batch?sectionId=<batchId>&date=YYYY-MM-DD`
- `PUT /api/attendance/batch` with `{ sectionId, date, records: [{ studentId, status, remarks }] }`
- `GET /api/attendance/report?sectionId=<batchId>&month=YYYY-MM`

A unique MongoDB index prevents duplicate records for the same admin, batch, student, and date. Re-saving the same date updates the existing attendance record.

## Notes

- The monthly report counts recorded attendance entries. It does not assume that an unrecorded date was a class day.
- Student and batch attendance percentages are calculated as Present ÷ (Present + Absent) × 100. Approved Leave is excluded from the denominator so it does not reduce the percentage.
- Students with at least one eligible day and a percentage below 75% are flagged for review. Students with no Present/Absent entries show no percentage and are not flagged.
- The student summary includes active students currently assigned to the selected batch; the detailed entry list retains all attendance records returned for that month.
- The supplied archive intentionally excludes `.env`, `node_modules`, and `.git` content. Do not share secrets in project archives.
