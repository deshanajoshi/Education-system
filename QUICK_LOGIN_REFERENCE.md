# 🔐 Quick Login Reference Card

## 🚀 Setup (One-Time)

```bash
# 1. Clear database
mongosh Education --eval "db.dropDatabase()"

# 2. Seed with all roles
cd backend
npx ts-node src/scripts/seed-all-roles.ts

# 3. Start backend
npm run dev

# 4. Start frontend (new terminal)
cd frontend
npm run dev

# 5. Open browser
# http://localhost:8080
```

---

## 🔑 Login Credentials

### All passwords: `password123`

| # | Role | Email | School |
|---|------|-------|--------|
| 1 | **SuperAdmin** | superadmin@eduflow.com | All Schools |
| 2 | **SchoolAdmin** | vijay@gmail.com | Springfield |
| 3 | **SchoolAdmin** | sarah@gmail.com | Riverside |
| 4 | **Teacher** | sumit@gmail.com | Springfield |
| 5 | **Teacher** | mike@gmail.com | Riverside |
| 6 | **Student** | alice@student.com | Springfield |
| 7 | **Parent** | john@parent.com | Springfield |

---

## 📋 Quick Access Matrix

| Can Do | Super | Admin | Teacher | Student | Parent |
|--------|-------|-------|---------|---------|--------|
| Manage Schools | ✅ | ❌ | ❌ | ❌ | ❌ |
| Add Students | ✅ | ✅ | ❌ | ❌ | ❌ |
| Add Teachers | ✅ | ✅ | ❌ | ❌ | ❌ |
| Mark Attendance | ✅ | ✅ | ✅ | ❌ | ❌ |
| Enter Grades | ✅ | ✅ | ✅ | ❌ | ❌ |
| View Own Data | N/A | N/A | N/A | ✅ | ✅ |

---

## 🎯 Test Each Role

### 1. SuperAdmin Test
```
Login: superadmin@eduflow.com
→ Go to Schools page
→ See both Springfield & Riverside
→ Can manage all schools
```

### 2. Admin Test
```
Login: vijay@gmail.com
→ Go to Students page
→ See 10 students
→ Can add/edit/delete
```

### 3. Teacher Test
```
Login: sumit@gmail.com
→ Go to Attendance page
→ Mark attendance
→ Cannot add students
```

### 4. Student Test
```
Login: alice@student.com
→ Go to Grades page
→ See only own grades
→ Read-only access
```

### 5. Parent Test
```
Login: john@parent.com
→ Go to Grades page
→ See child's grades (Alice)
→ Read-only access
```

---

## 🔄 Quick Switch

1. Click profile icon (top right)
2. Click "Logout"
3. Login with different email
4. Compare what you can see/do

---

## 💡 Remember

- All passwords: `password123`
- Springfield has data (10 students)
- Riverside has no students (test isolation)
- SuperAdmin sees everything
- Others see only their school

---

**Print this card and keep it handy for testing!** 📌
