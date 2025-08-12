@echo off
echo ========================================
echo   Where is My Train - Full Stack Setup
echo ========================================
echo.

echo Installing Backend Dependencies...
echo.
cd backend
call npm install

echo.
echo Setting up environment variables...
echo.
if not exist .env (
    copy .env.example .env
    echo .env file created. Please edit it with your configuration.
    echo.
)

echo.
echo Starting MongoDB (Make sure MongoDB is installed and running)
echo.
echo You can start MongoDB with: mongod
echo.
pause

echo.
echo Seeding the database with sample data...
echo.
call npm run seed

echo.
echo Backend setup complete!
echo.

cd ..

echo Installing Frontend Dependencies...
echo.
call npm install

echo.
echo Frontend setup complete!
echo.

echo ========================================
echo           Setup Complete!
echo ========================================
echo.
echo To start the application:
echo.
echo 1. Start Backend:  cd backend && npm run dev
echo 2. Start Frontend: npm start
echo.
echo The backend will run on: http://localhost:5000
echo The frontend will run on: http://localhost:3000
echo.

echo Starting both servers...
echo.

start "Backend Server" cmd /k "cd backend && npm run dev"
timeout /t 3 /nobreak > nul
start "Frontend Server" cmd /k "npm start"

echo.
echo Both servers are starting in separate windows!
echo.
pause
