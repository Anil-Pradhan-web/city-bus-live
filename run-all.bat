@echo off
echo Starting City-Bus Live Application...
echo.

:: Get the current directory
set "ROOT_DIR=%cd%"

:: Start Backend (Django)
echo Starting Django Backend...
start "Django Backend" cmd /k "cd transport_backend && echo Django Backend Running on http://127.0.0.1:8000 && python manage.py runserver"

:: Wait a few seconds for backend to initialize
timeout /t 3 /nobreak >nul

:: Start Frontend (React + Vite)
echo Starting React Frontend...
start "React Frontend" cmd /k "cd transport-frontend && echo React Frontend Running on http://localhost:5173 && npm run dev"

echo.
echo Both servers are starting in separate windows!
echo Frontend: http://localhost:5173
echo Backend: http://127.0.0.1:8000
echo.
echo Press Ctrl+C in the respective windows to stop the servers.
pause
