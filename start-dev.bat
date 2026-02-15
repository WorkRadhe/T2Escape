@echo off
REM Ticket2Escape - Start backend and frontend in separate windows
set ROOT=%~dp0
if "%ROOT:~-1%"=="\" set ROOT=%ROOT:~0,-1%

echo Starting Backend (FastAPI)...
start "Ticket2Escape Backend" cmd /k "cd /d "%ROOT%\backend" && ticketEnvironment\Scripts\python.exe -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

timeout /t 2 /nobreak >nul

echo Freeing port 3000 if in use...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000" ^| findstr "LISTENING"') do taskkill /F /PID %%a 2>nul
timeout /t 1 /nobreak >nul

echo Starting Frontend (Next.js)...
start "Ticket2Escape Frontend" cmd /k "cd /d "%ROOT%\frontend" && npm run dev"

echo.
echo Backend: http://localhost:8000
echo Frontend: http://localhost:3000
echo.
echo Close the Backend and Frontend windows to stop.
pause
