# EduFlow - Quick Start Guide

## ✅ Issues Fixed

1. **Admin Login Issue** - Database was not seeded properly. Now fixed!
2. **Theme Toggle on Home Page** - Added appearance button (Sun/Moon icon) to navbar

---

## 🚀 Start Your Application

### Step 1: Make Sure MongoDB is Running

**Windows:**
```bash
net start MongoDB
```

**Mac/Linux:**
```bash
brew services start mongodb-community
```

### Step 2: Start Both Servers

From the project root directory:

```bash
npm run dev
```

This will start:
- ✅ Backend on `http://localhost:5000`
- ✅ Frontend on `http://localhost:8080`

---

## 🔐 Login Credentials

The database has been seeded with these users:

### Admin Account
- **Email:** `vijay@gmail.com`
- **Password:** `admin123`
- **Permissions:** Full access - can create, edit, delete students

### Teacher Account
- **Email:** `sumit@gmail.com`
- **Password:** `teacher123`
- **Permissions:** View-only for students, can manage attendance and grades

---

## 🎨 New Features

### Theme Toggle on Home Page
- Click the **Sun/Moon icon** in the top-right navbar
- Switches between light and dark mode
- Preference is saved in browser localStorage

---

## 📝 Testing Steps

### 1. Open Home Page
```
http://localhost:8080
```
- Should show the public landing page
- Try the theme toggle button (Sun/Moon icon)

### 2. Login as Admin
- Click "Log in" button
- Enter:
  - Email: `vijay@gmail.com`
  - Password: `admin123`
- Should redirect to dashboard

### 3. Test Admin Features
- Go to **Students** page
- Click "Add Student" - should work ✅
- Edit a student - should work ✅
- Delete a student - should work ✅

### 4. Logout and Login as Teacher
- Logout from dashboard
- Login with:
  - Email: `sumit@gmail.com`
  - Password: `teacher123`

### 5. Test Teacher Permissions
- Go to **Students** page
- Try to add a student - backend will return 403 Forbidden
- Can view students ✅
- Can manage attendance ✅
- Can manage grades ✅

---

## 🔧 If Login Still Doesn't Work

### Option 1: Reseed Database
```bash
cd backend
npx ts-node src/scripts/seed.ts
```

### Option 2: Test Credentials
```bash
cd backend
npx ts-node src/scripts/test-login.ts
```

This will show:
- All users in database
- Whether admin password is correct
- Detailed login test results

### Option 3: Check Backend Logs
When you try to login, check the backend terminal for logs like:
```
[Login] Attempt for email: vijay@gmail.com
[Login] User found: { email: 'vijay@gmail.com', role: 'Admin' }
[Login] Password valid: true
[Login] Success for: vijay@gmail.com
```

If you see `User not found` or `Password valid: false`, reseed the database.

---

## 🎯 What's Working Now

✅ Public home page with theme toggle  
✅ Admin login with `vijay@gmail.com` / `admin123`  
✅ Teacher login with `sumit@gmail.com` / `teacher123`  
✅ Protected dashboard routes  
✅ Role-based access control  
✅ All CRUD operations  
✅ Attendance tracking  
✅ Grade management  
✅ Report generation  
✅ Analytics dashboard  
✅ Dark/Light theme toggle on all pages  

---

## 📱 Pages Available

### Public (No Login Required)
- `/` - Home page with theme toggle

### Protected (Login Required)
- `/dashboard` - Main dashboard
- `/dashboard/students` - Student management
- `/dashboard/attendance` - Attendance tracking
- `/dashboard/grades` - Grade management
- `/dashboard/reports` - Report generation
- `/dashboard/analytics` - Analytics
- `/dashboard/timetable` - Timetable view
- `/dashboard/settings` - Settings
- `/dashboard/profile` - User profile
- `/dashboard/leaderboard` - Leaderboard

---

## 🆘 Need Help?

Check these files:
- `TROUBLESHOOTING.md` - Common issues and solutions
- `FIXES_APPLIED.md` - Detailed changelog
- `README.md` - Full documentation

---

## 🎉 You're All Set!

Your EduFlow application is ready to use. Enjoy! 🚀
