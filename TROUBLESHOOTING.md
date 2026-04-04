# EduFlow Troubleshooting Guide

## Common Issues and Solutions

### 1. Backend Won't Start - TypeScript Compilation Error

**Error:**
```
TSError: ⨯ Unable to compile TypeScript:
src/models/Mark.ts(35,3): error TS2349
```

**Solution:**
The Mark.ts model has been fixed. Make sure you have the latest code and restart:
```bash
cd backend
npm run dev
```

### 2. Frontend Can't Connect to Backend

**Error in browser console:**
```
net::ERR_CONNECTION_REFUSED http://localhost:5000/api/...
```

**Solutions:**

a) **Backend not running:**
```bash
# Check if backend is running
# You should see: [Server] EduFlow backend running on http://localhost:5000
cd backend
npm run dev
```

b) **Wrong API URL:**
Check `frontend/.env` exists and contains:
```env
VITE_API_URL=http://localhost:5000/api
```

c) **Restart frontend after creating .env:**
```bash
cd frontend
npm run dev
```

### 3. MongoDB Connection Failed

**Error:**
```
[DB] Connection failed: connect ECONNREFUSED 127.0.0.1:27017
```

**Solutions:**

a) **MongoDB not running:**

Windows:
```bash
net start MongoDB
```

Mac/Linux:
```bash
brew services start mongodb-community
# or
mongod --config /usr/local/etc/mongod.conf
```

b) **Verify MongoDB is accessible:**
```bash
mongosh
# Should connect successfully
```

c) **Check MONGO_URI in backend/.env:**
```env
MONGO_URI=mongodb://127.0.0.1:27017/Education
```

### 4. Login Redirects to Login Page (Infinite Loop)

**Cause:** Token expired or invalid

**Solution:**
Clear localStorage and try again:
```javascript
// In browser console:
localStorage.clear();
// Then refresh and login again
```

### 5. "Not authorized, no token" Error

**Cause:** Token not being sent with requests

**Solutions:**

a) **Check token exists:**
```javascript
// In browser console:
console.log(localStorage.getItem('token'));
```

b) **Re-login:**
- Logout and login again
- Token should be automatically attached to all API requests

### 6. Home Page Redirects to Login

**Cause:** Index page was trying to fetch authenticated data

**Solution:** This has been fixed. The home page (`/`) is now public and doesn't require authentication.

### 7. Can't Create/Edit/Delete Students as Teacher

**Expected behavior:** Only Admin users can create, edit, or delete students.

**Solution:**
- Login as Admin: `vijay@gmail.com` / `admin123`
- Teachers can only view students and manage attendance/grades

### 8. Database is Empty After Seeding

**Solution:**
Make sure you're using the correct database name:

```bash
cd backend
npx ts-node src/scripts/seed.ts
```

Verify data was created:
```bash
mongosh
use Education
db.users.find()
db.students.find()
```

### 9. CORS Error

**Error:**
```
Access to XMLHttpRequest at 'http://localhost:5000/api/...' from origin 'http://localhost:8080' has been blocked by CORS policy
```

**Solution:**
Check `backend/.env` has:
```env
FRONTEND_URL=http://localhost:8080
```

Restart backend after changing .env.

### 10. Port Already in Use

**Error:**
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Solutions:**

a) **Kill the process using the port:**

Windows:
```bash
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

Mac/Linux:
```bash
lsof -ti:5000 | xargs kill -9
```

b) **Use a different port:**
Change `PORT` in `backend/.env` to something else (e.g., 5001)

## Verification Checklist

Before reporting an issue, verify:

- [ ] MongoDB is running (`mongosh` connects successfully)
- [ ] Backend is running on port 5000
- [ ] Frontend is running on port 8080
- [ ] `backend/.env` exists with correct values
- [ ] `frontend/.env` exists with `VITE_API_URL=http://localhost:5000/api`
- [ ] Database has been seeded (`npx ts-node src/scripts/seed.ts`)
- [ ] No TypeScript compilation errors
- [ ] Browser console shows no CORS errors
- [ ] Token exists in localStorage (if logged in)

## Getting Help

If you're still experiencing issues:

1. Check the browser console for errors (F12 → Console tab)
2. Check the backend terminal for error messages
3. Verify all environment variables are set correctly
4. Try clearing localStorage and cookies
5. Try a different browser
6. Restart both servers

## Quick Reset

To start fresh:

```bash
# 1. Stop all servers (Ctrl+C)

# 2. Clear and reseed database
cd backend
npx ts-node src/scripts/reset-db.ts
npx ts-node src/scripts/seed.ts

# 3. Clear browser data
# In browser console:
localStorage.clear();

# 4. Restart servers
cd ..
npm run dev

# 5. Open http://localhost:8080 and login
```
