# Implementation Plan: EduFlow Full Fix

## Overview

In-place fixes and feature completions across the existing React + Vite frontend and Express + MongoDB backend. No new project scaffolding — all tasks edit existing files or add small new files.

## Tasks

- [x] 1. Fix seed script field names
  - In `backend/src/scripts/seed.ts`, rename `total` → `totalMarks` on Mark documents
  - Change `examType: 'Midterm'` → `examType: 'midterm'` to match Mark model enum
  - _Requirements: 2.1, 2.2, 2.3_

- [x] 2. Fix backend attendance status case and dashboard stats
  - [x] 2.1 Fix `dashboard.controller.ts` attendance query
    - Change `{ status: 'present' }` → `{ status: 'Present' }` in the `countDocuments` call
    - Add `const totalTeachers = await User.countDocuments({ role: 'Teacher' })` and include it in the stats response
    - _Requirements: 3.3, 3.4, 8.1_
  - [x] 2.2 Add at-risk students endpoint to `dashboard.controller.ts`
    - Add `getAtRiskStudents` handler: aggregate students with attendance rate < 75%
    - Register route `GET /api/dashboard/at-risk` in the dashboard router
    - _Requirements: 6.3_
  - [x] 2.3 Normalise status comparison in `backend/src/jobs/cron.ts`
    - Replace `r.status.toLowerCase() === 'present'` with `r.status === 'Present'`
    - _Requirements: 3.1_

- [x] 3. Add pagination to backend list endpoints
  - [x] 3.1 Paginate `student.controller.ts`
    - Read `page` and `limit` from query params (defaults: 1, 50)
    - Use `.skip().limit()` and `countDocuments` in parallel; return `{ data, total, page, limit }`
    - _Requirements: 11.1, 11.4, 11.6_
  - [x] 3.2 Paginate `mark.controller.ts`
    - Same pattern as 3.1
    - _Requirements: 11.2, 11.4, 11.6_
  - [x] 3.3 Paginate `attendance.controller.ts`
    - Same pattern as 3.1
    - _Requirements: 11.3, 11.4, 11.6_

- [x] 4. Fix API client and environment configuration
  - [x] 4.1 Update `frontend/src/lib/api.ts` base URL
    - Set `baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'`
    - _Requirements: 9.1, 9.2_
  - [x] 4.2 Add token expiry interceptors to `frontend/src/lib/api.ts`
    - Add response interceptor: on 401, clear `localStorage` keys `'token'` and `'user'`, redirect to `/login`
    - Add request interceptor: use `jwtDecode` to check `exp`; if expired, clear storage and redirect; if expiring within 300 s, dispatch `new CustomEvent('token-expiring-soon')`; attach `Authorization: Bearer <token>` header
    - _Requirements: 10.1, 10.2, 10.3_
  - [x] 4.3 Create `frontend/.env.example`
    - Add single line: `VITE_API_URL=http://localhost:5000/api`
    - _Requirements: 9.3_

- [x] 5. Fix Login page response handling
  - In `frontend/src/pages/Login.tsx`, destructure flat response: `const { token, ...user } = response.data`
  - Store `token` under `'token'` and `user` object under `'user'` in `localStorage`
  - On non-2xx, display `error.response.data.message`
  - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [x] 6. Fix layout components to read user from localStorage
  - [x] 6.1 Fix `frontend/src/components/layout/DashboardHeader.tsx`
    - Parse `JSON.parse(localStorage.getItem('user'))` to get `name` and `role`
    - Add theme toggle button using `useTheme` hook (Sun/Moon icon, `onClick={toggle}`)
    - Show unread count as a number badge on the bell icon
    - Add per-notification `onClick` handler that calls `PUT /api/notifications/:id/read` and updates local read state
    - _Requirements: 1.3, 14.1, 14.2, 14.3, 15.1, 15.2_
  - [x] 6.2 Fix `frontend/src/components/layout/DashboardSidebar.tsx`
    - Replace hardcoded name/role strings with values read from `localStorage.getItem('user')`
    - _Requirements: 1.3_

- [x] 7. Fix Dashboard page
  - In `frontend/src/pages/Dashboard.tsx`, use `stats.totalTeachers` from API response instead of hardcoded `12`
  - Add `token-expiring-soon` event listener that fires a sonner toast ("Session expiring soon")
  - Also add the same listener in `frontend/src/App.tsx` so it works on all pages
  - Replace `<div>Loading dashboard...</div>` with `StatCardSkeleton` × 4 and `ChartSkeleton` × 2 from `Skeletons.tsx`
  - _Requirements: 8.2, 8.3, 10.2, 16.5_

- [x] 8. Fix Attendance page
  - In `frontend/src/pages/Attendance.tsx`, add `parseClass` helper: `cls.slice(0, -1)` → `studentClass`, `cls.slice(-1)` → `section`
  - Filter students using both `studentClass` and `section` fields
  - Pass split params to `GET /api/attendance` and batch update calls
  - Fix class filter comparison to use split fields
  - Replace `<div>Loading students...</div>` with `TableSkeleton rows={8}`
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 16.3_

- [x] 9. Fix Grades page
  - In `frontend/src/pages/Grades.tsx`, change `selectedSubject` state to store subject name (e.g. `'Mathematics'`) not id
  - Use `value={s.name}` on `<SelectItem>` elements
  - Pass `selectedSubject` (name) directly as `subject` query param and in POST body
  - Fix class filter split using same `parseClass` pattern
  - Fix mark matching: compare `m.studentId._id || m.studentId` to `student._id`
  - Replace `<div>Loading grades data...</div>` with `TableSkeleton rows={6}`
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 16.2_

- [x] 10. Fix Reports page
  - In `frontend/src/pages/Reports.tsx`, replace all `m.subjectId === sub.id` with `m.subject === sub.name`
  - Fix class filter: compare `s.studentClass + s.section === selectedClass`
  - Fix attendance matching: `a.studentId === studentId || a.studentId?._id === studentId`
  - Fix PDF generation: use `m.subject === sub.name` for midterm/final lookups; use `s.studentClass + s.section` in PDF header
  - Replace `<div>Compiling reports metrics...</div>` with `StatCardSkeleton` × 6
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 16.4, 17.1, 17.2, 17.3, 17.4, 17.5_

- [x] 11. Fix Analytics page with real API data
  - In `frontend/src/pages/Analytics.tsx`, remove all hardcoded mock data
  - Add `useEffect` that calls `Promise.all([api.get('/dashboard/stats'), api.get('/dashboard/charts'), api.get('/dashboard/at-risk')])`
  - Populate metrics cards from `stats.totalStudents`, `stats.averageAttendance`, etc.
  - Populate Subject Performance chart from charts response
  - Populate Mentoring Alerts panel from at-risk response
  - Add `loading` state: render `StatCardSkeleton` × 4 and `ChartSkeleton` × 2 while loading
  - Add `error` state: render error message on failure, no mock fallback
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 16.5_

- [x] 12. Add Edit Student UI to Students page
  - In `frontend/src/pages/Students.tsx`, add `editStudent` and `isEditOpen` state
  - Add "Edit" `DropdownMenuItem` in the existing student card dropdown alongside "Remove Student"
  - Add edit dialog reusing the same form fields as Add, pre-populated with `editStudent` values
  - On submit, call `api.put('/students/' + editStudent._id, formData)`; on success, call `fetchStudents()` and show toast
  - On 409 response, display conflict error inline on the roll number field
  - Update student list fetch to handle paginated response `{ data, total, page, limit }` (use `response.data.data` for the array)
  - Add prev/next pagination controls at the bottom of the student grid
  - Replace `<div>Loading students...</div>` with `StatCardSkeleton` × 8
  - _Requirements: 11.5, 12.1, 12.2, 12.3, 12.4, 12.5, 16.1_

- [x] 13. Final checkpoint
  - Ensure all modified files compile without TypeScript errors
  - Verify seed script runs cleanly against a local MongoDB instance
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Tasks build incrementally: backend fixes first, then API client, then page-by-page frontend fixes
- `parseClass` helper (split combined class string) is used in tasks 8, 9, and 10 — extract to a shared util if preferred
- Pagination UI (task 12) only required on Students page; Grades/Attendance/Reports pass `limit=200` to fetch all records needed for computation
