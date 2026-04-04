# 🔧 Fix Data Loading Issues

## Problem
The new pages (Teachers, Exams, Timetable) show "Failed to load" errors because:
1. Old user accounts don't have `schoolId`
2. The middleware requires `schoolId` for all requests
3. Old data in database doesn't have `schoolId`

## Solution: Reset and Reseed Database

### Step 1: Stop Backend
Press `Ctrl+C` in the backend terminal

### Step 2: Clear Database
```bash
mongosh Education
db.dropDatabase()
exit
```

### Step 3: Reseed with Multi-Tenant Data
```bash
cd backend
npx ts-node src/scripts/seed.ts
```

You should see:
```
✅ Connected to DB for seeding...
🗑️  Cleared existing data.
🏫 Created School: Springfield High School
👥 Created Users.
🎓 Created Students.
✅ Created Attendance.
📝 Created Marks.
📅 Created Timetable.

🎉 Seeding complete!

🔐 Login: vijay@gmail.com / admin123
```

### Step 4: Restart Backend
```bash
npm run dev
```

### Step 5: Refresh Frontend
1. Clear browser cache (Ctrl+Shift+R)
2. Or logout and login again
3. All pages should now load data correctly

---

## What Was Fixed

### Backend Updates:
1. ✅ `backend/src/routes/timetable.routes.ts` - Added `injectSchoolId` middleware
2. ✅ `backend/src/controllers/timetable.controller.ts` - Now uses `schoolId` from request
3. ✅ `backend/src/models/Result.ts` - Fixed TypeScript errors
4. ✅ `backend/src/scripts/seed.ts` - Creates proper multi-tenant data

### All Routes Now Have Proper Middleware:
```javascript
// Teachers
router.use(protect);           // ✅ Verify JWT
router.use(injectSchoolId);    // ✅ Add schoolId

// Exams
router.use(protect);           // ✅ Verify JWT
router.use(injectSchoolId);    // ✅ Add schoolId

// Timetable
router.use(protect);           // ✅ Verify JWT
router.use(injectSchoolId);    // ✅ Add schoolId (FIXED)
```

---

## Verify It's Working

### 1. Check Backend Logs
Should see:
```
[Server] EduFlow backend running on http://localhost:5000
[DB] MongoDB Connected: 127.0.0.1
[Jobs] Cron jobs scheduled.
```

### 2. Test API Endpoints
```bash
# Get token first (login)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"vijay@gmail.com","password":"admin123"}'

# Test teachers endpoint (use token from above)
curl http://localhost:5000/api/teachers \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 3. Check Frontend Pages
All these should now load data:
- ✅ Dashboard - Shows stats and charts
- ✅ Students - Shows student list
- ✅ Teachers - Shows teacher list (was failing)
- ✅ Exams - Shows exam list (was failing)
- ✅ Timetable - Shows schedule (was failing)
- ✅ Attendance - Shows attendance records
- ✅ Grades - Shows marks

---

## Database Structure After Seeding

### Collections Created:
```javascript
// schools
{
  _id: ObjectId("..."),
  name: "Springfield High School",
  code: "SHS2024",
  subscription: { plan: "pro", isActive: true }
}

// users (all have schoolId now)
{
  _id: ObjectId("..."),
  name: "Vijay Admin",
  email: "vijay@gmail.com",
  role: "Admin",
  schoolId: ObjectId("...")  // ← Links to school
}

// students (all have schoolId)
{
  _id: ObjectId("..."),
  schoolId: ObjectId("..."),  // ← Links to school
  name: "Alice Smith",
  rollNo: "CS2024-100",
  studentClass: "10",
  section: "A"
}

// timetables (all have schoolId)
{
  _id: ObjectId("..."),
  schoolId: ObjectId("..."),  // ← Links to school
  studentClass: "10",
  section: "A",
  day: "Monday",
  timeSlot: "09:00-10:00",
  subject: "Mathematics"
}
```

---

## Common Issues

### Issue 1: "User not associated with any school"
**Cause**: User account doesn't have `schoolId`
**Fix**: Reseed database (steps above)

### Issue 2: "Failed to load teachers/exams/timetable"
**Cause**: Old data without `schoolId`
**Fix**: Reseed database (steps above)

### Issue 3: Backend won't start
**Cause**: TypeScript compilation error
**Fix**: Already fixed in `Result.ts` - restart backend

### Issue 4: MongoDB connection error
**Cause**: MongoDB not running
**Fix**: 
```bash
# Start MongoDB
mongod

# Or check if running
mongosh
```

---

## Alternative: Manual Database Update (Advanced)

If you want to keep existing data, manually add schoolId:

```javascript
// Connect to MongoDB
mongosh Education

// Create a school
const schoolId = ObjectId()
db.schools.insertOne({
  _id: schoolId,
  name: "My School",
  code: "SCH001",
  subscription: { plan: "pro", isActive: true },
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})

// Update all users
db.users.updateMany({}, { $set: { schoolId: schoolId } })

// Update all students
db.students.updateMany({}, { $set: { schoolId: schoolId } })

// Update all attendance
db.attendances.updateMany({}, { $set: { schoolId: schoolId } })

// Update all marks
db.marks.updateMany({}, { $set: { schoolId: schoolId } })

// Update all timetables
db.timetables.updateMany({}, { $set: { schoolId: schoolId } })

exit
```

---

## Summary

✅ **Fixed**: Timetable routes now have `injectSchoolId` middleware
✅ **Fixed**: Timetable controller uses `schoolId` from request
✅ **Fixed**: TypeScript errors in Result model
✅ **Fixed**: Seed script creates proper multi-tenant data

**Action Required**: Reseed database to get proper multi-tenant structure

After reseeding, all pages will load data correctly! 🎉
