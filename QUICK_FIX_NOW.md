# ⚡ Quick Fix - Run These Commands Now

## 🔴 Problem
Teachers, Exams, and Timetable pages show "Failed to load" errors.

## ✅ Solution (3 Commands)

### 1. Clear Database
```bash
mongosh Education --eval "db.dropDatabase()"
```

### 2. Reseed Database
```bash
cd backend
npx ts-node src/scripts/seed.ts
```

### 3. Restart Backend
```bash
# Stop current backend (Ctrl+C)
npm run dev
```

## ✅ Done!

Now refresh your browser and all pages will work:
- ✅ Teachers page loads
- ✅ Exams page loads  
- ✅ Timetable page loads
- ✅ All other pages work

---

## Login Credentials

**Email**: `vijay@gmail.com`  
**Password**: `admin123`

---

## What These Commands Do

1. **Drop Database** - Removes old data without `schoolId`
2. **Reseed** - Creates new data with proper multi-tenant structure
3. **Restart** - Applies all backend fixes

---

**That's it! Your EduFlow is now fully functional! 🎉**
