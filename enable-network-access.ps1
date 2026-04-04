# EduFlow Network Access Setup Script
# Run this as Administrator to allow network access

Write-Host "🔧 EduFlow Network Access Setup" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "❌ ERROR: This script must be run as Administrator!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Right-click PowerShell and select 'Run as Administrator'" -ForegroundColor Yellow
    Write-Host "Then run this script again." -ForegroundColor Yellow
    Write-Host ""
    pause
    exit 1
}

Write-Host "✅ Running as Administrator" -ForegroundColor Green
Write-Host ""

# Get local IP address
Write-Host "📡 Detecting your IP address..." -ForegroundColor Cyan
$ipAddress = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.InterfaceAlias -notlike "*Loopback*" -and $_.IPAddress -notlike "169.254.*"} | Select-Object -First 1).IPAddress

if ($ipAddress) {
    Write-Host "✅ Your IP Address: $ipAddress" -ForegroundColor Green
} else {
    Write-Host "⚠️  Could not detect IP address automatically" -ForegroundColor Yellow
    $ipAddress = Read-Host "Please enter your IP address manually"
}

Write-Host ""

# Add firewall rules
Write-Host "🔥 Adding Windows Firewall rules..." -ForegroundColor Cyan

try {
    # Remove existing rules if they exist
    Remove-NetFirewallRule -DisplayName "EduFlow Backend" -ErrorAction SilentlyContinue
    Remove-NetFirewallRule -DisplayName "EduFlow Frontend" -ErrorAction SilentlyContinue
    
    # Add new rules
    New-NetFirewallRule -DisplayName "EduFlow Backend" -Direction Inbound -Protocol TCP -LocalPort 5000 -Action Allow | Out-Null
    Write-Host "  ✅ Port 5000 (Backend) - Allowed" -ForegroundColor Green
    
    New-NetFirewallRule -DisplayName "EduFlow Frontend" -Direction Inbound -Protocol TCP -LocalPort 8080 -Action Allow | Out-Null
    Write-Host "  ✅ Port 8080 (Frontend) - Allowed" -ForegroundColor Green
    
    Write-Host ""
    Write-Host "✅ Firewall rules added successfully!" -ForegroundColor Green
} catch {
    Write-Host "❌ Error adding firewall rules: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Try adding rules manually:" -ForegroundColor Yellow
    Write-Host "  netsh advfirewall firewall add rule name=`"EduFlow Backend`" dir=in action=allow protocol=TCP localport=5000" -ForegroundColor Gray
    Write-Host "  netsh advfirewall firewall add rule name=`"EduFlow Frontend`" dir=in action=allow protocol=TCP localport=8080" -ForegroundColor Gray
}

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "🎉 Setup Complete!" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📱 Access EduFlow from other devices:" -ForegroundColor Cyan
Write-Host "   http://$ipAddress:8080" -ForegroundColor White
Write-Host ""
Write-Host "🔐 Login Credentials:" -ForegroundColor Cyan
Write-Host "   Admin:   vijay@gmail.com / password123" -ForegroundColor White
Write-Host "   Teacher: sumit@gmail.com / password123" -ForegroundColor White
Write-Host "   Student: alice@student.com / password123" -ForegroundColor White
Write-Host ""
Write-Host "⚠️  IMPORTANT: Make sure both servers are running!" -ForegroundColor Yellow
Write-Host "   Backend:  cd backend && npm run dev" -ForegroundColor Gray
Write-Host "   Frontend: cd frontend && npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "📚 For more help, see: NETWORK_ACCESS_GUIDE.md" -ForegroundColor Cyan
Write-Host ""

pause
