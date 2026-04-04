# 🚀 Quick Start - Network Access

## ✅ I've Already Configured Everything!

Your EduFlow is now set up to work on your network with IP: **10.89.57.209**

---

## 🔥 Step 1: Allow Firewall Access (Windows)

**Option A: Run PowerShell Script (Easiest)**
1. Right-click on `enable-network-access.ps1`
2. Select "Run with PowerShell"
3. Click "Yes" when asked for Administrator permission

**Option B: Manual Command**
Open PowerShell as Administrator and run:
```powershell
netsh advfirewall firewall add rule name="EduFlow Backend" dir=in action=allow protocol=TCP localport=5000
netsh advfirewall firewall add rule name="EduFlow Frontend" dir=in action=allow protocol=TCP localport=8080
```

---

## 🖥️ Step 2: Restart Frontend

The frontend needs to restart to use the new network IP:

```bash
# Stop frontend (Ctrl+C if running)

# Start frontend
cd frontend
npm run dev
```

You should see:
```
➜  Local:   http://localhost:8080/
➜  Network: http://10.89.57.209:8080/
```

---

## 📱 Step 3: Access from Other Device

On your phone, tablet, or another computer:

1. **Connect to the same WiFi** as your development computer
2. **Open browser** (Chrome, Safari, etc.)
3. **Go to:** `http://10.89.57.209:8080`
4. **Login with:**
   - Email: `vijay@gmail.com`
   - Password: `password123`

---

## ✅ That's It!

You should now be able to:
- ✅ See the login page
- ✅ Login successfully
- ✅ Access all features
- ✅ Add students, mark attendance, etc.

---

## 🐛 Troubleshooting

### "Cannot connect" or "Site can't be reached"

**Check 1: Are both servers running?**
```bash
# Backend should show:
[Server] EduFlow backend running on http://localhost:5000

# Frontend should show:
➜  Network: http://10.89.57.209:8080/
```

**Check 2: Is firewall allowing connections?**
Run the PowerShell script: `enable-network-access.ps1`

**Check 3: Are you on the same WiFi?**
Both devices must be on the same network.

---

### "Login failed" or "Invalid credentials"

**Solution 1: Clear browser cache**
On the mobile device:
- Long-press the reload button
- Select "Empty Cache and Hard Reload"

**Solution 2: Try in Incognito/Private mode**
This ensures no old cached data.

**Solution 3: Check backend is accessible**
On the mobile device, go to:
```
http://10.89.57.209:5000/api/health
```
You should see JSON response. If not, firewall is blocking.

---

### "CORS error" in console

**Solution:** Restart backend
```bash
cd backend
# Stop with Ctrl+C
npm run dev
```

---

## 📞 Need More Help?

See the complete guide: **NETWORK_ACCESS_GUIDE.md**

---

## 🔐 All Login Credentials

| Role | Email | Password |
|------|-------|----------|
| SuperAdmin | superadmin@eduflow.com | password123 |
| Admin (Springfield) | vijay@gmail.com | password123 |
| Admin (Riverside) | sarah@gmail.com | password123 |
| Teacher (Springfield) | sumit@gmail.com | password123 |
| Teacher (Riverside) | mike@gmail.com | password123 |
| Student | alice@student.com | password123 |
| Parent | john@parent.com | password123 |

---

**Your EduFlow is ready for network access!** 🎉
