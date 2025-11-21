# 🚀 Deployment Guide - Files to Upload

This guide lists all new and changed files for deploying the certificate system to your server.

---

## 📦 New Files to Upload

### Backend Scripts (in `backend/` folder)

```
backend/
├── bulk_add_certificates.py                    ← NEW: Bulk certificate generator
├── import_existing_certificates.py             ← NEW: Import existing certificate files
├── create_csv_from_names.py                    ← NEW: CSV helper utility
├── test_bulk_certificates.py                   ← NEW: Test certificate generation
├── test_name_extraction.py                     ← NEW: Test name extraction
├── generate_certificates.bat                   ← NEW: Windows batch file
├── import_certificates.bat                     ← NEW: Windows batch file
├── certificates_template.csv                   ← NEW: CSV template
├── BULK_CERTIFICATES_README.md                 ← NEW: Documentation
├── USAGE_EXAMPLES.md                           ← NEW: Documentation
└── SYSTEM_FLOW.md                              ← NEW: Documentation
```

### Documentation Files (in root `conference/` folder)

```
conference/
├── START_HERE.md                               ← NEW: Quick start guide
├── CERTIFICATES_COMPLETE_GUIDE.md              ← NEW: Complete guide
├── IMPORT_EXISTING_CERTIFICATES_GUIDE.md       ← NEW: Import guide
├── CERTIFICATE_BULK_UPLOAD_GUIDE.md            ← NEW: Bulk upload guide
├── QUICK_START_CERTIFICATES.md                 ← NEW: Quick reference
├── CERTIFICATE_SYSTEM_SUMMARY.md               ← NEW: System overview
├── CERTIFICATE_CHECKLIST.md                    ← NEW: Verification checklist
└── DEPLOYMENT_GUIDE.md                         ← NEW: This file
```

### Certificate Files (if importing existing)

```
certficate/                                     ← Your existing certificate folder
├── certificate-Name1.png
├── certificate-Name2.png
└── ... (400+ files)
```

---

## 📋 Files Already Exist (No Changes Needed)

These files were already in your project and haven't been modified:

```
backend/
├── manage.py
├── requirements.txt
├── db.sqlite3
├── conferences/
│   ├── models.py                               ← Certificate model already exists
│   ├── views.py                                ← Certificate API already exists
│   ├── admin.py                                ← Certificate admin already exists
│   ├── serializers.py                          ← Certificate serializer already exists
│   └── urls.py
└── media/
    └── certificates/
        └── blue.jpg                            ← Certificate template

app/
└── sertifikat/
    └── page.tsx                                ← Certificate frontend page

lib/
└── api.ts                                      ← Certificate API client
```

---

## 🎯 Deployment Steps

### Step 1: Upload New Files to Server

Upload all the **NEW** files listed above to your server. You can use:
- FTP/SFTP client (FileZilla, WinSCP)
- Git (recommended)
- Server file manager

**Using Git (Recommended):**
```bash
# On your local machine
git add .
git commit -m "Add certificate bulk import system"
git push origin main

# On your server
git pull origin main
```

**Using FTP/SFTP:**
- Upload the `backend/` folder with new scripts
- Upload the documentation files to root `conference/` folder
- Upload the `certficate/` folder with your certificate files

---

### Step 2: Install Dependencies (if needed)

The certificate system uses Pillow (PIL) for image processing. Check if it's installed:

```bash
# SSH into your server
cd /path/to/conference/backend

# Check if Pillow is installed
python -c "import PIL; print('Pillow is installed')"

# If not installed, add to requirements.txt and install
pip install Pillow
```

---

### Step 3: Run Migrations (if needed)

The Certificate model should already exist, but run migrations to be safe:

```bash
cd /path/to/conference/backend
python manage.py makemigrations
python manage.py migrate
```

---

### Step 4: Import Certificates on Server

Once files are uploaded, import your certificates:

```bash
cd /path/to/conference/backend
python import_existing_certificates.py
```

This will:
- Scan the `certficate` folder
- Extract names from filenames
- Copy files to `media/certificates/generated/`
- Create database records

---

### Step 5: Collect Static Files (if needed)

If you're using static file serving:

```bash
python manage.py collectstatic --noinput
```

---

### Step 6: Restart Server

Restart your Django application:

```bash
# If using systemd
sudo systemctl restart your-django-app

# If using supervisor
sudo supervisorctl restart your-django-app

# If using gunicorn directly
pkill gunicorn
gunicorn conference_backend.wsgi:application --bind 0.0.0.0:8000 --daemon
```

---

### Step 7: Verify Deployment

1. **Check Django Admin:**
   ```
   https://your-domain.com/admin/conferences/certificate/
   ```
   - Should see all imported certificates

2. **Check Frontend:**
   ```
   https://your-domain.com/sertifikat
   ```
   - Search for a participant name
   - Download should work

3. **Check Files:**
   ```bash
   ls /path/to/conference/backend/media/certificates/generated/
   ```
   - Should see all certificate files

---

## 📂 Complete File Structure for Server

```
/path/to/conference/
│
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── db.sqlite3
│   │
│   ├── bulk_add_certificates.py                ← NEW
│   ├── import_existing_certificates.py         ← NEW
│   ├── create_csv_from_names.py                ← NEW
│   ├── test_bulk_certificates.py               ← NEW
│   ├── test_name_extraction.py                 ← NEW
│   ├── generate_certificates.bat               ← NEW
│   ├── import_certificates.bat                 ← NEW
│   ├── certificates_template.csv               ← NEW
│   ├── BULK_CERTIFICATES_README.md             ← NEW
│   ├── USAGE_EXAMPLES.md                       ← NEW
│   ├── SYSTEM_FLOW.md                          ← NEW
│   │
│   ├── conferences/
│   │   ├── models.py
│   │   ├── views.py
│   │   ├── admin.py
│   │   ├── serializers.py
│   │   └── urls.py
│   │
│   └── media/
│       └── certificates/
│           ├── blue.jpg                        ← Template
│           └── generated/                      ← Generated certificates
│
├── certficate/                                 ← NEW (your certificate files)
│   ├── certificate-Name1.png
│   ├── certificate-Name2.png
│   └── ... (400+ files)
│
├── app/
│   └── sertifikat/
│       └── page.tsx
│
├── lib/
│   └── api.ts
│
├── START_HERE.md                               ← NEW
├── CERTIFICATES_COMPLETE_GUIDE.md              ← NEW
├── IMPORT_EXISTING_CERTIFICATES_GUIDE.md       ← NEW
├── CERTIFICATE_BULK_UPLOAD_GUIDE.md            ← NEW
├── QUICK_START_CERTIFICATES.md                 ← NEW
├── CERTIFICATE_SYSTEM_SUMMARY.md               ← NEW
├── CERTIFICATE_CHECKLIST.md                    ← NEW
└── DEPLOYMENT_GUIDE.md                         ← NEW (this file)
```

---

## 🔒 Security Considerations

### 1. File Permissions

Set proper permissions on the server:

```bash
# Make scripts executable
chmod +x /path/to/conference/backend/*.py

# Set media folder permissions
chmod -R 755 /path/to/conference/backend/media/

# Ensure Django can write to media folder
chown -R www-data:www-data /path/to/conference/backend/media/
```

### 2. Environment Variables

Ensure your `.env` file on the server has:

```bash
DEBUG=False
ALLOWED_HOSTS=your-domain.com,www.your-domain.com
SECRET_KEY=your-production-secret-key
```

### 3. Database Backup

Before importing certificates, backup your database:

```bash
# For SQLite
cp /path/to/conference/backend/db.sqlite3 /path/to/backup/db.sqlite3.backup

# For PostgreSQL
pg_dump your_database > backup.sql
```

---

## 📊 Deployment Checklist

### Pre-Deployment
- [ ] All new files committed to Git
- [ ] Database backed up
- [ ] Server access confirmed (SSH/FTP)
- [ ] Python environment ready

### Upload Files
- [ ] Backend scripts uploaded
- [ ] Documentation files uploaded
- [ ] Certificate files uploaded (`certficate/` folder)
- [ ] File permissions set correctly

### Server Configuration
- [ ] Dependencies installed (Pillow)
- [ ] Migrations run
- [ ] Static files collected
- [ ] Media folder writable

### Import Certificates
- [ ] Run `import_existing_certificates.py`
- [ ] Verify import summary (400 certificates)
- [ ] Check database records
- [ ] Check generated files

### Testing
- [ ] Django admin accessible
- [ ] Certificates visible in admin
- [ ] Frontend search works
- [ ] Certificate download works
- [ ] No errors in server logs

### Post-Deployment
- [ ] Server restarted
- [ ] All services running
- [ ] Monitoring enabled
- [ ] Users notified

---

## 🚨 Troubleshooting

### Issue: Import script fails on server

**Check:**
```bash
# Python version
python --version  # Should be 3.8+

# Pillow installed
python -c "import PIL; print(PIL.__version__)"

# File permissions
ls -la /path/to/conference/certficate/
```

### Issue: Files not accessible via web

**Check:**
```bash
# Media URL in settings
# Should be: MEDIA_URL = '/media/'
# Should be: MEDIA_ROOT = os.path.join(BASE_DIR, 'media')

# Nginx/Apache configuration
# Ensure /media/ is served correctly
```

### Issue: Database errors

**Solution:**
```bash
# Run migrations
python manage.py migrate

# Check database permissions
ls -la db.sqlite3
```

---

## 🎯 Quick Deployment Commands

```bash
# 1. Upload files (using Git)
git add .
git commit -m "Add certificate system"
git push origin main

# 2. On server - pull changes
cd /path/to/conference
git pull origin main

# 3. Install dependencies
cd backend
pip install -r requirements.txt

# 4. Run migrations
python manage.py migrate

# 5. Import certificates
python import_existing_certificates.py

# 6. Collect static files
python manage.py collectstatic --noinput

# 7. Restart server
sudo systemctl restart your-django-app

# 8. Verify
curl https://your-domain.com/api/certificates/
```

---

## 📞 Support

After deployment, verify:
- Django Admin: `https://your-domain.com/admin/conferences/certificate/`
- Frontend: `https://your-domain.com/sertifikat`
- API: `https://your-domain.com/api/certificates/`

---

## 📝 Summary

**Files to Upload:**
- ✅ 11 new backend scripts
- ✅ 8 new documentation files
- ✅ 400+ certificate files (if importing)

**Commands to Run:**
```bash
python manage.py migrate
python import_existing_certificates.py
python manage.py collectstatic --noinput
sudo systemctl restart your-django-app
```

**Verification:**
- Check admin panel
- Test frontend search
- Download a certificate
- Check server logs

**Done!** Your certificate system is now live on the server.
