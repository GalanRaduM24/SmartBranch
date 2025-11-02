# Multi-Agent Setup Script

Write-Host "🚀 Setting up Multi-Agent Backend..." -ForegroundColor Yellow

# Check if Node.js is installed
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js is not installed. Please install Node.js first." -ForegroundColor Red
    exit 1
}

Write-Host "✓ Node.js version: $(node --version)" -ForegroundColor Green

# Navigate to backend directory
cd backend

# Install dependencies
Write-Host "`n📦 Installing backend dependencies..." -ForegroundColor Yellow
npm install

# Create .env if it doesn't exist
if (-not (Test-Path ".env")) {
    Write-Host "`n📝 Creating .env file..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "⚠️  Please edit backend/.env and add your API keys:" -ForegroundColor Cyan
    Write-Host "   - OPENAI_API_KEY" -ForegroundColor Cyan
    Write-Host "   - AWS_ACCESS_KEY_ID" -ForegroundColor Cyan
    Write-Host "   - AWS_SECRET_ACCESS_KEY" -ForegroundColor Cyan
} else {
    Write-Host "✓ .env file already exists" -ForegroundColor Green
}

# Go back and setup frontend env
cd ..
cd frontend

if (-not (Test-Path ".env")) {
    Write-Host "`n📝 Creating frontend .env file..." -ForegroundColor Yellow
    @"
REACT_APP_BACKEND_URL=http://localhost:3001
"@ | Out-File -FilePath ".env" -Encoding utf8
    Write-Host "✓ Created frontend/.env" -ForegroundColor Green
} else {
    Write-Host "✓ frontend/.env already exists" -ForegroundColor Green
}

cd ..

Write-Host "`n✅ Setup complete!" -ForegroundColor Green
Write-Host "`nNext steps:" -ForegroundColor Yellow
Write-Host "1. Edit backend/.env with your API keys" -ForegroundColor White
Write-Host "2. Start MCP server (Docker): docker run -p 8000:8000 raiffeisen-mcp" -ForegroundColor White
Write-Host "3. Start backend: cd backend && npm run dev" -ForegroundColor White
Write-Host "4. Start frontend: cd frontend && npm start" -ForegroundColor White
Write-Host "`n🎉 Then visit http://localhost:3000 and start chatting!" -ForegroundColor Green
