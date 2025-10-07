# Conference Website - Django Backend + Next.js Frontend

A complete conference management system with Django REST API backend and Next.js frontend for Renessans Ta'lim Universiteti.

## Project Structure

```
conference-website/
├── backend/                     # Django REST API
│   ├── conference_backend/      # Django project settings
│   ├── conferences/             # Main app with models, views, admin
│   ├── manage.py               # Django management script
│   ├── requirements.txt        # Python dependencies
│   ├── setup.sh               # Linux/Mac setup script
│   └── setup.bat              # Windows setup script
├── app/                        # Next.js pages
├── components/                 # React components
├── lib/                       # Utilities and API client
├── .env.local                 # Next.js environment variables
└── README.md                  # This file
```

## Features

### Django Backend
- **Conference Management**: Full CRUD operations for conferences
- **Admin Interface**: Beautiful Django admin with custom styling
- **REST API**: Complete API endpoints for frontend consumption
- **Categories & Types**: Manage conference categories and types
- **Speakers**: Add speakers to conferences
- **Documents**: Upload conference materials
- **Registration**: Handle conference registrations
- **Partners**: Manage conference partners
- **Bilingual Support**: Uzbek and English content

### Next.js Frontend
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **Dynamic Content**: Fetches data from Django API
- **Conference Listings**: International and Republic conferences
- **Registration Form**: Online conference registration
- **Admin Integration**: Content managed through Django admin
- **Animations**: Smooth transitions and hover effects

## Quick Start

### 1. Backend Setup (Django)

```bash
cd backend

# For Windows
setup.bat

# For Linux/Mac
chmod +x setup.sh
./setup.sh
```

This will:
- Create virtual environment
- Install Python dependencies
- Run database migrations
- Create Django superuser (interactive)
- Populate sample data
- Collect static files

### 2. Frontend Setup (Next.js)

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### 3. Start Both Servers

**Backend (Terminal 1):**
```bash
cd backend
python manage.py runserver 8000
```

**Frontend (Terminal 2):**
```bash
npm run dev
```

## Access Points

- **Frontend**: http://localhost:3000
- **Django Admin**: http://localhost:8000/admin/
- **API Documentation**: http://localhost:8000/api/

## Django Admin Usage

1. Login to Django admin at http://localhost:8000/admin/
2. Use the superuser credentials you created during setup
3. Navigate to "Conference Management" section
4. Add/Edit conferences, categories, speakers, etc.
5. Changes will automatically appear on the frontend

### Adding a New Conference

1. Go to **Conferences** in Django admin
2. Click **Add Conference**
3. Fill in all required fields:
   - Title (English and Uzbek)
   - Conference Type (International/Republic)
   - Category
   - Dates and location
   - Description
   - Organizer information
4. Set **Is published** to True
5. Optionally set **Is featured** for homepage display
6. Save the conference

## API Endpoints

### Conferences
- `GET /api/conferences/` - List all conferences
- `GET /api/conferences/{slug}/` - Get conference details
- `GET /api/conferences/featured/` - Get featured conferences
- `GET /api/conferences/upcoming/` - Get upcoming conferences
- `GET /api/conferences/by_type/?type=international` - Get conferences by type
- `GET /api/conferences/stats/` - Get conference statistics

### Categories
- `GET /api/categories/` - List all categories

### Conference Types
- `GET /api/conference-types/` - List conference types

### Registration
- `POST /api/registrations/` - Submit conference registration

### Partners
- `GET /api/partners/` - List active partners

## Environment Variables

### Backend (.env)
```bash
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1,0.0.0.0
CORS_ALLOW_ALL_ORIGINS=True
```

### Frontend (.env.local)
```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api
```

## Database Schema

### Main Models
- **Conference**: Main conference model with all details
- **Category**: Conference categories (Technology, Education, etc.)
- **ConferenceType**: International or Republic
- **ConferenceSpeaker**: Speakers for conferences
- **ConferenceDocument**: Documents and materials
- **ConferenceRegistration**: User registrations
- **Partner**: Conference partners and sponsors

## Deployment

### Backend (Django)
1. Set up PostgreSQL database
2. Update database settings in `settings.py`
3. Set production environment variables
4. Run migrations and collect static files
5. Deploy to your preferred platform (Heroku, DigitalOcean, etc.)

### Frontend (Next.js)
1. Update `NEXT_PUBLIC_API_BASE_URL` to production API URL
2. Build the application: `npm run build`
3. Deploy to Vercel, Netlify, or your preferred platform

## Sample Data

The setup script includes sample conferences:
- AI and Education (International)
- Sustainable Development (International)
- Uzbek Language and Literature (Republic)

You can modify or delete these through Django admin.

## Customization

### Adding New Fields
1. Update Django models in `backend/conferences/models.py`
2. Create and run migrations
3. Update serializers in `backend/conferences/serializers.py`
4. Update admin interface in `backend/conferences/admin.py`
5. Update frontend API types in `lib/api.ts`

### Styling
- Frontend uses Tailwind CSS with custom themes
- Admin interface uses django-admin-interface for styling
- Colors and styling can be customized in respective CSS files

## Support

For questions or issues:
- Check Django admin for content management
- Review API endpoints for data integration
- Check browser console for frontend errors
- Review server logs for backend issues

## Technologies Used

**Backend:**
- Django 4.2
- Django REST Framework
- SQLite (development) / PostgreSQL (production)
- Django Admin Interface
- CORS Headers

**Frontend:**
- Next.js 14
- TypeScript
- Tailwind CSS
- Shadcn/UI Components
- Lucide Icons

This project provides a complete conference management solution that can be easily customized and extended for specific needs.