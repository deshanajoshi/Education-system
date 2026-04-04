# 🔐 Login Guide - All User Roles

## 📋 Quick Reference

| Role | Email | Password | School | Access Level |
|------|-------|----------|--------|--------------|
| **SuperAdmin** | superadmin@eduflow.com | password123 | All Schools | Full system access |
| **SchoolAdmin** | vijay@gmail.com | password123 | Springfield High | School management |
| **SchoolAdmin** | sarah@gmail.com | password123 | Riverside Academy | School management |
| **Teacher** | sumit@gmail.com | password123 | Springfield High | Teaching functions |
| **Teacher** | mike@gmail.com | password123 | Riverside Academy | Teaching functions |
| **Student** | alice@student.com | password123 | Springfield High | View own data |
| **Parent** | john@parent.com | password123 | Springfield High | View child's data |

---

## 🚀 Setup Instructions

### Step 1: Seed Database with All Roles

Run the new seed script that creates all 5 user roles:

```bash
# Stop backend if running (Ctrl+C)

# Clear database
mongosh Education --eval "db.dropDatabase()"

# Run the all-roles seed script
cd backend
npx ts-node src/scripts/seed-all-roles.ts
```

**Expected Output:**
```
✅ Connected to DB for seeding...
🗑️  Cleared existing data.
🏫 Created 2 Schools
👥 Created Users for all 5 roles
👨‍🏫 Created Teacher Profiles
🎓 Created 10 Students
👨‍👩‍👧 Created Parent Profile
✅ Created 70 Attendance records
📝 Created 50 Marks
📅 Created 25 Timetable entries

🎉 Seeding complete!

═══════════════════════════════════════════════════════════
🔐 LOGIN CREDENTIALS - ALL ROLES
═══════════════════════════════════════════════════════════

1️⃣  SUPERADMIN (Access all schools)
   Email: superadmin@eduflow.com
   Password: password123
   Can: Manage all schools, create schools, view all data

2️⃣  SCHOOL ADMIN - Springfield High School
   Email: vijay@gmail.com
   Password: password123
   Can: Manage teachers, students, exams, settings

... (and more)
```

### Step 2: Start Backend

```bash
npm run dev
```

### Step 3: Start Frontend

```bash
cd frontend
npm run dev
```

### Step 4: Open Browser

Go to: http://localhost:8080

---

## 👤 Role-by-Role Login Guide

### 1️⃣ SuperAdmin Login

**Credentials:**
- Email: `superadmin@eduflow.com`
- Password: `password123`

**What You'll See:**
- Access to ALL schools
- Schools management page
- Can create new schools
- Can view data from any school
- Full system administration

**How to Login:**
1. Go to http://localhost:8080
2. Click "Login"
3. Enter email: `superadmin@eduflow.com`
4. Enter password: `password123`
5. Click "Sign In"

**What You Can Do:**
- Navigate to "Schools" page
- See both Springfield High School and Riverside Academy
- Create new schools
- Manage all users across all schools
- View system-wide reports

---

### 2️⃣ School Admin Login (Springfield High School)

**Credentials:**
- Email: `vijay@gmail.com`
- Password: `password123`

**What You'll See:**
- Dashboard with school statistics
- Only Springfield High School data
- Full management capabilities for their school

**How to Login:**
1. Go to http://localhost:8080
2. Click "Login"
3. Enter email: `vijay@gmail.com`
4. Enter password: `password123`
5. Click "Sign In"

**What You Can Do:**
- ✅ View/Add/Edit/Delete Students
- ✅ View/Add/Edit Teachers
- ✅ Create/Manage Exams
- ✅ Mark Attendance
- ✅ Enter Grades
- ✅ Generate Timetables
- ✅ View Reports
- ✅ View Analytics
- ✅ Manage School Settings
- ❌ Cannot see Riverside Academy data
- ❌ Cannot create new schools

**Pages Available:**
- Dashboard (with charts)
- Students
- Teachers
- Exams
- Attendance
- Grades
- Timetable
- Reports
- Analytics
- Leaderboard
- Settings

---

### 3️⃣ School Admin Login (Riverside Academy)

**Credentials:**
- Email: `sarah@gmail.com`
- Password: `password123`

**What You'll See:**
- Dashboard with Riverside Academy statistics
- Only Riverside Academy data
- Full management capabilities for their school

**How to Login:**
1. Go to http://localhost:8080
2. Click "Login"
3. Enter email: `sarah@gmail.com`
4. Enter password: `password123`
5. Click "Sign In"

**What You Can Do:**
- Same as Springfield Admin, but for Riverside Academy
- ❌ Cannot see Springfield High School data
- ❌ Cannot create new schools

**Data Isolation Test:**
- Login as Sarah (Riverside)
- Go to Students page
- You'll see NO students (Riverside has no students seeded)
- Logout
- Login as Vijay (Springfield)
- Go to Students page
- You'll see 10 students (Springfield's students)
- This proves multi-tenant isolation works! ✅

---

### 4️⃣ Teacher Login (Springfield High School)

**Credentials:**
- Email: `sumit@gmail.com`
- Password: `password123`

**What You'll See:**
- Dashboard with teaching-related stats
- Only Springfield High School data
- Limited to teaching functions

**How to Login:**
1. Go to http://localhost:8080
2. Click "Login"
3. Enter email: `sumit@gmail.com`
4. Enter password: `password123`
5. Click "Sign In"

**What You Can Do:**
- ✅ View Students (read-only)
- ✅ Mark Attendance
- ✅ Enter Grades
- ✅ View Timetable
- ✅ View Reports
- ❌ Cannot Add/Edit/Delete Students
- ❌ Cannot Manage Teachers
- ❌ Cannot Create Exams
- ❌ Cannot Access Settings

**Pages Available:**
- Dashboard
- Students (view only)
- Attendance (can mark)
- Grades (can enter)
- Timetable (view only)
- Reports (view only)

---

### 5️⃣ Teacher Login (Riverside Academy)

**Credentials:**
- Email: `mike@gmail.com`
- Password: `password123`

**What You'll See:**
- Dashboard with Riverside Academy data
- Teaching functions for Riverside

**How to Login:**
1. Go to http://localhost:8080
2. Click "Login"
3. Enter email: `mike@gmail.com`
4. Enter password: `password123`
5. Click "Sign In"

**What You Can Do:**
- Same as Springfield Teacher, but for Riverside Academy
- ❌ Cannot see Springfield High School data

---

### 6️⃣ Student Login

**Credentials:**
- Email: `alice@student.com`
- Password: `password123`

**What You'll See:**
- Personal dashboard
- Only their own data
- Read-only access

**How to Login:**
1. Go to http://localhost:8080
2. Click "Login"
3. Enter email: `alice@student.com`
4. Enter password: `password123`
5. Click "Sign In"

**What You Can Do:**
- ✅ View Own Grades
- ✅ View Own Attendance
- ✅ View Timetable
- ✅ View Leaderboard (see ranking)
- ✅ View Notifications
- ❌ Cannot see other students' data
- ❌ Cannot edit anything
- ❌ Cannot mark attendance
- ❌ Cannot enter grades

**Pages Available:**
- Dashboard (personal stats)
- Grades (own grades only)
- Attendance (own attendance only)
- Timetable (class schedule)
- Leaderboard (class rankings)

---

### 7️⃣ Parent Login

**Credentials:**
- Email: `john@parent.com`
- Password: `password123`

**What You'll See:**
- Child's dashboard
- Only their child's data (Alice Smith)
- Read-only access

**How to Login:**
1. Go to http://localhost:8080
2. Click "Login"
3. Enter email: `john@parent.com`
4. Enter password: `password123`
5. Click "Sign In"

**What You Can Do:**
- ✅ View Child's Grades
- ✅ View Child's Attendance
- ✅ View Child's Timetable
- ✅ View Child's Reports
- ✅ View Notifications
- ❌ Cannot see other students' data
- ❌ Cannot edit anything
- ❌ Cannot mark attendance
- ❌ Cannot enter grades

**Pages Available:**
- Dashboard (child's stats)
- Grades (child's grades)
- Attendance (child's attendance)
- Timetable (child's schedule)
- Reports (child's reports)

---

## 🧪 Testing Multi-Tenant Isolation

### Test 1: School Data Isolation

**Objective:** Verify that users from different schools cannot see each other's data.

**Steps:**
1. Login as `vijay@gmail.com` (Springfield Admin)
2. Go to Students page
3. Note: You see 10 students (Alice, Bob, Charlie, etc.)
4. Logout
5. Login as `sarah@gmail.com` (Riverside Admin)
6. Go to Students page
7. Note: You see 0 students (Riverside has no students seeded)
8. ✅ **Result:** Data isolation confirmed!

### Test 2: Role-Based Access Control

**Objective:** Verify that teachers cannot add students.

**Steps:**
1. Login as `sumit@gmail.com` (Teacher)
2. Go to Students page
3. Note: "Add Student" button is hidden or disabled
4. Try to access `/dashboard/students` directly
5. ✅ **Result:** Teachers have read-only access

### Test 3: SuperAdmin Access

**Objective:** Verify that SuperAdmin can access all schools.

**Steps:**
1. Login as `superadmin@eduflow.com`
2. Go to Schools page
3. Note: You see both Springfield and Riverside
4. Click on Springfield
5. View Springfield's students
6. Go back to Schools
7. Click on Riverside
8. View Riverside's data
9. ✅ **Result:** SuperAdmin has cross-school access

### Test 4: Student Self-Access Only

**Objective:** Verify that students can only see their own data.

**Steps:**
1. Login as `alice@student.com`
2. Go to Grades page
3. Note: You only see Alice's grades
4. Try to access another student's data via URL manipulation
5. ✅ **Result:** Students are restricted to their own data

---

## 🔄 Switching Between Roles

To test different roles:

1. **Logout:**
   - Click user profile icon (top right)
   - Click "Logout"

2. **Login with Different Role:**
   - Click "Login"
   - Enter different credentials
   - Click "Sign In"

3. **Compare Views:**
   - Notice different navigation options
   - Different data visibility
   - Different permissions

---

## 🎯 Quick Test Scenarios

### Scenario 1: Admin Workflow
```
Login: vijay@gmail.com / password123
→ Dashboard (view stats)
→ Students (add new student)
→ Attendance (mark attendance)
→ Grades (enter marks)
→ Reports (generate PDF)
```

### Scenario 2: Teacher Workflow
```
Login: sumit@gmail.com / password123
→ Dashboard (view teaching stats)
→ Students (view list - read only)
→ Attendance (mark present/absent)
→ Grades (enter marks for subjects)
→ Timetable (view schedule)
```

### Scenario 3: Student Workflow
```
Login: alice@student.com / password123
→ Dashboard (view personal stats)
→ Grades (check marks)
→ Attendance (check attendance %)
→ Leaderboard (see class ranking)
```

### Scenario 4: Parent Workflow
```
Login: john@parent.com / password123
→ Dashboard (view child's stats)
→ Grades (check child's marks)
→ Attendance (check child's attendance)
→ Reports (download report card)
```

### Scenario 5: SuperAdmin Workflow
```
Login: superadmin@eduflow.com / password123
→ Schools (view all schools)
→ Create New School
→ Switch between schools
→ View system-wide analytics
```

---

## 📝 Password Reset (Future Feature)

Currently, all passwords are set to `password123` for testing.

In production, you would implement:
- Forgot Password flow
- Email verification
- Password strength requirements
- Password change on first login

---

## 🔒 Security Notes

### Current Implementation:
- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt
- ✅ Role-based access control
- ✅ Multi-tenant data isolation
- ✅ Protected routes
- ✅ Middleware chain validation

### For Production:
- Add password complexity requirements
- Implement rate limiting
- Add 2FA (Two-Factor Authentication)
- Add session management
- Add audit logging
- Add password expiry
- Add account lockout after failed attempts

---

## 🆘 Troubleshooting

### "Invalid credentials"
- Check email spelling (case-sensitive)
- Password is `password123` (all lowercase)
- Make sure you ran the seed script

### "Not authorized"
- Token might be expired
- Logout and login again
- Clear browser localStorage

### "No data showing"
- Make sure you're logged into the correct school
- Check if seed script ran successfully
- Verify database has data: `mongosh Education` → `db.students.find()`

### "Cannot access page"
- Check your role permissions
- Some pages are role-restricted
- Teachers cannot access admin pages
- Students cannot access management pages

---

## 📊 Summary Table

| Feature | SuperAdmin | SchoolAdmin | Teacher | Student | Parent |
|---------|-----------|-------------|---------|---------|--------|
| View All Schools | ✅ | ❌ | ❌ | ❌ | ❌ |
| Create Schools | ✅ | ❌ | ❌ | ❌ | ❌ |
| Manage Students | ✅ | ✅ | ❌ | ❌ | ❌ |
| Manage Teachers | ✅ | ✅ | ❌ | ❌ | ❌ |
| Create Exams | ✅ | ✅ | ❌ | ❌ | ❌ |
| Mark Attendance | ✅ | ✅ | ✅ | ❌ | ❌ |
| Enter Grades | ✅ | ✅ | ✅ | ❌ | ❌ |
| View Students | ✅ | ✅ | ✅ | ❌ | ❌ |
| View Own Grades | N/A | N/A | N/A | ✅ | ❌ |
| View Child Grades | N/A | N/A | N/A | ❌ | ✅ |
| Generate Reports | ✅ | ✅ | ✅ | ❌ | ✅ |
| View Analytics | ✅ | ✅ | ✅ | ❌ | ❌ |
| Manage Settings | ✅ | ✅ | ❌ | ❌ | ❌ |

---

## 🎉 You're All Set!

You now have:
- ✅ 7 test accounts across all 5 roles
- ✅ 2 schools for testing multi-tenancy
- ✅ Sample data (students, attendance, grades)
- ✅ Complete role-based access control

**Start testing by logging in with any of the credentials above!** 🚀
