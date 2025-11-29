@echo off
echo Starting QualityCheck AI...

:: Start Backend
start "Django Backend" cmd /k "cd backend && ..\venv\Scripts\python manage.py runserver"

:: Start Celery Worker (Windows requires pool=solo)
start "Celery Worker" cmd /k "cd backend && ..\venv\Scripts\celery -A config worker -l info --pool=solo"

:: Start Frontend
start "React Frontend" cmd /k "cd frontend && npm run dev"

echo ===================================================
echo System started!
echo Frontend: http://localhost:5173
echo Backend: http://localhost:8000
echo ===================================================
pause
