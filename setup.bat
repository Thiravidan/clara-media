@echo off
REM ============================================================
REM  Clara-media - PERN Stack Setup Script (Windows)
REM ============================================================
setlocal ENABLEDELAYEDEXPANSION

echo.
echo ============================================================
echo   Clara-media PERN Stack - Automated Setup
echo ============================================================
echo.

REM ---- Prerequisite checks --------------------------------------------------
where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed. Install from https://nodejs.org and retry.
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm is not available on PATH.
  exit /b 1
)

where psql >nul 2>nul
if errorlevel 1 (
  echo [WARN] psql not found on PATH. Make sure PostgreSQL is installed and running.
  echo        Download: https://www.postgresql.org/download/windows/
) else (
  echo [OK] PostgreSQL CLI detected.
)

set "ROOT=%~dp0"
cd /d "%ROOT%"

REM ---- Folder structure -----------------------------------------------------
echo.
echo [1/8] Creating folder structure...

for %%D in (
  backend
  backend\src
  backend\src\config
  backend\src\controllers
  backend\src\routes
  backend\src\middleware
  backend\src\services
  backend\src\repositories
  backend\src\models
  backend\src\validators
  backend\src\utils
  backend\src\sockets
  backend\prisma
  backend\migrations
  backend\seeders
  backend\uploads
  frontend
  frontend\src
  frontend\src\api
  frontend\src\hooks
  frontend\src\context
  frontend\src\pages
  frontend\src\layouts
  frontend\src\components
  frontend\src\features
  frontend\src\store
  frontend\src\services
  frontend\src\utils
  frontend\src\routes
  database
) do (
  if not exist "%%D" mkdir "%%D"
)

REM ---- Backend .env ---------------------------------------------------------
echo [2/8] Writing backend .env...
if not exist "backend\.env" (
  > "backend\.env" echo NODE_ENV=development
  >> "backend\.env" echo PORT=5000
  >> "backend\.env" echo CLIENT_URL=http://localhost:5173
  >> "backend\.env" echo DATABASE_URL=postgresql://postgres:postgres@localhost:5432/clara_media?schema=public
  >> "backend\.env" echo JWT_ACCESS_SECRET=change_me_access_secret
  >> "backend\.env" echo JWT_REFRESH_SECRET=change_me_refresh_secret
  >> "backend\.env" echo JWT_ACCESS_EXPIRES=15m
  >> "backend\.env" echo JWT_REFRESH_EXPIRES=7d
  >> "backend\.env" echo SMTP_HOST=smtp.ethereal.email
  >> "backend\.env" echo SMTP_PORT=587
  >> "backend\.env" echo SMTP_USER=
  >> "backend\.env" echo SMTP_PASS=
  >> "backend\.env" echo SMTP_FROM="Clara Media <noreply@clara.local>"
  >> "backend\.env" echo CLOUDINARY_CLOUD_NAME=
  >> "backend\.env" echo CLOUDINARY_API_KEY=
  >> "backend\.env" echo CLOUDINARY_API_SECRET=
)

REM ---- Frontend .env --------------------------------------------------------
echo [3/8] Writing frontend .env...
if not exist "frontend\.env" (
  > "frontend\.env" echo VITE_API_URL=http://localhost:5000/api
  >> "frontend\.env" echo VITE_SOCKET_URL=http://localhost:5000
)

REM ---- Backend install ------------------------------------------------------
echo.
echo [4/8] Installing backend dependencies (this can take a few minutes)...
pushd backend
if not exist package.json (
  call npm init -y >nul
)
call npm pkg set name=clara-media-backend version=1.0.0 main=src/app.js >nul
call npm pkg set scripts.dev="nodemon src/app.js" scripts.start="node src/app.js" scripts.seed="node seeders/seed.js" scripts."prisma:generate"="prisma generate" scripts."prisma:migrate"="prisma migrate dev --name init" scripts."prisma:studio"="prisma studio" >nul

call npm install express cors helmet morgan dotenv bcryptjs jsonwebtoken cookie-parser express-rate-limit express-validator zod multer cloudinary nodemailer socket.io @prisma/client
if errorlevel 1 ( echo [ERROR] Backend install failed. & popd & exit /b 1 )
call npm install --save-dev nodemon prisma
if errorlevel 1 ( echo [ERROR] Backend dev install failed. & popd & exit /b 1 )

echo [5/8] Generating Prisma client...
call npx prisma generate
popd

REM ---- Frontend install -----------------------------------------------------
echo.
echo [6/8] Installing frontend dependencies...
pushd frontend
if not exist package.json (
  call npm init -y >nul
)
call npm pkg set name=clara-media-frontend version=1.0.0 type=module >nul
call npm pkg set scripts.dev="vite" scripts.build="vite build" scripts.preview="vite preview" >nul

call npm install react react-dom react-router-dom axios @tanstack/react-query @reduxjs/toolkit react-redux react-hook-form zod @hookform/resolvers framer-motion socket.io-client react-hot-toast clsx
if errorlevel 1 ( echo [ERROR] Frontend runtime install failed. & popd & exit /b 1 )
call npm install --save-dev vite @vitejs/plugin-react tailwindcss postcss autoprefixer
if errorlevel 1 ( echo [ERROR] Frontend dev install failed. & popd & exit /b 1 )
popd

REM ---- Database create + migrate -------------------------------------------
echo.
echo [7/8] Creating PostgreSQL database 'clara_media' (ignored if exists)...
where psql >nul 2>nul
if not errorlevel 1 (
  psql -U postgres -h localhost -c "CREATE DATABASE clara_media;" 2>nul
  pushd backend
  echo Running Prisma migrations...
  call npx prisma migrate dev --name init
  if errorlevel 1 (
    echo [WARN] Prisma migrate failed. Check DATABASE_URL in backend\.env
  )
  popd
) else (
  echo [WARN] Skipping DB creation; psql not on PATH.
)

REM ---- Launch ---------------------------------------------------------------
echo.
echo [8/8] Starting backend and frontend...
start "Clara-media Backend"  cmd /k "cd /d %ROOT%backend && npm run dev"
start "Clara-media Frontend" cmd /k "cd /d %ROOT%frontend && npm run dev"

timeout /t 6 /nobreak >nul
start "" "http://localhost:5173"

echo.
echo ============================================================
echo   Setup complete!
echo     Frontend: http://localhost:5173
echo     Backend : http://localhost:5000/api/health
echo ============================================================
endlocal
