Write-Host "🚀 Starting Backend Server..." -ForegroundColor Yellow

# Check if in correct directory
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Not in backend directory. Changing to backend..." -ForegroundColor Red
    cd backend
}

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies first..." -ForegroundColor Yellow
    npm install
}

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "⚠️  No .env file found!" -ForegroundColor Red
    Write-Host "Creating .env from .env.example..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "📝 Please edit backend/.env and add your API keys before starting!" -ForegroundColor Cyan
    exit 1
}

# Start the server
Write-Host "✅ Starting backend server on port 3001..." -ForegroundColor Green
npm run dev
