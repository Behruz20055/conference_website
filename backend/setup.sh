#!/bin/bash

# Setup script for Django backend

echo "Setting up Django backend..."

# Create virtual environment
python -m venv venv

# Activate virtual environment
if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    source venv/Scripts/activate
else
    source venv/bin/activate
fi

# Install dependencies
pip install -r requirements.txt

# Create migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Create superuser (interactive)
echo "Creating superuser for Django admin..."
python manage.py createsuperuser

# Populate sample data
python manage.py populate_sample_data

# Collect static files
python manage.py collectstatic --noinput

echo "Django backend setup complete!"
echo "Run 'python manage.py runserver 8000' to start the development server"
echo "Admin panel will be available at http://localhost:8000/admin/"
echo "API endpoints will be available at http://localhost:8000/api/"