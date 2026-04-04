# Design Document — EduFlow Full Fix

## Overview

This document describes the technical design for fixing all known bugs and completing all partially-implemented features in the EduFlow school management system. The existing stack (React + Vite frontend, Express + MongoDB backend) is kept as-is. No framework migration is required.

---

## Architecture

No structural changes to the project layout. All fixes are in-place edits to existing files, with two new files added:
- `frontend/.env.example` — documents `VITE_API_URL`
- `backend/src/routes/analytics.routes.ts` — new endpoint for at-risk students (optional, can extend dashboard controller)

---

## Fix Designs

### 1. Authentication — Login Response Handling (Req 1)

**File:** `frontend/src/pages/Login.tsx`

The auth controller already returns a flat object `{ _id, name, email, role, token }`. The bug is in Login.tsx which stores `response.data.user` (undefined) instead of the flat response.

```
// BEFORE (broken)
localStorage.setItem('user', JSON.stringify(response.data.user || {}));

// AFTER (fixed)
const { token, ...user } = response.data;
localStorage.setItem('token', token);
localStorage.setItem('user', JSON.stringify(user));
```

Also fix `DashboardHeader.tsx` and `DashboardSidebar.tsx` to read user name/role from `localStorage.getItem('user')` instead of hardcoded strings.

---

### 2. Seed Script — Field Name Fix (Req 2)

**File:** `backend/src/scripts/seed.ts`

Two field name mismatches:
- `total: 100` → `totalMarks: 100`
- `examType: 'Midterm'` → `examType: 'midterm'` (Mark schema uses lowercase)

---

### 3. Attendance Status Case (Req 3)

**Files:** `frontend/src/pages/Attendance.tsx`, `backend/src/controllers/dashboard.controller.ts`

The Attendance model enum is already correct (`'Present'`, `'Absent'`, `'Late'`). The Attendance page already capitalises correctly. The only real bug is in the dashboard controller which queries `{ status: 'present' }` (lowercase).

```
// BEFORE (broken)
const presentRecords = await Attendance.countDocuments({ status: 'present' });

// AFTER (fixed)
const presentRecords = await Attendance.countDocuments({ status: 'Present' });
```

Also fix the cron job in `backend/src/jobs/cron.ts` which uses `r.status.toLowerCase() === 'present'` — this works but is inconsistent; normalise to direct comparison `r.status === 'Present'`.

---

### 4. Grades — Subject Name vs ID (Req 4)

**File:** `frontend/src/pages/Grades.tsx`

The `subjects` array in `mockData.ts` has `{ id: 's1', name: 'Mathematics' }`. The page currently uses `selectedSubject` (the id `'s1'`) as both the dropdown value and the API parameter.

Fix: use subject name as the dropdown value, not the id.

```
// State: store subject name directly
const [selectedSubject, setSelectedSubject] = useState("Mathematics");

// Dropdown items use name as value
<SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>

// API calls use name directly — no mapping needed
api.get(`/marks?studentClass=${cls}&section=${sec}&subject=${selectedSubject}&examType=${examType}`)
api.post('/marks', { studentId, subject: selectedSubject, marks, totalMarks: 100, examType })
```

Also fix the class filter: split `'10A'` → `studentClass='10'`, `section='A'` (same pattern as Attendance fix below).

Mark matching in the table: compare `m.studentId._id || m.studentId` to `student._id`.

---

### 5. Reports — Marks Matching by Subject Name (Req 5)

**File:** `frontend/src/pages/Reports.tsx`

Replace all `m.subjectId === sub.id` comparisons with `m.subject === sub.name`.

Fix class filter: `(s.studentClass + s.section) === selectedClass` (e.g. `'10' + 'A' === '10A'`).

Fix attendance matching: `a.studentId === studentId || a.studentId?._id === studentId`.

---

### 6. Analytics — Real Backend Data (Req 6)

**File:** `frontend/src/pages/Analytics.tsx`

Replace all hardcoded mock data with API calls:

```
useEffect(() => {
  Promise.all([
    api.get('/dashboard/stats'),
    api.get('/dashboard/charts'),
    api.get('/dashboard/at-risk')   // new endpoint
  ]).then(([statsRes, chartsRes, atRiskRes]) => { ... })
    .catch(() => setError(true))
    .finally(() => setLoading(false));
}, []);
```

Add a new backend endpoint `GET /api/dashboard/at-risk` in `dashboard.controller.ts` that returns students with attendance < 75%.

Metrics cards use real `stats.totalStudents`, `stats.averageAttendance`, etc. Show skeletons while loading. Show error state on failure — no fallback to mock values.

---

### 7. Attendance — Class Filter Split (Req 7)

**File:** `frontend/src/pages/Attendance.tsx`

```
// Parse combined class string
const parseClass = (cls: string) => ({
  studentClass: cls.slice(0, -1),  // '10A' → '10'
  section: cls.slice(-1),          // '10A' → 'A'
});

// Filter students
const { studentClass, section } = parseClass(selectedClass);
const classStudents = students.filter(
  s => s.studentClass === studentClass && s.section === section
);

// Fetch attendance with split params
api.get(`/attendance?date=${selectedDate}&studentClass=${studentClass}&section=${section}`)
```

---

### 8. Dashboard — Dynamic Teacher Count (Req 8)

**File:** `backend/src/controllers/dashboard.controller.ts`

```
const totalTeachers = await User.countDocuments({ role: 'Teacher' });
// Add to response: { totalStudents, averageAttendance, pendingGrades, totalTeachers }
```

**File:** `frontend/src/pages/Dashboard.tsx`

Remove hardcoded `value: 12` for Total Teachers. Use `stats.totalTeachers` from API response.

---

### 9. API Client — Environment Variable (Req 9)

**File:** `frontend/src/lib/api.ts`

```
baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
```

**New file:** `frontend/.env.example`
```
VITE_API_URL=http://localhost:5000/api
```

---

### 10. Token Expiry Handling (Req 10)

**File:** `frontend/src/lib/api.ts`

Add a response interceptor for 401 and a request interceptor to check token expiry using `jwt-decode` (already installed).

```
// Response interceptor — handle 401
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Request interceptor — check expiry before sending
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    const { exp } = jwtDecode<{ exp: number }>(token);
    const now = Date.now() / 1000;
    if (exp < now) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      return Promise.reject(new Error('Token expired'));
    }
    // Warn if expiring within 5 minutes
    if (exp - now < 300) {
      // Trigger toast — use a custom event or a shared store
      window.dispatchEvent(new CustomEvent('token-expiring-soon'));
    }
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

Listen for `token-expiring-soon` in `App.tsx` and show a sonner toast.

---

### 11. Pagination (Req 11)

**Backend files:** `student.controller.ts`, `mark.controller.ts`, `attendance.controller.ts`

Standard pagination pattern for all three:
```
const page = parseInt(req.query.page as string) || 1;
const limit = parseInt(req.query.limit as string) || 50;
const skip = (page - 1) * limit;
const [data, total] = await Promise.all([
  Model.find(query).skip(skip).limit(limit),
  Model.countDocuments(query)
]);
res.json({ data, total, page, limit });
```

**Frontend:** Update `Students.tsx` to handle `response.data.data` (array) and `response.data.total`. Add simple prev/next pagination controls at the bottom of the student grid. Other pages (Grades, Attendance, Reports) can pass `limit=200` for now since they need all records for computation — full pagination UI is only required on Students.

---

### 12. Edit Student UI (Req 12)

**File:** `frontend/src/pages/Students.tsx`

Add edit state alongside existing add state:
```
const [editStudent, setEditStudent] = useState<any | null>(null);
const [isEditOpen, setIsEditOpen] = useState(false);
```

Reuse the same form fields as the Add dialog, pre-populated with `editStudent` values. On submit, call `api.put('/students/' + editStudent._id, formData)`. On 409, show inline roll number error. On success, call `fetchStudents()` and show toast.

Add "Edit" `DropdownMenuItem` in the existing dropdown alongside "Remove Student".

---

### 13. Timetable Conflict Detection (Req 13)

**File:** `backend/src/controllers/timetable.controller.ts`

The current generator doesn't assign `teacherId` at all (it's optional). Conflict detection only matters when teachers are assigned. For now, implement a frontend-side conflict check in `Timetable.tsx` that detects duplicate subjects in the same day (since teachers aren't assigned yet), and a backend check that prevents duplicate `studentClass + section + day + timeSlot` entries.

Backend: add a unique compound index on `{ studentClass, section, day, timeSlot }` in `Timetable.ts` model.

Frontend `detectConflicts()`: actually compare slots across days for duplicate subjects within the same day, and report them.

---

### 14. Notifications Frontend (Req 14)

**File:** `frontend/src/components/layout/DashboardHeader.tsx`

The notification bell and dropdown already exist and are wired to the API. The remaining issues:
- The `PUT /notifications/:id/read` route exists but clicking individual notifications doesn't call it — add `onClick` handler per notification item.
- Show unread count badge number (currently shows a dot, not a count).
- Fix the notification route method: backend uses `PUT /:id/read` but Req 14 mentions `PATCH` — keep `PUT` since that's what the backend has.

---

### 15. Theme Toggle (Req 15)

**File:** `frontend/src/components/layout/DashboardHeader.tsx`

`ThemeProvider` and `useTheme` hook already exist and work correctly (persists to `localStorage` under `'eduflow-theme'`). The toggle just needs to be wired up in the header.

```
import { useTheme } from '@/hooks/useTheme';
import { Sun, Moon } from 'lucide-react';

const { theme, toggle } = useTheme();

// In JSX, add before the Bell button:
<Button variant="ghost" size="icon" className="rounded-full" onClick={toggle}>
  {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
</Button>
```

---

### 16. Skeleton Loading States (Req 16)

**Files:** All page components

`Skeletons.tsx` already exports `StatCardSkeleton`, `TableSkeleton`, and `ChartSkeleton`. Replace plain text loading states with these:

| Page | Replace | With |
|---|---|---|
| Dashboard | `<div>Loading dashboard...</div>` | `StatCardSkeleton` × 4 + `ChartSkeleton` × 2 |
| Students | `<div>Loading students...</div>` | `StatCardSkeleton` × 8 (card grid) |
| Attendance | `<div>Loading students...</div>` | `TableSkeleton rows={8}` |
| Grades | `<div>Loading grades data...</div>` | `TableSkeleton rows={6}` |
| Reports | `<div>Compiling reports metrics...</div>` | `StatCardSkeleton` × 6 |
| Analytics | (no loading state) | `StatCardSkeleton` × 4 + `ChartSkeleton` × 2 |

---

### 17. PDF Report Fix (Req 17)

**File:** `frontend/src/pages/Reports.tsx`

The PDF generation already uses jsPDF + jspdf-autotable. Fix the data mapping:

```
// BEFORE (broken — uses subjectId)
const mid = sMarks.find(m => m.subjectId === sub.id && m.examType === 'midterm');

// AFTER (fixed — uses subject name)
const mid = sMarks.find(m => m.subject === sub.name && m.examType === 'midterm');
const fin = sMarks.find(m => m.subject === sub.name && m.examType === 'final');
```

Also fix the class/section display in the PDF header to use `s.studentClass + s.section` instead of hardcoded `'Section: A'`.

---

## Data Flow Summary

```
Login → flat response → store { _id, name, email, role } in localStorage['user']
                      → store token in localStorage['token']

API calls → check token expiry → attach Bearer header
         → 401 response → clear localStorage → redirect /login

Attendance page → split '10A' → studentClass='10', section='A'
               → filter students by both fields
               → send capitalised status to API

Grades page → use subject.name (not subject.id) as API param and stored value
           → match returned marks by studentId._id

Reports page → match marks by m.subject === sub.name
            → filter students by studentClass + section === selectedClass

Analytics page → fetch from /api/dashboard/stats + /api/dashboard/charts + /api/dashboard/at-risk
              → show skeletons while loading
              → show error state on failure

Dashboard → totalTeachers from User.countDocuments({ role: 'Teacher' })
```
