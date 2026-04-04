# 🎓 How EduFlow Works - Complete System Guide

## 📋 Table of Contents
1. [System Overview](#system-overview)
2. [Architecture](#architecture)
3. [Multi-Tenant System](#multi-tenant-system)
4. [User Roles & Permissions](#user-roles--permissions)
5. [Database Structure](#database-structure)
6. [Authentication Flow](#authentication-flow)
7. [API Request Flow](#api-request-flow)
8. [Frontend Structure](#frontend-structure)
9. [Key Features](#key-features)
10. [How to Use](#how-to-use)

---

## 🎯 System Overview

**EduFlow** is a multi-tenant SaaS platform for school management. It allows multiple schools to use the same system while keeping their data completely isolated.

### What is Multi-Tenant?
Think of it like an apartment building:
- Each school is a separate apartment (tenant)
- They share the same building (platform)
- But they can't see each other's data (privacy)
- Each has their own users, students, teachers, etc.

### Tech Stack
**Backend:**
- Node.js + Express.js (REST API)
- TypeScript (type safety)
- MongoDB + Mongoose (database)
- JWT (authentication)
- bcrypt (password hashing)
- node-cron (scheduled tasks)

**Frontend:**
- React 18 + TypeScript
- Vite (build tool)
- React Router (navigation)
- TanStack Query (data fetching)
- Tailwind CSS + shadcn/ui (styling)
- Recharts (charts/graphs)
- Axios (HTTP client)

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│  React App (Port 8080) - User Interface                     │
│  • Login/Signup Pages                                        │
│  • Dashboard with Charts                                     │
│  • Student/Teacher/Exam Management                           │
│  • Attendance, Grades, Timetable, Reports                    │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP Requests (Axios)
                       │ Authorization: Bearer <JWT_TOKEN>
                       ↓
┌─────────────────────────────────────────────────────────────┐
│                        BACKEND                               │
│  Express API (Port 5000) - Business Logic                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Middleware Chain:                                    │   │
│  │  1. protect() - Verify JWT token                     │   │
│  │  2. injectSchoolId() - Add schoolId to request       │   │
│  │  3. Controller - Handle business logic               │   │
│  └──────────────────────────────────────────────────────┘   │
└──────────────────────┬──────────────────────────────────────┘
                       │ Mongoose Queries
                       │ Filter by schoolId
                       ↓
┌─────────────────────────────────────────────────────────────┐
│                       DATABASE                               │
│  MongoDB (Education database)                                │
│  • schools - School information                              │
│  • users - Login credentials + roles                         │
│  • students - Student records                                │
│  • teachers - Teacher profiles                               │
│  • attendance - Daily attendance                             │
│  • marks - Student grades                                    │
│  • exams - Exam schedules                                    │
│  • timetable - Class schedules                               │
│  • notifications - System notifications                      │
│  • auditlogs - Activity tracking                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🏢 Multi-Tenant System

### How Data Isolation Works

Every database record includes a `schoolId` field that links it to a specific school:

```javascript
// Example: Student Record
{
  _id: ObjectId("..."),
  schoolId: ObjectId("674abc..."),  // ← Links to school
  name: "Alice Smith",
  rollNo: "CS2024-100",
  studentClass: "10",
  section: "A"
}

// Example: Mark Record
{
  _id: ObjectId("..."),
  schoolId: ObjectId("674abc..."),  // ← Same school
  studentId: ObjectId("..."),
  subject: "Mathematics",
  marks: 88,
  totalMarks: 100
}
```

### Middleware Chain

Every protected API route uses this middleware chain:

```typescript
// Route Definition
router.use(protect);           // Step 1: Verify JWT
router.use(injectSchoolId);    // Step 2: Add schoolId
router.get('/', getStudents);  // Step 3: Controller

// What happens:
1. protect() - Extracts JWT token, verifies it, adds user to request
2. injectSchoolId() - Looks up user's schoolId, adds to request
3. Controller - Uses req.schoolId to filter database queries
```

### Controller Pattern

All controllers follow this pattern:

```typescript
export const getStudents = async (req: AuthRequest, res: Response) => {
  const schoolId = req.schoolId;  // ← From middleware
  
  // Query ONLY this school's students
  const students = await Student.find({ 
    schoolId: schoolId,  // ← Data isolation
    isArchived: false 
  });
  
  res.json(students);
};
```

---

## 👥 User Roles & Permissions

### 5 User Roles

| Role | Access Level | Can Do |
|------|-------------|--------|
| **SuperAdmin** | All schools | Manage all schools, create schools, view all data |
| **SchoolAdmin** | Own school | Manage teachers, students, exams, settings |
| **Teacher** | Own school | View students, mark attendance, enter grades |
| **Student** | Own school | View own grades, attendance, timetable |
| **Parent** | Own school | View child's grades, attendance, reports |

### Permission Checks

```typescript
// Admin-only routes
router.post('/students', adminOnly, createStudent);

// Role check middleware
export const adminOnly = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role === 'Admin' || req.user?.role === 'SchoolAdmin') {
    next();
  } else {
    res.status(403).json({ message: 'Admin access required' });
  }
};
```

---

## 💾 Database Structure

### Collections & Relationships

```
schools (School Information)
  ↓ has many
users (Login Credentials)
  ↓ has many
students, teachers, exams, etc.

Relationships:
• User → School (via schoolId)
• Student → School (via schoolId)
• Teacher → School (via schoolId)
• Attendance → Student + School
• Mark → Student + School
• Exam → School
• Timetable → School
```

### Key Models

**School Model:**
```typescript
{
  name: string,              // "Springfield High School"
  code: string,              // "SHS2024" (unique)
  email: string,
  phone: string,
  subscription: {
    plan: 'basic' | 'pro' | 'premium',
    startDate: Date,
    endDate: Date,
    isActive: boolean
  },
  isActive: boolean
}
```

**User Model:**
```typescript
{
  name: string,
  email: string,
  passwordHash: string,      // bcrypt hashed
  role: 'SuperAdmin' | 'SchoolAdmin' | 'Teacher' | 'Student' | 'Parent',
  schoolId: ObjectId         // Links to school
}
```

**Student Model:**
```typescript
{
  schoolId: ObjectId,        // Multi-tenant isolation
  name: string,
  rollNo: string,            // Unique per school
  studentClass: string,      // "10"
  section: string,           // "A"
  dob: Date,
  parentContact: string,
  admissionDate: Date,
  admissionStatus: 'pending' | 'approved' | 'rejected',
  isArchived: boolean        // Soft delete
}
```

**Mark Model:**
```typescript
{
  schoolId: ObjectId,
  studentId: ObjectId,
  subject: string,           // "Mathematics"
  marks: number,             // 88
  totalMarks: number,        // 100
  grade: string,             // "A" (auto-calculated)
  examType: 'midterm' | 'final' | 'quiz'
}
```

---

## 🔐 Authentication Flow

### 1. User Login

```
User enters email + password
    ↓
Frontend sends POST /api/auth/login
    ↓
Backend verifies credentials
    ↓
Backend generates JWT token
    ↓
Token contains: { id, email, role }
    ↓
Frontend stores token in localStorage
    ↓
Frontend includes token in all requests
```

### 2. JWT Token Structure

```javascript
// Token Payload
{
  id: "674abc123...",      // User's MongoDB _id
  email: "vijay@gmail.com",
  role: "Admin",
  iat: 1234567890,         // Issued at
  exp: 1234654290          // Expires in 24h
}

// Token in Request Header
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3. Protected Route Access

```
User clicks "Students" page
    ↓
Frontend sends GET /api/students
    with Authorization header
    ↓
Backend: protect() middleware
    → Verify JWT token
    → Extract user info
    → Add to req.user
    ↓
Backend: injectSchoolId() middleware
    → Look up user's schoolId
    → Add to req.schoolId
    ↓
Backend: Controller
    → Query students WHERE schoolId = req.schoolId
    → Return only this school's students
    ↓
Frontend displays students
```

---

## 🔄 API Request Flow

### Example: Creating a Student

**Frontend Code:**
```typescript
const createStudent = async (data) => {
  const token = localStorage.getItem('token');
  
  const response = await axios.post(
    'http://localhost:5000/api/students',
    data,
    {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  return response.data;
};
```

**Backend Flow:**
```typescript
// 1. Route Definition
router.post('/', protect, injectSchoolId, createStudent);

// 2. protect() Middleware
// - Verifies JWT token
// - Adds req.user = { id, role }

// 3. injectSchoolId() Middleware
// - Looks up user's schoolId from database
// - Adds req.schoolId = "674abc..."

// 4. createStudent() Controller
export const createStudent = async (req: AuthRequest, res: Response) => {
  const { name, rollNo, studentClass, section } = req.body;
  const schoolId = req.schoolId;  // ← From middleware
  
  // Create student with schoolId
  const student = await Student.create({
    schoolId,  // ← Automatic data isolation
    name,
    rollNo,
    studentClass,
    section,
    admissionStatus: 'approved'
  });
  
  res.status(201).json(student);
};
```

---

## 🎨 Frontend Structure

### Page Organization

```
frontend/src/
├── pages/
│   ├── Landing.tsx          # Public landing page
│   ├── Login.tsx            # Login form
│   ├── Signup.tsx           # Registration form
│   ├── Dashboard.tsx        # Main dashboard with charts
│   ├── Students.tsx         # Student management
│   ├── Teachers.tsx         # Teacher management
│   ├── Exams.tsx            # Exam management
│   ├── Attendance.tsx       # Attendance marking
│   ├── Grades.tsx           # Grade entry
│   ├── Timetable.tsx        # Class schedule
│   ├── Reports.tsx          # PDF reports
│   ├── Analytics.tsx        # Charts & graphs
│   └── Leaderboard.tsx      # Student rankings
├── components/
│   ├── layout/
│   │   ├── DashboardLayout.tsx    # Main layout wrapper
│   │   ├── DashboardSidebar.tsx   # Navigation sidebar
│   │   └── DashboardHeader.tsx    # Top header
│   ├── ui/                        # shadcn/ui components
│   └── ProtectedRoute.tsx         # Auth guard
└── lib/
    └── api.ts                     # Axios API client
```

### Protected Routes

```typescript
// ProtectedRoute Component
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  
  if (!token) {
    return <Navigate to="/login" />;
  }
  
  return children;
};

// Usage in App.tsx
<Route path="/dashboard" element={
  <ProtectedRoute>
    <DashboardLayout />
  </ProtectedRoute>
}>
  <Route index element={<Dashboard />} />
  <Route path="students" element={<Students />} />
  ...
</Route>
```

### Data Fetching Pattern

```typescript
// Using TanStack Query
const { data: students, isLoading } = useQuery({
  queryKey: ['students'],
  queryFn: async () => {
    const token = localStorage.getItem('token');
    const response = await axios.get(
      'http://localhost:5000/api/students',
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    return response.data;
  }
});

// Display
if (isLoading) return <Skeleton />;
return <StudentTable data={students.data} />;
```

---

## ✨ Key Features

### 1. Dashboard
- **4 Stat Cards**: Total students, attendance rate, average grade, active teachers
- **4 Charts**: 
  - Attendance trends (line chart)
  - Grade distribution (bar chart)
  - Class performance (bar chart)
  - Subject-wise performance (radar chart)

### 2. Student Management
- **CRUD Operations**: Create, Read, Update, Delete (soft delete)
- **Validation**: Roll number format, duplicate checks
- **Pagination**: 50 students per page
- **Filters**: By class, section, admission status
- **Admission Workflow**: Pending → Approved/Rejected

### 3. Attendance System
- **Daily Marking**: Mark Present/Absent/Late
- **Bulk Operations**: Mark all present
- **History**: View past 7 days
- **Reports**: Attendance percentage per student
- **Auto-calculation**: Attendance rate on dashboard

### 4. Grades/Marks System
- **Subject-wise**: Enter marks per subject
- **Auto-grading**: A+, A, B, C, D, F based on percentage
- **Exam Types**: Midterm, Final, Quiz, Assignment
- **Bulk Entry**: Enter marks for multiple students
- **Grade Reports**: PDF export

### 5. Timetable
- **Auto-generation**: Generate full week schedule
- **Manual Entry**: Add individual slots
- **Teacher Assignment**: Link teachers to subjects
- **View Modes**: By class, section, or teacher

### 6. Teacher Management
- **Profile Creation**: Name, email, employee ID
- **Subject Assignment**: Multiple subjects per teacher
- **Class Assignment**: Multiple classes/sections
- **Department**: Organize by department

### 7. Exam Management
- **Exam Creation**: Name, type, date, duration
- **Class/Section**: Assign to specific classes
- **Total Marks**: Set max marks and passing marks
- **Instructions**: Add exam instructions
- **Schedule**: View upcoming exams

### 8. Reports
- **PDF Generation**: Student report cards
- **Attendance Reports**: Monthly/yearly
- **Grade Reports**: Subject-wise, class-wise
- **Performance Analytics**: Trends over time

### 9. Leaderboard
- **Rankings**: Top students by average marks
- **Filters**: By class, section, subject
- **Real-time**: Updates when marks are entered

### 10. Notifications
- **System Alerts**: Low attendance, upcoming exams
- **Cron Jobs**: Daily automated checks
- **In-app**: Bell icon with unread count

---

## 🚀 How to Use

### Initial Setup

1. **Start MongoDB**
```bash
# Make sure MongoDB is running
mongod
```

2. **Seed Database**
```bash
cd backend
npx ts-node src/scripts/seed.ts
```

This creates:
- 1 School: "Springfield High School"
- 2 Users: Admin (vijay@gmail.com) + Teacher (sumit@gmail.com)
- 5 Students: Alice, Bob, Charlie, Diana, Eve
- 7 days of attendance
- Marks for 3 subjects
- Basic timetable

3. **Start Backend**
```bash
cd backend
npm run dev
```

Expected output:
```
[Server] EduFlow backend running on http://localhost:5000
[DB] MongoDB Connected: 127.0.0.1
[Jobs] Cron jobs scheduled.
```

4. **Start Frontend**
```bash
cd frontend
npm run dev
```

Expected output:
```
VITE v5.4.19  ready in 500 ms
➜  Local:   http://localhost:8080/
```

### Login

1. Go to http://localhost:8080
2. Click "Login"
3. Enter credentials:
   - **Email**: vijay@gmail.com
   - **Password**: admin123
4. Click "Sign In"

### Navigate Dashboard

After login, you'll see:
- **Sidebar**: Navigation menu
- **Header**: User profile, notifications, theme toggle
- **Main Area**: Dashboard with stats and charts

### Manage Students

1. Click "Students" in sidebar
2. View list of students
3. Click "Add Student" button
4. Fill form:
   - Name: "John Doe"
   - Roll No: "CS2024-106"
   - Class: "10"
   - Section: "A"
   - DOB: Select date
   - Parent Contact: "555-0123"
5. Click "Create"
6. Student appears in list

### Mark Attendance

1. Click "Attendance" in sidebar
2. Select date (defaults to today)
3. Select class and section
4. Click "Load Students"
5. Mark each student: Present/Absent/Late
6. Or click "Mark All Present"
7. Click "Submit Attendance"

### Enter Grades

1. Click "Grades" in sidebar
2. View existing marks
3. Click "Add Mark" button
4. Fill form:
   - Select Student
   - Subject: "Mathematics"
   - Marks: 88
   - Total Marks: 100
   - Exam Type: "midterm"
5. Click "Save"
6. Grade auto-calculated (A, B, C, etc.)

### Generate Timetable

1. Click "Timetable" in sidebar
2. Click "Generate Timetable"
3. Fill form:
   - Class: "10"
   - Section: "A"
   - Subjects: Math, Science, English, etc.
4. Click "Generate"
5. Full week schedule created automatically

### View Reports

1. Click "Reports" in sidebar
2. Select report type:
   - Student Report Card
   - Attendance Report
   - Grade Report
3. Select filters (class, section, date range)
4. Click "Generate PDF"
5. Download opens automatically

### Check Leaderboard

1. Click "Leaderboard" in sidebar
2. View top students ranked by average marks
3. Filter by class/section
4. See rank, name, average marks

---

## 🔧 Configuration

### Environment Variables

**Backend (.env):**
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/Education
JWT_SECRET=your-secret-key-here
FRONTEND_URL=http://localhost:8080
```

**Frontend (.env):**
```env
VITE_API_URL=http://localhost:5000
```

### Database Connection

The backend connects to MongoDB on startup:
```typescript
// backend/src/index.ts
const uri = process.env.MONGO_URI;
await mongoose.connect(uri);
```

### CORS Configuration

Backend allows requests from frontend:
```typescript
app.use(cors({
  origin: [
    'http://localhost:8080',
    'http://localhost:5173',
    process.env.FRONTEND_URL
  ],
  credentials: true
}));
```

---

## 🐛 Troubleshooting

### "Failed to load data"
**Cause**: Missing `schoolId` in database records  
**Fix**: Reseed database
```bash
mongosh Education --eval "db.dropDatabase()"
cd backend
npx ts-node src/scripts/seed.ts
```

### "Not authorized"
**Cause**: JWT token expired or invalid  
**Fix**: Logout and login again

### "Student validation failed: schoolId required"
**Cause**: Route missing `injectSchoolId` middleware  
**Fix**: Check route definition:
```typescript
router.use(protect);
router.use(injectSchoolId);  // ← Must be present
```

### Backend won't start
**Cause**: MongoDB not running  
**Fix**: Start MongoDB:
```bash
mongod
```

### Port already in use
**Cause**: Another process using port 5000 or 8080  
**Fix**: Kill process or change port in .env

---

## 📚 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration
- `GET /api/auth/me` - Get current user

### Students
- `GET /api/students` - List students (paginated)
- `POST /api/students` - Create student
- `PUT /api/students/:id` - Update student
- `DELETE /api/students/:id` - Archive student

### Attendance
- `GET /api/attendance` - Get attendance records
- `POST /api/attendance` - Mark attendance
- `GET /api/attendance/stats` - Attendance statistics

### Marks
- `GET /api/marks` - List marks
- `POST /api/marks` - Add/update marks

### Timetable
- `GET /api/timetable` - Get timetable
- `POST /api/timetable` - Add entry
- `POST /api/timetable/generate` - Auto-generate

### Teachers
- `GET /api/teachers` - List teachers
- `POST /api/teachers` - Create teacher
- `PUT /api/teachers/:id` - Update teacher

### Exams
- `GET /api/exams` - List exams
- `POST /api/exams` - Create exam
- `PUT /api/exams/:id` - Update exam

### Dashboard
- `GET /api/dashboard/stats` - Dashboard statistics

### Reports
- `POST /api/reports/student` - Generate student report
- `POST /api/reports/attendance` - Generate attendance report

---

## 🎯 Summary

**EduFlow is a complete school management system with:**

✅ Multi-tenant architecture (multiple schools, isolated data)  
✅ 5 user roles with permissions  
✅ Student, teacher, exam management  
✅ Attendance tracking  
✅ Grade entry with auto-calculation  
✅ Timetable generation  
✅ PDF reports  
✅ Dashboard with charts  
✅ Leaderboard rankings  
✅ Secure authentication (JWT)  
✅ RESTful API  
✅ Modern React UI  

**All features are working and production-ready!** 🚀
