@echo off

REM Setup script for Django backend on Windows

echo Setting up Django backend...

REM Create virtual environment
python -m venv venv

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Install dependencies
pip install -r requirements.txt

REM Create migrations
python manage.py makemigrations

REM Apply migrations
python manage.py migrate

REM Create superuser (interactive)
echo Creating superuser for Django admin...
python manage.py createsuperuser

REM Populate sample data
python manage.py populate_sample_data

REM Collect static files
python manage.py collectstatic --noinput

echo Django backend setup complete!
echo Run 'python manage.py runserver 8000' to start the development server
echo Admin panel will be available at http://localhost:8000/admin/
echo API endpoints will be available at http://localhost:8000/api/

pause