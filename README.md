# 🎓 EduFlow - Multi-Tenant Academic Management Platform

> A modern, full-stack SaaS platform for managing multiple schools with complete data isolation, role-based access control, and enterprise-grade features.

![Tech Stack](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

---

## ✨ Features

### 🏫 Multi-School Management
- Unlimited schools on single platform
- Complete data isolation with `schoolId`
- School profiles with custom branding
- Subscription management (Basic, Pro, Premium)

### 👥 Role-Based Access Control
- **SuperAdmin** - Platform owner, manages all schools
- **SchoolAdmin** - School-level administrator
- **Teacher** - Teaching staff with class management
- **Student** - Student portal access
- **Parent** - Parent/guardian portal

### 📊 Core Features
- ✅ Student Management (CRUD, admission workflow, documents)
- ✅ Teacher Management (profiles, workload tracking)
- ✅ Attendance System (daily marking, bulk operations, QR-ready)
- ✅ Exam Management (create, auto-grading, publish results)
- ✅ Grades/Marks (auto-grade calculation A+ to F)
- ✅ Timetable (conflict detection, teacher assignment)
- ✅ Reports (attendance, performance, PDF export)
- ✅ Analytics (charts, trends, insights)
- ✅ Leaderboard (student rankings)
- ✅ Notifications (in-app alerts)
- ✅ Audit Logs (activity tracking)

### 🎨 Modern UI/UX
- Professional SaaS landing page
- Responsive design (mobile, tablet, desktop)
- Dark/Light mode
- Smooth animations (Framer Motion)
- Glassmorphism effects
- Bubble-style navigation
- Theme-aware color schemes

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or cloud)
- npm or yarn

### Installation

```bash
# 1. Install backend dependencies
cd backend
npm install

# 2. Install frontend dependencies
cd frontend
npm install

# 3. Seed database (first time only)
cd backend
npx ts-node src/scripts/seed.ts

# 4. Start backend (Terminal 1)
cd backend
npm run dev

# 5. Start frontend (Terminal 2)
cd frontend
npm run dev
```

### Access
- **Frontend**: http://localhost:8080
- **Backend**: http://localhost:5000
- **API Docs**: http://localhost:5000/api/health

### Default Login
- **Email**: vijay@gmail.com
- **Password**: admin123

---

## 📁 Project Structure

```
education/
├── backend/                    # Node.js + Express + TypeScript
│   ├── src/
│   │   ├── controllers/       # 11 controllers (business logic)
│   │   ├── models/            # 12 MongoDB models
│   │   ├── routes/            # 11 API route files
│   │   ├── middlewares/       # Auth, roles, multi-tenant
│   │   ├── jobs/              # Cron jobs (attendance alerts)
│   │   ├── scripts/           # Seed, reset, test scripts
│   │   └── index.ts           # Server entry point
│   ├── .env                   # Environment variables
│   └── package.json
│
└── frontend/                   # React + TypeScript + Vite
    ├── src/
    │   ├── pages/             # 18 pages
    │   │   ├── Landing.tsx    # SaaS landing page
    │   │   ├── Dashboard.tsx  # Main dashboard
    │   │   ├── Students.tsx   # Student management
    │   │   ├── Teachers.tsx   # Teacher management (NEW)
    │   │   ├── Exams.tsx      # Exam management (NEW)
    │   │   ├── Schools.tsx    # School management (NEW)
    │   │   └── ...
    │   ├── components/        # Reusable components
    │   │   ├── layout/        # Layout components
    │   │   └── ui/            # Shadcn/ui components
    │   ├── lib/               # API client, utilities
    │   ├── hooks/             # Custom React hooks
    │   └── App.tsx            # Main app with routing
    ├── .env                   # Frontend config
    └── package.json
```

---

## 🗄️ Database Schema

### Collections (12 total)

| Collection    | Purpose                          | Key Fields                    |
|--------------|----------------------------------|-------------------------------|
| schools      | School profiles                  | name, code, subscription      |
| users        | User accounts (all roles)        | email, role, schoolId         |
| students     | Student records                  | rollNo, class, section        |
| teachers     | Teacher profiles                 | employeeId, subjects          |
| parents      | Parent accounts                  | students[], relationship      |
| attendance   | Daily attendance                 | studentId, date, status       |
| marks        | Grades/marks                     | subject, marks, grade         |
| exams        | Exam definitions                 | type, totalMarks, date        |
| results      | Exam results                     | examId, marksObtained, rank   |
| timetables   | Class schedules                  | day, timeSlot, teacherId      |
| notifications| In-app alerts                    | title, message, isRead        |
| auditlogs    | Activity tracking                | actionType, targetEntity      |

**All collections include `schoolId` for multi-tenant isolation**

---

## 🔐 API Endpoints

### Authentication
```
POST   /api/auth/register    - Create new user
POST   /api/auth/login       - Login user
GET    /api/auth/me          - Get current user
```

### Students
```
GET    /api/students         - Get all students
POST   /api/students         - Create student
GET    /api/students/:id     - Get student by ID
PUT    /api/students/:id     - Update student
DELETE /api/students/:id     - Archive student
```

### Teachers (NEW)
```
GET    /api/teachers         - Get all teachers
POST   /api/teachers         - Create teacher
GET    /api/teachers/:id     - Get teacher details
PUT    /api/teachers/:id     - Update teacher
PATCH  /api/teachers/:id/workload - Update workload
```

### Exams (NEW)
```
GET    /api/exams            - Get all exams
POST   /api/exams            - Create exam
GET    /api/exams/:id        - Get exam details
POST   /api/exams/:id/publish - Publish results
```

### Schools (NEW - SuperAdmin only)
```
GET    /api/schools          - Get all schools
POST   /api/schools          - Create school
PUT    /api/schools/:id      - Update school
```

### Attendance
```
GET    /api/attendance       - Get attendance records
POST   /api/attendance       - Mark attendance
GET    /api/attendance/stats - Get statistics
```

### Marks/Grades
```
GET    /api/marks            - Get all marks
POST   /api/marks            - Add marks
PUT    /api/marks/:id        - Update marks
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
POST   /api/timetable/generate - Auto-generate
```

### Reports
```
GET    /api/reports/attendance  - Attendance report
GET    /api/reports/performance - Performance report
```

---

## 🎯 Key Features Explained

### Multi-Tenant Architecture
Every database record includes `schoolId` for complete data isolation:
```javascript
// School A data
{ schoolId: "school_a_id", name: "Student 1" }

// School B data  
{ schoolId: "school_b_id", name: "Student 1" }

// Completely isolated - no cross-school access
```

### Auto-Grading System
Marks are automatically converted to grades:
```javascript
90%+ → A+
80-89% → A
70-79% → B
60-69% → C
50-59% → D
<50% → F
```

### Attendance Alerts
Cron job runs daily to check attendance:
```javascript
if (attendance < 75%) {
  sendNotification("Low attendance alert")
}
```

### Conflict Detection
Timetable system detects scheduling conflicts:
```javascript
// Same teacher, same time, same day = conflict
conflictDetected: true
```

---

## 🛠️ Tech Stack Details

### Backend
- **Runtime**: Node.js v18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (jsonwebtoken)
- **Password**: bcrypt
- **Validation**: Mongoose schemas
- **Cron Jobs**: node-cron

### Frontend
- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS
- **UI Library**: Shadcn/ui + Radix UI
- **Animations**: Framer Motion
- **Charts**: Recharts
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Routing**: React Router v6
- **State**: React Query + useState

---

## 📚 Documentation

| Document                      | Description                          |
|------------------------------|--------------------------------------|
| `QUICK_START.md`             | 5-minute setup guide                 |
| `HOW_TO_USE_GUIDE.md`        | Complete usage guide                 |
| `DATABASE_SCHEMA.md`         | Database structure explained         |
| `NEW_FEATURES_SUMMARY.md`    | New SaaS features overview           |
| `SAAS_UPGRADE_GUIDE.md`      | Technical upgrade documentation      |

---

## 🎨 Screenshots

### Landing Page
Modern SaaS homepage with pricing and features

### Dashboard
Real-time statistics with 4 interactive charts

### Student Management
Complete CRUD with search, filter, and PDF export

### Attendance System
Daily marking with bulk operations

### Exam Management
Create exams, auto-grading, publish results

---

## 🔧 Configuration

### Environment Variables

**Backend** (`.env`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/Education
JWT_SECRET=supersecret123
FRONTEND_URL=http://localhost:8080
```

**Frontend** (`.env`):
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🧪 Testing

### Backend Scripts
```bash
# Seed database with sample data
npx ts-node src/scripts/seed.ts

# Reset database (delete all data)
npx ts-node src/scripts/reset-db.ts

# Test login credentials
npx ts-node src/scripts/test-login.ts
```

### Frontend Tests
```bash
npm run test          # Run tests
npm run test:watch    # Watch mode
```

---

## 🚀 Deployment

### Backend
```bash
# Build (if needed)
npm run build

# Start production server
npm start
```

### Frontend
```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

### Environment Setup
- Set production MongoDB URI
- Change JWT_SECRET to strong secret
- Update FRONTEND_URL to production domain
- Enable HTTPS
- Set up CORS properly

---

## 🔐 Security Features

- ✅ JWT authentication
- ✅ Password hashing (bcrypt)
- ✅ Role-based access control
- ✅ Multi-tenant data isolation
- ✅ Input validation
- ✅ SQL injection prevention (MongoDB)
- ✅ XSS protection
- ✅ CORS configuration
- ✅ Audit logging

---

## 📈 Performance

- ✅ Database indexes on frequently queried fields
- ✅ Pagination for large datasets
- ✅ Lazy loading for images
- ✅ Code splitting (Vite)
- ✅ Optimized bundle size
- ✅ Caching strategies
- ✅ Efficient queries with aggregation

---

## 🎯 Roadmap

### Phase 1 (Completed ✅)
- Multi-tenant architecture
- 5 user roles
- Student, teacher, exam management
- Attendance and grading system
- Modern UI with animations

### Phase 2 (Planned)
- [ ] Email notifications
- [ ] QR-based attendance
- [ ] PDF report card generation
- [ ] Parent portal
- [ ] Mobile app (React Native)
- [ ] Payment gateway integration
- [ ] SMS notifications
- [ ] Video conferencing integration

### Phase 3 (Future)
- [ ] AI-powered insights
- [ ] Predictive analytics
- [ ] Chatbot support
- [ ] Multi-language support
- [ ] Advanced reporting
- [ ] Integration APIs

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the ISC License.

---

## 👨‍💻 Author

**EduFlow Team**

---

## 🙏 Acknowledgments

- Shadcn/ui for beautiful components
- Radix UI for accessible primitives
- Framer Motion for smooth animations
- Recharts for interactive charts
- MongoDB for flexible database
- Express.js for robust backend

---

## 📞 Support

For support, email support@eduflow.com or create an issue in the repository.

---

## ⭐ Star this repo if you find it helpful!

**Built with ❤️ using MERN Stack + TypeScript**
