# EduFlow — School Management System

A full-stack school management web application built with **React + Vite** (frontend) and **Express + MongoDB** (backend).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui |
| State / Data | TanStack Query, React Hook Form, Zod |
| Charts | Recharts |
| Animations | Framer Motion |
| PDF Export | jsPDF + jspdf-autotable |
| Auth | JWT (jwt-decode on client) |
| Backend | Express 5, TypeScript, Node.js |
| Database | MongoDB via Mongoose |
| Scheduling | node-cron |
| Password Hashing | bcryptjs |

---

## Project Structure

```
/
├── frontend/          # React + Vite app
│   ├── src/
│   │   ├── pages/     # Dashboard, Students, Attendance, Grades, Reports, Analytics, ...
│   │   ├── components/
│   │   │   ├── layout/    # DashboardHeader, DashboardSidebar, DashboardLayout
│   │   │   ├── ui/        # shadcn/ui component library
│   │   │   └── Skeletons.tsx
│   │   ├── hooks/     # useTheme, use-toast, use-mobile
│   │   ├── lib/       # api.ts (Axios instance), utils.ts
│   │   └── data/      # mockData.ts (subjects list, calculateGrade helper)
│   └── .env.example
│
└── backend/           # Express API
    └── src/
        ├── controllers/   # auth, student, attendance, mark, dashboard, report, notification, timetable
        ├── models/        # User, Student, Attendance, Mark, Timetable, Notification, AuditLog
        ├── routes/        # one file per resource
        ├── middlewares/   # auth.middleware.ts (JWT protect)
        ├── jobs/          # cron.ts (daily attendance alert job)
        └── scripts/       # seed.ts, reset-db.ts
```

---

## Features

### Authentication
- Login / Register with JWT
- **Role-based access:** Admin and Teacher roles
- Token stored in `localStorage` under `token` and `user`
- **Protected routes:** All dashboard routes require authentication
- Auto-redirect to `/login` on 401 or expired token
- Auto-redirect to `/dashboard` if already logged in and visiting `/login` or `/signup`
- Toast warning when token is expiring within 5 minutes
- **Home page (`/`)** is public and doesn't require authentication

### Dashboard
- Live stats: total students, average attendance %, pending grades, total teachers
- Weekly attendance trend chart (area)
- Subject performance chart (bar)
- All data fetched from `/api/dashboard/stats` and `/api/dashboard/charts`

### Students
- Paginated student grid (12 per page, prev/next controls)
- Add student with roll number validation (2–20 alphanumeric/hyphen chars)
- Edit student via pre-filled dialog (PUT request)
- Delete student with confirmation
- Inline 409 conflict error on duplicate roll number

### Attendance
- Filter by class (e.g. `10A` → split into `studentClass=10`, `section=A`)
- Mark individual students Present / Late / Absent
- Batch mark all present or all absent
- Attendance status stored capitalised (`Present`, `Absent`, `Late`)

### Grades
- Filter by class, subject (by name), and exam type (midterm / final)
- Edit marks via dialog — upserts one record per student + subject + exam type
- Class average calculated live from fetched marks

### Reports
- Student report cards with overall average, attendance %, and per-subject breakdown
- Preview dialog with subject table
- PDF export via jsPDF (named `{StudentName}_Report.pdf`)
- Marks matched by subject name string, not a mock ID

### Analytics
- All data live from API — no hardcoded mock values
- Metrics: total students, avg attendance, pending grades, total teachers
- Subject performance bar chart
- Mentoring Alerts panel: students with attendance below 75%
- Skeleton loading states; error state on API failure

### Notifications
- Bell icon in header with unread count badge
- Dropdown lists recent notifications
- Click a notification → marks it read via `PUT /api/notifications/:id/read`
- "Mark all as read" button

### Theming
- Dark / Light mode toggle in the header (all pages including home page)
- Sun/Moon icon button in navbar
- Preference persisted in `localStorage` under `eduflow-theme`
- Applied via CSS class on `<html>` before first render (no flash)

### Timetable
- Weekly timetable view per class/section
- Backend generates entries; frontend displays them

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/api/auth/login` | Login — returns flat `{ _id, name, email, role, token }` |
| POST | `/api/auth/register` | Register new user |
| GET | `/api/students` | List students (paginated: `?page=1&limit=50`) |
| POST | `/api/students` | Add student |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Archive student |
| GET | `/api/attendance` | List attendance (paginated, filterable by date/class/section) |
| POST | `/api/attendance` | Mark single attendance |
| POST | `/api/attendance/batch` | Batch mark attendance |
| GET | `/api/marks` | List marks (paginated, filterable by class/subject/examType) |
| POST | `/api/marks` | Add/update mark (upsert) |
| GET | `/api/dashboard/stats` | `{ totalStudents, averageAttendance, pendingGrades, totalTeachers }` |
| GET | `/api/dashboard/charts` | `{ weeklyAttendance, subjectPerformance }` |
| GET | `/api/dashboard/at-risk` | Students with attendance < 75% |
| GET | `/api/notifications` | List notifications |
| PUT | `/api/notifications/:id/read` | Mark one notification read |
| PUT | `/api/notifications/read-all` | Mark all notifications read |
| GET | `/api/timetable` | Get timetable |
| GET | `/api/health` | Server + DB health check |

All routes except `/api/auth/*` and `/api/health` require `Authorization: Bearer <token>`.

---

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas) — **MUST be running before starting the backend**

### 1. Start MongoDB

Make sure MongoDB is running on your system:

**Windows:**
```bash
# If installed as a service, it should auto-start
# Or manually start:
net start MongoDB
```

**Mac/Linux:**
```bash
# If installed via Homebrew:
brew services start mongodb-community

# Or manually:
mongod --config /usr/local/etc/mongod.conf
```

Verify MongoDB is running by connecting:
```bash
mongosh
# Should connect to mongodb://127.0.0.1:27017
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/Education
JWT_SECRET=supersecret123
FRONTEND_URL=http://localhost:8080
N8N_WEBHOOK_URL=http://localhost:5678/webhook/eduflow-attendance-alert
```

**Important:** The database name is `Education` (capital E), not `eduflow`.

```bash
# Seed the database with sample data
npx ts-node src/scripts/seed.ts

# Start dev server
npm run dev
```

Backend will run at `http://localhost:5000`.

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

Frontend will run at `http://localhost:8080`.

### 4. Start Both Servers (Recommended)

From the project root:
```bash
npm run dev
```

This starts both backend and frontend concurrently.

---

## Default Seed Credentials

| Role | Email | Password |
|---|---|---|
| Admin | vijay@gmail.com | admin123 |
| Teacher | sumit@gmail.com | teacher123 |

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server port (default: 5000) |
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret for signing JWTs |
| `FRONTEND_URL` | No | Allowed CORS origin |
| `N8N_WEBHOOK_URL` | No | n8n webhook for attendance alerts |

### Frontend (`frontend/.env`)

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | No | Backend API base URL (default: `http://localhost:5000/api`) |

---

## Cron Jobs

A daily job runs at midnight to check attendance rates. Students with attendance below 75% trigger a warning log and optionally fire a webhook to `N8N_WEBHOOK_URL` for external alerting (e.g. email/Slack via n8n).

---

## Known Limitations

- Admin-only operations (create/edit/delete students) are enforced on backend but not visually restricted on frontend
- Timetable conflict detection is basic (unique index on class + section + day + time slot)
- No real-time updates — data refreshes on page load or manual action
- Leaderboard page is UI-only (no backend endpoint yet)
- Profile and Settings pages are UI stubs

---

## Testing the Application

### 1. Access the Home Page
- Open `http://localhost:8080` in your browser
- You should see the public landing page with features, stats, and signup/login buttons
- This page does NOT require authentication

### 2. Login
- Click "Log in" or navigate to `http://localhost:8080/login`
- Use one of the seeded credentials:
  - **Admin:** `vijay@gmail.com` / `admin123`
  - **Teacher:** `sumit@gmail.com` / `teacher123`
- After successful login, you'll be redirected to `/dashboard`

### 3. Test Dashboard Features
- **Dashboard:** View live stats and charts
- **Students:** View, add, edit, delete students (Admin only for add/edit/delete)
- **Attendance:** Mark attendance for students
- **Grades:** View and edit student marks
- **Reports:** Generate and export PDF reports
- **Analytics:** View performance metrics and at-risk students

### 4. Test Authentication Flow
- Try accessing `/dashboard` without logging in → should redirect to `/login`
- Try accessing `/login` while logged in → should redirect to `/dashboard`
- Logout from the home page or dashboard
- Token expires after 30 days

### 5. Test Role-Based Access
- Login as Teacher (`sumit@gmail.com`) and try to create a student
- Backend will return 403 Forbidden (only Admin can create/edit/delete)
- Login as Admin (`vijay@gmail.com`) to perform these operations
