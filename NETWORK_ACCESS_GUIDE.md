# 🌐 Network Access Guide - Access EduFlow from Other Devices

## 📱 Access from Phone, Tablet, or Another Computer

This guide shows you how to access your EduFlow application from other devices on the same network (WiFi/LAN).

---

## ✅ What I've Already Configured

I've updated the following files to enable network access:

1. **backend/.env** - Added network URL for CORS
2. **frontend/.env** - Changed API URL to use network IP
3. **backend/src/index.ts** - Updated CORS to allow network requests

---

## 🚀 Quick Setup

### Step 1: Find Your Machine's IP Address

**Windows:**
```bash
ipconfig
```
Look for "IPv4 Address" under your active network adapter (WiFi or Ethernet).
Example: `10.89.57.209`

**Mac/Linux:**
```bash
ifconfig
# or
ip addr show
```

### Step 2: Update Configuration Files

I've already set your IP to `10.89.57.209`. If your IP is different, update these files:

**backend/.env:**
```env
FRONTEND_NETWORK_URL=http://YOUR_IP:8080
```

**frontend/.env:**
```env
VITE_API_URL=http://YOUR_IP:5000/api
```

### Step 3: Restart Servers

**Backend:**
```bash
# Stop: Ctrl+C
# Start:
cd backend
npm run dev
```

**Frontend:**
```bash
# Stop: Ctrl+C
# Start:
cd frontend
npm run dev
```

### Step 4: Access from Other Device

On your phone/tablet/other computer, open browser and go to:
```
http://10.89.57.209:8080
```
(Replace with your actual IP address)

---

## 🔐 Login Credentials

Use the same credentials on any device:

| Role | Email | Password |
|------|-------|----------|
| Admin | vijay@gmail.com | password123 |
| Teacher | sumit@gmail.com | password123 |
| Student | alice@student.com | password123 |
| Parent | john@parent.com | password123 |

---

## 🔧 Troubleshooting

### Issue 1: "Cannot connect" or "Network error"

**Cause:** Firewall blocking the ports

**Solution (Windows):**
```powershell
# Run as Administrator
# Allow port 5000 (Backend)
netsh advfirewall firewall add rule name="EduFlow Backend" dir=in action=allow protocol=TCP localport=5000

# Allow port 8080 (Frontend)
netsh advfirewall firewall add rule name="EduFlow Frontend" dir=in action=allow protocol=TCP localport=8080
```

**Solution (Mac):**
```bash
# System Preferences → Security & Privacy → Firewall
# Click "Firewall Options"
# Add Node.js and allow incoming connections
```

**Solution (Linux):**
```bash
# UFW
sudo ufw allow 5000/tcp
sudo ufw allow 8080/tcp

# iptables
sudo iptables -A INPUT -p tcp --dport 5000 -j ACCEPT
sudo iptables -A INPUT -p tcp --dport 8080 -j ACCEPT
```

---

### Issue 2: "Login failed" or "Invalid credentials"

**Cause:** Frontend trying to connect to wrong backend URL

**Solution:**
1. Check frontend/.env has correct IP:
   ```env
   VITE_API_URL=http://10.89.57.209:5000/api
   ```

2. Restart frontend:
   ```bash
   cd frontend
   npm run dev
   ```

3. Clear browser cache on the device:
   - Press F12 (or long-press reload button on mobile)
   - Select "Empty Cache and Hard Reload"

---

### Issue 3: "CORS error" in browser console

**Cause:** Backend not allowing requests from network IP

**Solution:**
1. Check backend/.env has network URL:
   ```env
   FRONTEND_NETWORK_URL=http://10.89.57.209:8080
   ```

2. Check backend/src/index.ts CORS config includes:
   ```typescript
   origin: [
     'http://localhost:8080',
     process.env.FRONTEND_NETWORK_URL || '',
   ]
   ```

3. Restart backend:
   ```bash
   cd backend
   npm run dev
   ```

---

### Issue 4: Works on localhost but not on network IP

**Cause:** Need to use network IP consistently

**Solution:**
Even on your development machine, use the network IP:
```
http://10.89.57.209:8080
```
Instead of:
```
http://localhost:8080
```

This ensures the same API URL is used everywhere.

---

## 📱 Mobile Testing Tips

### iOS (iPhone/iPad)
1. Connect to same WiFi as your computer
2. Open Safari
3. Go to: `http://10.89.57.209:8080`
4. Add to Home Screen for app-like experience:
   - Tap Share button
   - Tap "Add to Home Screen"
   - Name it "EduFlow"

### Android
1. Connect to same WiFi as your computer
2. Open Chrome
3. Go to: `http://10.89.57.209:8080`
4. Add to Home Screen:
   - Tap menu (⋮)
   - Tap "Add to Home screen"
   - Name it "EduFlow"

---

## 🔄 Switching Between Local and Network Access

### For Local Development Only (localhost)

**frontend/.env:**
```env
VITE_API_URL=http://localhost:5000/api
```

**Access:**
```
http://localhost:8080
```

### For Network Access (other devices)

**frontend/.env:**
```env
VITE_API_URL=http://10.89.57.209:5000/api
```

**Access:**
```
http://10.89.57.209:8080
```

**Note:** You need to restart frontend after changing .env file!

---

## 🌐 Production Deployment

For production, you would:

1. **Deploy Backend:**
   - Use a cloud service (AWS, Heroku, DigitalOcean)
   - Get a domain name (e.g., api.eduflow.com)
   - Use HTTPS (SSL certificate)

2. **Deploy Frontend:**
   - Build: `npm run build`
   - Deploy to Netlify, Vercel, or AWS S3
   - Get a domain (e.g., eduflow.com)

3. **Update Configuration:**
   ```env
   # Production frontend/.env
   VITE_API_URL=https://api.eduflow.com/api
   
   # Production backend/.env
   FRONTEND_URL=https://eduflow.com
   ```

---

## 🔒 Security Notes

### Current Setup (Development)
- ✅ JWT authentication
- ✅ Password hashing
- ✅ CORS protection
- ⚠️ HTTP (not HTTPS)
- ⚠️ Exposed on local network

### For Production
- ✅ Use HTTPS (SSL/TLS)
- ✅ Use environment variables
- ✅ Use strong JWT secret
- ✅ Add rate limiting
- ✅ Add request validation
- ✅ Use secure headers
- ✅ Enable HTTPS-only cookies

---

## 📊 Network Architecture

```
┌─────────────────────────────────────────────────────┐
│  Your Computer (10.89.57.209)                       │
│                                                      │
│  ┌──────────────────┐      ┌──────────────────┐   │
│  │   Frontend       │      │   Backend        │   │
│  │   Port: 8080     │◄────►│   Port: 5000     │   │
│  │   Vite Dev       │      │   Express API    │   │
│  └──────────────────┘      └──────────────────┘   │
│           ▲                          │              │
│           │                          ▼              │
│           │                  ┌──────────────────┐  │
│           │                  │   MongoDB        │  │
│           │                  │   Port: 27017    │  │
│           │                  └──────────────────┘  │
└───────────┼──────────────────────────────────────┘
            │
            │ WiFi/LAN
            │
    ┌───────┴────────┐
    │                │
┌───▼────┐      ┌───▼────┐
│ Phone  │      │ Tablet │
│ Safari │      │ Chrome │
└────────┘      └────────┘
```

---

## ✅ Verification Checklist

Before accessing from another device:

- [ ] Backend is running (`npm run dev` in backend folder)
- [ ] Frontend is running (`npm run dev` in frontend folder)
- [ ] Backend shows: `[Server] EduFlow backend running on http://localhost:5000`
- [ ] Frontend shows: `Network: http://10.89.57.209:8080/`
- [ ] Firewall allows ports 5000 and 8080
- [ ] Both devices on same WiFi/network
- [ ] frontend/.env has correct IP address
- [ ] backend/.env has correct network URL

---

## 🧪 Test Connection

### From Your Computer
```bash
# Test backend
curl http://10.89.57.209:5000/api/health

# Should return:
# {"message":"EduFlow server is running.","database":"connected","timestamp":"..."}
```

### From Other Device
Open browser and go to:
```
http://10.89.57.209:5000/api/health
```

You should see JSON response with server status.

If this works, then go to:
```
http://10.89.57.209:8080
```

---

## 💡 Pro Tips

1. **Use QR Code:** Generate a QR code for `http://10.89.57.209:8080` and scan with phone
2. **Bookmark:** Save the URL on mobile devices for quick access
3. **Keep Computer Awake:** Prevent sleep mode while testing on other devices
4. **Check IP Changes:** Your IP might change after router restart
5. **Use Static IP:** Configure static IP in router settings for consistency

---

## 🆘 Still Not Working?

Run this diagnostic:

```bash
# 1. Check if backend is accessible
curl http://10.89.57.209:5000/api/health

# 2. Check if frontend is accessible
curl http://10.89.57.209:8080

# 3. Check firewall status (Windows)
netsh advfirewall show allprofiles

# 4. Check what's listening on ports
netstat -an | findstr "5000 8080"
```

If all else fails:
1. Restart both servers
2. Restart your router
3. Try a different device
4. Check antivirus/firewall settings

---

**Your EduFlow is now accessible from any device on your network!** 📱💻🖥️
