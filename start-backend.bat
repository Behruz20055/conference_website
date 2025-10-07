@echo off
echo Starting Django Conference Backend Server...
echo.

REM Navigate to backend directory
cd /d "%~dp0backend"

REM Check if virtual environment exists
if exist "venv\Scripts\activate.bat" (
    echo Activating virtual environment...
    call venv\Scripts\activate.bat
) else (
    echo Virtual environment not found. Using global Python installation.
)

REM Check if Django is installed
python -c "import django" 2>nul
if errorlevel 1 (
    echo Django not found. Installing requirements...
    pip install -r requirements.txt
)

REM Check if manage.py exists
if not exist "manage.py" (
    echo Error: manage.py not found in backend directory!
    echo Please ensure you are in the correct directory.
    pause
    exit /b 1
)

REM Run migrations if needed
echo Checking for pending migrations...
python manage.py makemigrations
python manage.py migrate

REM Create superuser prompt (optional)
echo.
echo To create a superuser for admin access, run:
echo python manage.py createsuperuser
echo.

REM Start the development server
echo Starting Django development server...
echo Server will be available at: http://localhost:8000
echo Admin panel will be available at: http://localhost:8000/admin
echo API documentation will be available at: http://localhost:8000/api
echo.
echo Press Ctrl+C to stop the server
echo.

python manage.py runserver 0.0.0.0:8000

pause