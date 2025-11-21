# ⚡ Quick Fix: 404 Error on Certificate Downloads

## Problem
Certificate downloads show **404 Not Found** error.

---

## ✅ Solution (5 Steps)

### Step 1: SSH into Your Server
```bash
ssh your-username@apiconference.renessans.edu.uz
```

### Step 2: Find Your Project Path
```bash
cd /path/to/conference/backend
pwd
```
**Copy this path!** You'll need it in Step 3.

Example output: `/home/username/conference/backend`

### Step 3: Edit Nginx Configuration
```bash
sudo nano /etc/nginx/sites-available/apiconference.renessans.edu.uz
```

**Add this block** inside the `server { }` section (before the `location / {` block):

```nginx
# Serve media files (certificates)
location /media/ {
    alias /home/username/conference/backend/media/;
    expires 30d;
    add_header Cache-Control "public, immutable";
}
```

**⚠️ Important:** Replace `/home/username/conference/backend/media/` with YOUR actual path from Step 2!

**Save and exit:** Press `Ctrl+X`, then `Y`, then `Enter`

### Step 4: Set Permissions
```bash
cd /path/to/conference/backend
sudo chmod -R 755 media/
sudo chown -R www-data:www-data media/
```

### Step 5: Restart Nginx
```bash
sudo nginx -t
sudo systemctl restart nginx
```

---

## ✅ Test

Try downloading a certificate again:
```
https://apiconference.renessans.edu.uz/media/certificates/generated/certificate_Xudoyberdiyeva_Gulasal.png
```

Should work now! ✅

---

## 🔍 If Still Not Working

Run diagnostic script:
```bash
cd /path/to/conference/backend
chmod +x diagnose_media_issue.sh
./diagnose_media_issue.sh
```

Or check if files exist:
```bash
ls -la media/certificates/generated/
```

If no files, import certificates:
```bash
python import_existing_certificates.py
```

---

## 📋 Complete Nginx Config Example

Your Nginx config should look like this:

```nginx
server {
    listen 80;
    server_name apiconference.renessans.edu.uz;

    # Media files (CERTIFICATES) - ADD THIS
    location /media/ {
        alias /home/username/conference/backend/media/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # Static files
    location /static/ {
        alias /home/username/conference/backend/static/;
        expires 30d;
    }

    # Django application
    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

---

## 🎯 Summary

**The issue:** Nginx doesn't know how to serve `/media/` files  
**The fix:** Add `location /media/` block to Nginx config  
**Time:** 2 minutes

After this fix, all certificate downloads will work! ✅
