# 🔧 Fix 404 Error for Certificate Downloads

## Problem

Certificate downloads show **404 Not Found** error.

**URL trying to access:**
```
https://apiconference.renessans.edu.uz/media/certificates/generated/certificate_Name.png
```

**Error:** `nginx/1.24.0 (Ubuntu)` - 404 Not Found

---

## Root Cause

The server (Nginx) is not configured to serve media files from the `/media/` path.

---

## ✅ Solution

You need to configure Nginx to serve Django media files.

### Step 1: Check Django Settings

SSH into your server and verify Django settings:

```bash
cd /path/to/conference/backend
cat conference_backend/settings.py | grep MEDIA
```

Should show:
```python
MEDIA_URL = '/media/'
MEDIA_ROOT = os.path.join(BASE_DIR, 'media')
```

### Step 2: Configure Nginx

Edit your Nginx configuration:

```bash
sudo nano /etc/nginx/sites-available/apiconference.renessans.edu.uz
```

Add this **media files location block** inside the `server` block:

```nginx
server {
    listen 80;
    server_name apiconference.renessans.edu.uz;

    # ... existing configuration ...

    # Serve media files (CERTIFICATES)
    location /media/ {
        alias /path/to/conference/backend/media/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # Serve static files
    location /static/ {
        alias /path/to/conference/backend/static/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # Django application
    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

**Important:** Replace `/path/to/conference/backend/media/` with your actual path!

### Step 3: Find Your Actual Path

```bash
# Find the full path to your media folder
cd /path/to/conference/backend
pwd
# Output example: /home/username/conference/backend

# So your media path would be:
# /home/username/conference/backend/media/
```

### Step 4: Set Correct Permissions

```bash
# Make sure Nginx can read the media files
sudo chmod -R 755 /path/to/conference/backend/media/
sudo chown -R www-data:www-data /path/to/conference/backend/media/
```

### Step 5: Test Nginx Configuration

```bash
# Test configuration
sudo nginx -t

# Should show:
# nginx: configuration file /etc/nginx/nginx.conf test is successful
```

### Step 6: Restart Nginx

```bash
sudo systemctl restart nginx
```

### Step 7: Verify Files Exist

```bash
# Check if certificate files exist
ls -la /path/to/conference/backend/media/certificates/generated/

# Should show certificate files
```

---

## 🎯 Complete Nginx Configuration Example

Here's a complete example configuration:

```nginx
server {
    listen 80;
    server_name apiconference.renessans.edu.uz;

    client_max_body_size 100M;

    # Media files (certificates, uploads, etc.)
    location /media/ {
        alias /home/username/conference/backend/media/;
        expires 30d;
        add_header Cache-Control "public, immutable";
        
        # Allow CORS if needed
        add_header Access-Control-Allow-Origin *;
    }

    # Static files (CSS, JS, etc.)
    location /static/ {
        alias /home/username/conference/backend/static/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # Django application
    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_redirect off;
    }

    # Django admin static files
    location /admin/ {
        proxy_pass http://127.0.0.1:8000/admin/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## 🔍 Troubleshooting

### Issue 1: Still getting 404

**Check file path:**
```bash
# Test if file exists
ls /path/to/conference/backend/media/certificates/generated/certificate_Xudoyberdiyeva_Gulasal.png

# If file doesn't exist, you need to import certificates first
cd /path/to/conference/backend
python import_existing_certificates.py
```

### Issue 2: Permission Denied

**Fix permissions:**
```bash
sudo chmod -R 755 /path/to/conference/backend/media/
sudo chown -R www-data:www-data /path/to/conference/backend/media/
```

### Issue 3: Nginx configuration error

**Check syntax:**
```bash
sudo nginx -t
```

**View error log:**
```bash
sudo tail -f /var/log/nginx/error.log
```

### Issue 4: Wrong path in Nginx config

**Find correct path:**
```bash
# Go to your project
cd /path/to/conference/backend

# Get full path
pwd
# Example output: /home/username/conference/backend

# Your media path should be:
# /home/username/conference/backend/media/
```

---

## 📋 Quick Fix Commands

Run these commands in order:

```bash
# 1. Find your project path
cd /path/to/conference/backend
PROJECT_PATH=$(pwd)
echo "Project path: $PROJECT_PATH"

# 2. Edit Nginx config
sudo nano /etc/nginx/sites-available/apiconference.renessans.edu.uz

# 3. Add this inside server block:
# location /media/ {
#     alias $PROJECT_PATH/media/;
#     expires 30d;
# }

# 4. Set permissions
sudo chmod -R 755 $PROJECT_PATH/media/
sudo chown -R www-data:www-data $PROJECT_PATH/media/

# 5. Test Nginx
sudo nginx -t

# 6. Restart Nginx
sudo systemctl restart nginx

# 7. Test download
curl -I https://apiconference.renessans.edu.uz/media/certificates/generated/certificate_test.png
```

---

## ✅ Verification

After fixing, test:

1. **Direct URL test:**
   ```
   https://apiconference.renessans.edu.uz/media/certificates/generated/certificate_Xudoyberdiyeva_Gulasal.png
   ```
   Should show the certificate image (not 404)

2. **Frontend test:**
   - Go to: https://conference.renessans.edu.uz/sertifikat
   - Search for a name
   - Click download
   - Should download successfully

3. **Check Nginx logs:**
   ```bash
   sudo tail -f /var/log/nginx/access.log
   ```
   Should show 200 status (not 404)

---

## 🎯 Summary

**Problem:** Nginx not serving media files  
**Solution:** Add media location block to Nginx config  
**Key Config:**
```nginx
location /media/ {
    alias /path/to/conference/backend/media/;
}
```

**After fix:**
- ✅ Certificate downloads work
- ✅ Images display correctly
- ✅ No more 404 errors

---

## 📞 Still Not Working?

If still getting 404 after following these steps:

1. **Check if files exist:**
   ```bash
   ls -la /path/to/conference/backend/media/certificates/generated/
   ```

2. **Check Nginx error log:**
   ```bash
   sudo tail -50 /var/log/nginx/error.log
   ```

3. **Check Django logs:**
   ```bash
   sudo journalctl -u your-django-service -n 50
   ```

4. **Verify Nginx is running:**
   ```bash
   sudo systemctl status nginx
   ```

5. **Test file permissions:**
   ```bash
   sudo -u www-data cat /path/to/conference/backend/media/certificates/generated/certificate_test.png
   ```

Share the output of these commands if you need more help!
