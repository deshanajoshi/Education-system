# ⚡ EduFlow - Quick Start Guide

## 🚀 Start in 5 Minutes

### 1️⃣ Install & Setup
```bash
# Clone/navigate to project
cd education

# Install backend
cd backend
npm install

# Install frontend (new terminal)
cd frontend
npm install
```

### 2️⃣ Configure
Backend `.env` already configured:
- MongoDB: `mongodb://127.0.0.1:27017/Education`
- Port: `5000`
- JWT Secret: `supersecret123`

Frontend `.env` already configured:
- API URL: `http://localhost:5000/api`

### 3️⃣ Seed Database
```bash
cd backend
npx ts-node src/scripts/seed.ts
```

### 4️⃣ Start Servers
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### 5️⃣ Login
Open: http://localhost:8080

**Credentials:**
- Email: `vijay@gmail.com`
- Password: `admin123`

---

## 📊 What You Get

### ✅ Pre-loaded Data
- 3 Users (1 Admin, 2 Teachers)
- 10 Students
- Sample attendance records
- Sample marks/grades
- Sample timetable

### ✅ Working Features
- 🏠 Landing page with pricing
- 🔐 Login/Signup
- 📊 Dashboard with 4 charts
- 👥 Student management
- ✅ Attendance tracking
- 📝 Grades/marks
- 📅 Timetable
- 🏆 Leaderboard
- 📈 Analytics
- 📄 Reports
- 👨‍🏫 Teacher management (NEW)
- 📝 Exam management (NEW)
- 🏫 School management (NEW)

---

## 🎯 Quick Actions

### Add a Student
1. Go to `/dashboard/students`
2. Click "Add Student"
3. Fill form → Save

### Mark Attendance
1. Go to `/dashboard/attendance`
2. Select date, class, section
3. Mark Present/Absent/Late
4. Submit

### Create Exam
1. Go to `/dashboard/exams`
2. Click "Create Exam"
3. Fill details → Create

### View Reports
1. Go to `/dashboard/reports`
2. Select report type
3. Download PDF

---

## 🔑 Key Concepts

### Multi-Tenant
- Each school has unique `schoolId`
- Data completely isolated
- SuperAdmin manages all schools

### Roles
- **SuperAdmin**: Platform owner
- **SchoolAdmin**: School manager
- **Teacher**: Teaching staff
- **Student**: Student accounts
- **Parent**: Parent accounts

### Authentication
- JWT tokens in localStorage
- Auto-refresh on expiry
- Protected routes

---

## 📁 Project Structure

```
education/
├── backend/
│   ├── src/
│   │   ├── controllers/    # 11 controllers
│   │   ├── models/         # 12 models
│   │   ├── routes/         # 11 routes
│   │   ├── middlewares/    # Auth, roles, multi-tenant
│   │   └── index.ts
│   └── .env
│
└── frontend/
    ├── src/
    │   ├── pages/          # 18 pages
    │   ├── components/     # UI components
    │   └── App.tsx
    └── .env
```

---

## 🛠️ Useful Commands

### Backend
```bash
npm run dev          # Start dev server
npx ts-node src/scripts/seed.ts      # Seed database
npx ts-node src/scripts/reset-db.ts  # Reset database
```

### Frontend
```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
```

---

## 🐛 Common Issues

### MongoDB not connected?
```bash
# Start MongoDB
mongod

# Or check if running
mongosh
```

### Port already in use?
```bash
# Kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Login not working?
```bash
# Test credentials
cd backend
npx ts-node src/scripts/test-login.ts
```

---

## 📚 Full Documentation

- **Complete Guide**: `HOW_TO_USE_GUIDE.md`
- **New Features**: `NEW_FEATURES_SUMMARY.md`
- **SaaS Upgrade**: `SAAS_UPGRADE_GUIDE.md`

---

## 🎉 You're Ready!

Your EduFlow platform is now running with:
- ✅ Multi-tenant architecture
- ✅ 5 user roles
- ✅ 18+ features
- ✅ Modern UI with animations
- ✅ Complete data isolation
- ✅ Production-ready code

**Happy Learning! 🚀**
