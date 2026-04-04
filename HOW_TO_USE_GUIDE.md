# 📚 EduFlow - Complete Usage Guide

## 🎯 Project Overview

**EduFlow** is a Multi-Tenant SaaS Academic Management Platform that allows multiple schools to manage their operations on a single platform with complete data isolation.

### Tech Stack
- **Backend**: Node.js + Express + TypeScript + MongoDB
- **Frontend**: React + TypeScript + Vite + TailwindCSS
- **UI Library**: Shadcn/ui + Radix UI
- **Animations**: Framer Motion
- **Charts**: Recharts
- **Authentication**: JWT

---

## 📁 Project Structure

```
education/
├── backend/                    # Node.js Backend
│   ├── src/
│   │   ├── controllers/       # Business logic (11 controllers)
│   │   ├── models/            # MongoDB schemas (12 models)
│   │   ├── routes/            # API endpoints (11 route files)
│   │   ├── middlewares/       # Auth, roles, multi-tenant
│   │   ├── jobs/              # Cron jobs (attendance alerts)
│   │   ├── scripts/           # Seed, reset, test scripts
│   │   └── index.ts           # Server entry point
│   ├── .env                   # Environment variables
│   └── package.json
│
└── frontend/                   # React Frontend
    ├── src/
    │   ├── pages/             # 18 pages (Landing, Dashboard, etc.)
    │   ├── components/        # Reusable components + UI library
    │   ├── lib/               # API client, utilities
    │   ├── hooks/             # Custom React hooks
    │   └── App.tsx            # Main app with routing
    ├── .env                   # Frontend config
    └── package.json
```

---

## 🚀 How to Start the Project

### Prerequisites
- Node.js (v18+)
- MongoDB (running locally or cloud)
- npm or yarn

### Step 1: Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend (in new terminal)
cd frontend
npm install
```

### Step 2: Configure Environment

**Backend** (`backend/.env`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/Education
JWT_SECRET=supersecret123
FRONTEND_URL=http://localhost:8080
```

**Frontend** (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5000/api
```

### Step 3: Seed Database (First Time Only)

```bash
cd backend
npx ts-node src/scripts/seed.ts
```

This creates:
- 3 users (Admin, 2 Teachers)
- 10 students
- Sample attendance, marks, timetable

### Step 4: Start Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Server runs on: http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend runs on: http://localhost:8080

---

## 🔐 Default Login Credentials

After seeding, use these accounts:

| Role    | Email              | Password   |
|---------|-------------------|------------|
| Admin   | vijay@gmail.com   | admin123   |
| Teacher | sumit@gmail.com   | teacher123 |
| Teacher | kunj@gmail.com    | teacher123 |

---

## 🗺️ Application Flow

### 1. Landing Page (`/`)
- Modern SaaS homepage
- Features showcase
- Pricing plans (Basic, Pro, Premium)
- Call-to-action buttons

**Actions:**
- Click "Start Free Trial" → Signup page
- Click "Log in" → Login page

### 2. Login Page (`/login`)
- Email + Password authentication
- JWT token stored in localStorage
- Auto-redirect to dashboard on success

**Flow:**
```
User enters credentials
    ↓
POST /api/auth/login
    ↓
Backend validates & returns JWT + user data
    ↓
Frontend stores in localStorage
    ↓
Redirect to /dashboard
```

### 3. Dashboard (`/dashboard`)
Protected route - requires authentication

**Layout:**
- Sidebar navigation (collapsible)
- Main content area
- User profile in sidebar footer

**Stats Cards:**
- Total Students
- Average Attendance
- Pending Grades
- Total Teachers

**Charts:**
- Attendance Trends (Area chart)
- Subject Performance (Bar chart)
- Grade Distribution (Pie chart)
- Monthly Progress (Line chart)

---

## 📊 Core Features Explained

### 1. Student Management (`/dashboard/students`)

**What it does:**
- View all students in a table
- Add new students
- Edit student details
- Archive students
- Download student list as PDF
- Search and filter

**Data Flow:**
```
Frontend → GET /api/students
Backend → Queries Student model (filtered by schoolId)
Returns → List of students with pagination
```

**Key Fields:**
- Name, Roll No, Class, Section
- DOB, Parent Contact
- Admission Status (pending/approved/rejected)
- Documents (uploaded files)
- Academic History

### 2. Attendance Management (`/dashboard/attendance`)

**What it does:**
- Mark daily attendance (Present/Absent/Late)
- Bulk attendance marking
- View attendance history
- Calculate attendance percentage
- Filter by date, class, section

**Data Flow:**
```
Mark Attendance:
Frontend → POST /api/attendance
Backend → Creates Attendance record with schoolId
Cron Job → Checks low attendance & sends alerts
```

**Features:**
- Date picker for specific dates
- Status badges (color-coded)
- Percentage calculation
- QR-based attendance (ready for implementation)

### 3. Grades/Marks (`/dashboard/grades`)

**What it does:**
- View student marks by subject
- Add/edit marks
- Auto-grade calculation (A+, A, B, C, D, F)
- Filter by exam type (midterm, final, quiz)

**Auto-Grading Logic:**
```javascript
Percentage = (marks / totalMarks) * 100

Grade:
- 90%+ → A+
- 80-89% → A
- 70-79% → B
- 60-69% → C
- 50-59% → D
- <50% → F
```

### 4. Exam Management (`/dashboard/exams`) ⭐ NEW

**What it does:**
- Create exams (midterm, final, quiz, assignment)
- Set total marks and passing marks
- Assign to class/section
- Publish results
- Track exam dates

**Workflow:**
```
1. Teacher creates exam
2. Teacher enters marks for students
3. System auto-calculates grades
4. Teacher publishes results
5. Students/Parents can view
```

### 5. Teacher Management (`/dashboard/teachers`) ⭐ NEW

**What it does:**
- Add teacher profiles
- Assign subjects and classes
- Track workload (total classes, hours)
- View teacher details

**Key Features:**
- Employee ID system
- Department assignment
- Subject specialization
- Workload tracking

### 6. School Management (`/dashboard/schools`) ⭐ NEW

**SuperAdmin Only**

**What it does:**
- Create new schools
- Manage school profiles
- Set subscription plans
- View school statistics

**Subscription Plans:**
- **Basic**: Up to 500 students, $49/month
- **Pro**: Up to 2,000 students, $149/month
- **Premium**: Unlimited, $399/month

### 7. Timetable (`/dashboard/timetable`)

**What it does:**
- Create class schedules
- Assign teachers to time slots
- Conflict detection (same teacher, same time)
- View by day/class/section

**Conflict Detection:**
```javascript
Check if teacher already assigned to:
- Same day + same time slot
- Mark as conflictDetected: true
```

### 8. Reports (`/dashboard/reports`)

**What it does:**
- Generate attendance reports
- Performance reports
- Class-wise analytics
- Export as PDF

### 9. Leaderboard (`/dashboard/leaderboard`)

**What it does:**
- Rank students by performance
- Show top performers
- Filter by class/subject
- Gamification element

### 10. Analytics (`/dashboard/analytics`)

**What it does:**
- Advanced charts and insights
- Attendance trends
- Performance metrics
- Predictive analytics

---

## 🔐 Authentication & Authorization

### How Authentication Works

**1. Login Process:**
```javascript
// User logs in
POST /api/auth/login
Body: { email, password }

// Backend validates
- Checks if user exists
- Compares password hash
- Generates JWT token

// Response
{
  token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  user: { id, name, email, role, schoolId }
}

// Frontend stores
localStorage.setItem('token', token)
localStorage.setItem('user', JSON.stringify(user))
```

**2. Protected Routes:**
```javascript
// Every API request includes token
headers: {
  Authorization: `Bearer ${token}`
}

// Backend middleware chain:
1. protect() - Verifies JWT token
2. injectSchoolId() - Adds user's schoolId to request
3. requireRole() - Checks user role permissions
```

### Role-Based Access Control

| Role         | Can Access                                    |
|--------------|-----------------------------------------------|
| SuperAdmin   | All schools, all features                     |
| SchoolAdmin  | Own school, all features                      |
| Teacher      | Own school, assigned classes, mark attendance |
| Student      | Own data, view grades, attendance             |
| Parent       | Children's data only                          |

**Example:**
```javascript
// Only SuperAdmin can create schools
router.post('/schools', protect, superAdminOnly, createSchool)

// Teachers can mark attendance
router.post('/attendance', protect, teacherOnly, markAttendance)
```

---

## 🏢 Multi-Tenant Architecture

### How Data Isolation Works

**Every collection has `schoolId`:**
```javascript
// When creating a student
{
  schoolId: "507f1f77bcf86cd799439011",  // ← School identifier
  name: "John Doe",
  rollNo: "101",
  class: "10",
  section: "A"
}
```

**Automatic Filtering:**
```javascript
// Backend automatically filters by schoolId
const students = await Student.find({ 
  schoolId: req.schoolId  // ← Injected by middleware
})

// School A cannot see School B's data
```

**Middleware Flow:**
```
Request → protect() → injectSchoolId() → Controller
                ↓
          Adds schoolId to req object
                ↓
          All queries filtered by schoolId
```

---

## 🎨 Frontend Architecture

### Component Structure

**1. Pages** (`src/pages/`)
- Each page is a full screen view
- Uses layout components
- Fetches data from API

**2. Components** (`src/components/`)
- **layout/**: DashboardLayout, DashboardSidebar
- **ui/**: Reusable UI components (buttons, cards, etc.)

**3. Hooks** (`src/hooks/`)
- `useTheme`: Dark/light mode
- `use-toast`: Toast notifications
- `use-mobile`: Responsive detection

**4. API Client** (`src/lib/api.ts`)
```javascript
// Axios instance with interceptors
- Automatically adds JWT token to headers
- Handles token expiration
- Base URL from environment variable
```

### State Management

**Local State:**
- React useState for component state
- React Query for server state

**Persistent State:**
- localStorage for auth token & user
- localStorage for theme preference

### Routing

```javascript
// Public routes
/ → Landing page
/login → Login page
/signup → Signup page

// Protected routes (requires auth)
/dashboard → Dashboard home
/dashboard/students → Student management
/dashboard/teachers → Teacher management
/dashboard/exams → Exam management
/dashboard/attendance → Attendance
/dashboard/grades → Grades
/dashboard/timetable → Timetable
/dashboard/reports → Reports
/dashboard/leaderboard → Leaderboard
/dashboard/analytics → Analytics
/dashboard/settings → Settings
/dashboard/profile → User profile
```

---

## 🔄 API Endpoints Reference

### Authentication
```
POST   /api/auth/register    - Create new user
POST   /api/auth/login       - Login user
GET    /api/auth/me          - Get current user
```

### Students
```
GET    /api/students         - Get all students (paginated)
POST   /api/students         - Create student
GET    /api/students/:id     - Get student by ID
PUT    /api/students/:id     - Update student
DELETE /api/students/:id     - Archive student
```

### Attendance
```
GET    /api/attendance       - Get attendance records
POST   /api/attendance       - Mark attendance
PUT    /api/attendance/:id   - Update attendance
GET    /api/attendance/stats - Get attendance statistics
```

### Marks/Grades
```
GET    /api/marks            - Get all marks
POST   /api/marks            - Add marks
PUT    /api/marks/:id        - Update marks
DELETE /api/marks/:id        - Delete marks
```

### Exams ⭐ NEW
```
GET    /api/exams            - Get all exams
POST   /api/exams            - Create exam
GET    /api/exams/:id        - Get exam details
PUT    /api/exams/:id        - Update exam
DELETE /api/exams/:id        - Delete exam
POST   /api/exams/:id/publish - Publish results
```

### Teachers ⭐ NEW
```
GET    /api/teachers         - Get all teachers
POST   /api/teachers         - Create teacher
GET    /api/teachers/:id     - Get teacher details
PUT    /api/teachers/:id     - Update teacher
DELETE /api/teachers/:id     - Remove teacher
PATCH  /api/teachers/:id/workload - Update workload
```

### Schools ⭐ NEW (SuperAdmin only)
```
GET    /api/schools          - Get all schools
POST   /api/schools          - Create school
GET    /api/schools/:id      - Get school details
PUT    /api/schools/:id      - Update school
DELETE /api/schools/:id      - Delete school
```

### Dashboard
```
GET    /api/dashboard/stats  - Get dashboard statistics
GET    /api/dashboard/charts - Get chart data
```

### Timetable
```
GET    /api/timetable        - Get timetable
POST   /api/timetable        - Create schedule
PUT    /api/timetable/:id    - Update schedule
DELETE /api/timetable/:id    - Delete schedule
POST   /api/timetable/generate - Auto-generate timetable
```

### Reports
```
GET    /api/reports/attendance - Attendance report
GET    /api/reports/performance - Performance report
GET    /api/reports/class/:id   - Class report
```

### Notifications
```
GET    /api/notifications    - Get user notifications
POST   /api/notifications    - Create notification
PUT    /api/notifications/:id/read - Mark as read
```

---

## 🎯 Common Use Cases

### Use Case 1: Adding a New Student

**Steps:**
1. Navigate to `/dashboard/students`
2. Click "Add Student" button
3. Fill form:
   - Name, Roll No, Class, Section
   - DOB, Parent Contact
   - Admission Status
4. Click "Save"

**Behind the scenes:**
```javascript
// Frontend
POST /api/students
Body: { name, rollNo, class, section, ... }
Headers: { Authorization: Bearer <token> }

// Backend
1. protect() - Validates token
2. injectSchoolId() - Adds schoolId from user
3. Controller creates student with schoolId
4. Returns created student
```

### Use Case 2: Marking Attendance

**Steps:**
1. Navigate to `/dashboard/attendance`
2. Select date
3. Select class and section
4. Mark each student (Present/Absent/Late)
5. Click "Submit"

**Behind the scenes:**
```javascript
// Frontend sends array
POST /api/attendance
Body: [
  { studentId, date, status: "Present", class, section },
  { studentId, date, status: "Absent", class, section },
  ...
]

// Backend
1. Validates each record
2. Checks for duplicates (same student, same date)
3. Creates attendance records with schoolId
4. Cron job checks if attendance < 75%
5. Sends alert notification
```

### Use Case 3: Creating an Exam

**Steps:**
1. Navigate to `/dashboard/exams`
2. Click "Create Exam"
3. Fill details:
   - Exam name, type (midterm/final/quiz)
   - Subject, class, section
   - Total marks, passing marks
   - Date and duration
4. Click "Create"

**Behind the scenes:**
```javascript
// Frontend
POST /api/exams
Body: { name, type, subject, class, totalMarks, ... }

// Backend
1. Creates exam with schoolId and createdBy (teacher ID)
2. Exam is initially unpublished
3. Teacher can later add marks and publish
```

### Use Case 4: Multi-School Setup (SuperAdmin)

**Steps:**
1. Login as SuperAdmin
2. Navigate to `/dashboard/schools`
3. Click "Add School"
4. Fill school details:
   - Name, code, email, phone
   - Subscription plan
5. Create SchoolAdmin user for that school
6. SchoolAdmin can now manage their school

**Data Isolation:**
```javascript
// School A data
{ schoolId: "school_a_id", name: "Student 1" }

// School B data
{ schoolId: "school_b_id", name: "Student 1" }

// Both can have same roll numbers, names
// Completely isolated by schoolId
```

---

## 🛠️ Useful Scripts

### Backend Scripts

**Seed Database:**
```bash
cd backend
npx ts-node src/scripts/seed.ts
```
Creates sample data for testing.

**Reset Database:**
```bash
npx ts-node src/scripts/reset-db.ts
```
Deletes all data (use with caution!).

**Test Login:**
```bash
npx ts-node src/scripts/test-login.ts
```
Tests if login credentials work.

### Frontend Scripts

**Development:**
```bash
npm run dev
```

**Build for Production:**
```bash
npm run build
```

**Preview Production Build:**
```bash
npm run preview
```

**Run Tests:**
```bash
npm run test
```

---

## 🎨 Customization

### Changing Theme Colors

Edit `frontend/src/index.css`:
```css
:root {
  --edu-green: 142 71% 45%;
  --edu-purple: 262 83% 58%;
  --edu-blue: 217 91% 60%;
  /* Add your colors */
}
```

### Adding New Pages

1. Create page in `frontend/src/pages/NewPage.tsx`
2. Add route in `frontend/src/App.tsx`
3. Add navigation item in `DashboardSidebar.tsx`

### Adding New API Endpoints

1. Create controller in `backend/src/controllers/`
2. Create route in `backend/src/routes/`
3. Register route in `backend/src/index.ts`

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check MongoDB is running
mongosh

# Check port 5000 is free
netstat -ano | findstr :5000

# Check .env file exists
cat backend/.env
```

### Frontend won't connect to backend
```bash
# Check VITE_API_URL in frontend/.env
# Should be: http://localhost:5000/api

# Check CORS settings in backend/src/index.ts
# Should include: http://localhost:8080
```

### Login not working
```bash
# Test credentials with script
cd backend
npx ts-node src/scripts/test-login.ts

# Check JWT_SECRET in backend/.env
# Check token in browser localStorage
```

### Data not showing
```bash
# Check if seeded
mongosh Education
db.students.find()

# Check schoolId in data
# Check user's schoolId matches data schoolId
```

---

## 📈 Next Steps

1. **Create SuperAdmin Account**
   - Manually create in MongoDB with role: "SuperAdmin"
   - No schoolId needed

2. **Create Schools**
   - Login as SuperAdmin
   - Add schools with subscription plans

3. **Create School Admins**
   - Assign SchoolAdmin role
   - Link to specific schoolId

4. **Onboard Teachers & Students**
   - SchoolAdmin creates teacher accounts
   - Teachers add students

5. **Start Using Features**
   - Mark attendance daily
   - Create exams and enter marks
   - Generate reports

---

## 🎓 Learning Resources

- **MongoDB**: https://docs.mongodb.com/
- **Express**: https://expressjs.com/
- **React**: https://react.dev/
- **TypeScript**: https://www.typescriptlang.org/
- **TailwindCSS**: https://tailwindcss.com/
- **Shadcn/ui**: https://ui.shadcn.com/

---

**Need Help?** Check the code comments or create an issue!
