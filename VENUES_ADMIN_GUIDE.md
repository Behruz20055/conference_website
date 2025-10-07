# Dynamic Venue Management Guide

## Overview
The conference website now uses **dynamic venue loading** from the Django admin interface. No static data is created - all venues come from the backend admin panel.

## How to Add Venues

### 1. Access Django Admin
- Go to: `http://localhost:8000/admin/`
- Login with your superuser credentials

### 2. Add Venues to Conferences
1. Navigate to **Conference Management** → **Conferences**
2. Click on any existing conference to edit it
3. Scroll down to the **"Conference venues"** section
4. Click **"Add another Conference venue"** 

### 3. Fill Venue Information
Fill in the venue details (supports both English and Uzbek):

**Required Fields:**
- **Name**: Venue name in English
- **Name (Uzbek)**: Venue name in Uzbek (`name_uz`)
- **Address**: Full address in English
- **Address (Uzbek)**: Full address in Uzbek (`address_uz`)

**Optional Fields:**
- **Description**: Venue description in English
- **Description (Uzbek)**: Venue description in Uzbek (`description_uz`)
- **Phone**: Contact phone number
- **Email**: Contact email address
- **Website**: Venue website URL
- **Image**: Upload venue photo
- **Latitude/Longitude**: GPS coordinates for map integration
- **Order**: Display order (lower numbers show first)

### 4. Save Changes
- Click **"Save"** at the bottom of the conference form
- Venues will immediately appear on the frontend

## Frontend Integration

### API Endpoints
The frontend dynamically fetches venues from:
- `GET /api/venues/?conference__slug={slug}` - General endpoint
- `GET /api/conferences/{slug}/venues/` - Specific conference endpoint

### Frontend Features
✅ **Bilingual Support**: Shows Uzbek names/descriptions with English fallback  
✅ **Responsive Design**: Mobile-friendly venue cards  
✅ **Contact Integration**: Clickable phone/email links  
✅ **Map Integration**: GPS coordinates open in Google Maps  
✅ **Image Display**: Venue photos with proper optimization  
✅ **Empty State**: Proper message when no venues exist  

### How It Works
1. User visits `/conference/{slug}/venues`
2. Frontend makes API call to fetch venues for that conference
3. Venues are dynamically rendered as cards
4. If no venues exist, shows "Hozircha tashrif manzillari qo'shilmagan" message

## No Static Data
- ❌ No hardcoded venues in code
- ❌ No sample data creation scripts
- ✅ All venues come from Django admin
- ✅ Real-time updates from admin interface
- ✅ Full admin control over venue information

## Venue Display Features
- **Professional Cards**: Clean, modern venue presentation
- **Contact Information**: Phone, email, website links
- **Location Details**: Address and map integration
- **Visual Appeal**: Venue images and responsive layout
- **Accessibility**: Proper alt text and semantic markup

## Example Venue Data Structure
```json
{
  "id": 1,
  "name": "Renessans Ta'lim Universiteti",
  "name_uz": "Renessans Ta'lim Universiteti",
  "address": "Shaykhantaur street 5, Tashkent, Uzbekistan",
  "address_uz": "Shayxantohur ko'chasi 5, Toshkent, O'zbekiston",
  "description": "Main university building with modern conference facilities",
  "description_uz": "Zamonaviy konferensiya qurilmalari bilan jihozlangan universitet binosi",
  "phone": "+998 71 123 45 67",
  "email": "info@renessans.uz",
  "website": "https://www.renessans.uz",
  "image": "/media/venues/university.jpg",
  "latitude": "41.311081",
  "longitude": "69.240562",
  "order": 1
}
```

## Testing
After adding venues through admin:
1. Visit frontend: `http://localhost:3001`
2. Navigate to any conference
3. Click "Tashrif manzillari" in the header
4. Venues should display immediately

---
**Note**: The system is now completely dynamic - add venues through Django admin and they appear instantly on the frontend!