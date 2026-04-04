# 🔧 Troubleshooting Guide

## ❌ Common Issues & Solutions

### Issue 1: "Failed to load data" on all pages

**Symptoms:**
- All pages show "Failed to load data"
- Dashboard shows no statistics
- Students, Teachers, Exams pages are empty

**Cause:**
- JWT token in browser is invalid or expired
- User ID in token doesn't exist in database (after reseeding)

**Solution:**
```
1. Logout from the application
2. Login again with valid credentials
```

**Quick Fix:**
```javascript
// Open browser console (F12) and run:
localStorage.clear();
location.reload();
// Then login again
```

---

### Issue 2: "User not found" error

**Symptoms:**
- Error message: "User not found"
- Cannot add students, teachers, or any data
- API requests return 404

**Cause:**
- Old JWT token contains user ID that no longer exists
- Database was reseeded but browser still has old token

**Solution:**
1. **Logout and Login:**
   - Click profile icon (top right)
   - Click "Logout"
   - Login with: `vijay@gmail.com` / `password123`

2. **Clear Browser Storage:**
   - Press `F12` (Developer Tools)
   - Go to "Application" tab
   - Click "Local Storage" → "http://localhost:8080"
   - Delete `token` entry
   - Refresh page
   - Login again

3. **Clear All Site Data:**
   - Press `F12`
   - Go to "Application" tab
   - Click "Clear site data"
   - Refresh page
   - Login again

---

### Issue 3: "Not authorized" or "Token failed"

**Symptoms:**
- Error: "Not authorized, token failed"
- Redirected to login page
- Cannot access any protected routes

**Cause:**
- JWT token expired (24 hour expiry)
- Invalid token format
- Token was manually modified

**Solution:**
```
1. Logout
2. Login again
3. Token will be regenerated
```

---

### Issue 4: "School access required"

**Symptoms:**
- Error: "School access required"
- Cannot access any data
- User is authenticated but cannot see content

**Cause:**
- User account has no `schoolId` assigned
- User role is not SuperAdmin but has no school

**Solution:**
```bash
# Check user in database
mongosh Education
db.users.find({ email: "vijay@gmail.com" })

# If schoolId is missing, reseed database:
cd backend
npx ts-node src/scripts/seed-all-roles.ts
```

---

### Issue 5: Backend not connecting to MongoDB

**Symptoms:**
- Backend starts but shows: "Skipping database connection"
- API returns: "Database connection error"

**Cause:**
- MongoDB is not running
- Wrong connection string in .env

**Solution:**
```bash
# 1. Check if MongoDB is running
# Windows: Check Services or Task Manager
# Mac/Linux: ps aux | grep mongod

# 2. Start MongoDB
# Windows: Start MongoDB service
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod

# 3. Verify connection string in backend/.env
MONGO_URI=mongodb://127.0.0.1:27017/Education
```

---

### Issue 6: CORS errors in browser console

**Symptoms:**
- Console error: "CORS policy blocked"
- API requests fail with CORS error
- Network tab shows failed requests

**Cause:**
- Frontend URL not in backend CORS whitelist
- Backend not running
- Wrong API URL in frontend

**Solution:**
```typescript
// backend/src/index.ts - Check CORS config
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:8080',  // ← Make sure this is included
  ],
  credentials: true,
}));
```

---

### Issue 7: "Cannot read property 'schoolId' of undefined"

**Symptoms:**
- Backend crashes with this error
- Routes return 500 error

**Cause:**
- Route missing `protect` middleware
- Route missing `injectSchoolId` middleware

**Solution:**
```typescript
// Check route definition
router.use(protect);           // ← Must be first
router.use(injectSchoolId);    // ← Must be second
router.get('/', getStudents);  // ← Then controller
```

---

### Issue 8: Data from wrong school showing up

**Symptoms:**
- Seeing data from another school
- Multi-tenant isolation not working

**Cause:**
- Controller not filtering by `schoolId`
- Missing `schoolId` in query

**Solution:**
```typescript
// Controller must use schoolId
const students = await Student.find({ 
  schoolId: req.schoolId,  // ← Must include this
  isArchived: false 
});
```

---

## 🔄 After Reseeding Database

**IMPORTANT:** Every time you reseed the database, you MUST:

1. **Logout from all browser sessions**
2. **Clear browser localStorage**
3. **Login again with new credentials**

**Why?** Because reseeding creates new user IDs, making old JWT tokens invalid.

**Quick Script:**
```javascript
// Run in browser console after reseeding
localStorage.clear();
sessionStorage.clear();
location.href = '/login';
```

---

## 🧪 Testing Checklist

After reseeding, test in this order:

1. ✅ **Clear browser storage**
   ```javascript
   localStorage.clear();
   ```

2. ✅ **Login with admin**
   ```
   Email: vijay@gmail.com
   Password: password123
   ```

3. ✅ **Check dashboard loads**
   - Should see 4 stat cards
   - Should see 4 charts
   - No "Failed to load" errors

4. ✅ **Check students page**
   - Should see 10 students
   - Can click "Add Student"
   - No "User not found" errors

5. ✅ **Test CRUD operations**
   - Add a student
   - Edit a student
   - Delete a student

6. ✅ **Test other roles**
   - Logout
   - Login as teacher: `sumit@gmail.com`
   - Verify different permissions

---

## 🚨 Emergency Reset

If everything is broken and nothing works:

```bash
# 1. Stop all servers (Ctrl+C)

# 2. Clear database
mongosh Education --eval "db.dropDatabase()"

# 3. Reseed database
cd backend
npx ts-node src/scripts/seed-all-roles.ts

# 4. Restart backend
npm run dev

# 5. In browser:
# - Press F12
# - Console tab
# - Run: localStorage.clear()
# - Close browser completely
# - Reopen browser
# - Go to http://localhost:8080
# - Login: vijay@gmail.com / password123
```

---

## 📞 Still Having Issues?

Check these in order:

1. ✅ MongoDB is running
2. ✅ Backend is running (http://localhost:5000/api/health)
3. ✅ Frontend is running (http://localhost:8080)
4. ✅ Browser localStorage is cleared
5. ✅ Logged out and logged in again
6. ✅ Using correct credentials
7. ✅ No console errors in browser (F12)
8. ✅ No errors in backend terminal

---

## 🔍 Debug Commands

### Check if backend is running:
```bash
curl http://localhost:5000/api/health
```

### Check database connection:
```bash
mongosh Education --eval "db.stats()"
```

### Check if users exist:
```bash
mongosh Education --eval "db.users.find().pretty()"
```

### Check JWT token in browser:
```javascript
// Run in browser console
const token = localStorage.getItem('token');
console.log('Token:', token);
console.log('Decoded:', JSON.parse(atob(token.split('.')[1])));
```

### Test API directly:
```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"vijay@gmail.com","password":"password123"}'

# Copy token from response, then:
curl http://localhost:5000/api/students \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 💡 Pro Tips

1. **Always logout after reseeding database**
2. **Use Incognito/Private mode for testing different roles**
3. **Keep Developer Tools open (F12) to see errors**
4. **Check Network tab to see API responses**
5. **Use different browsers for different roles simultaneously**

---

**Most issues are solved by: Logout → Clear Storage → Login Again** 🔄
