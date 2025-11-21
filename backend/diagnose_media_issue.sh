#!/bin/bash
# Diagnose Media Files 404 Issue

echo "=========================================="
echo "DIAGNOSING MEDIA FILES 404 ISSUE"
echo "=========================================="
echo ""

# 1. Check current directory
echo "1. Current Project Path:"
pwd
echo ""

# 2. Check if media folder exists
echo "2. Media Folder Status:"
if [ -d "media/certificates/generated" ]; then
    echo "✓ Media folder exists"
    echo "Path: $(pwd)/media/certificates/generated"
else
    echo "✗ Media folder NOT found"
    echo "You need to create it or import certificates"
fi
echo ""

# 3. Count certificate files
echo "3. Certificate Files:"
if [ -d "media/certificates/generated" ]; then
    COUNT=$(ls -1 media/certificates/generated/*.png 2>/dev/null | wc -l)
    echo "Found $COUNT certificate files"
    echo "Sample files:"
    ls media/certificates/generated/*.png 2>/dev/null | head -5
else
    echo "No certificate files found"
fi
echo ""

# 4. Check permissions
echo "4. Media Folder Permissions:"
if [ -d "media" ]; then
    ls -ld media/
    ls -ld media/certificates/ 2>/dev/null
    ls -ld media/certificates/generated/ 2>/dev/null
else
    echo "Media folder doesn't exist"
fi
echo ""

# 5. Check Django settings
echo "5. Django Media Settings:"
if [ -f "conference_backend/settings.py" ]; then
    echo "MEDIA_URL:"
    grep "MEDIA_URL" conference_backend/settings.py
    echo "MEDIA_ROOT:"
    grep "MEDIA_ROOT" conference_backend/settings.py
else
    echo "Settings file not found"
fi
echo ""

# 6. Check Nginx config
echo "6. Nginx Configuration:"
if [ -f "/etc/nginx/sites-available/apiconference.renessans.edu.uz" ]; then
    echo "Nginx config exists"
    echo "Checking for media location block:"
    grep -A 3 "location /media/" /etc/nginx/sites-available/apiconference.renessans.edu.uz
else
    echo "Nginx config not found at expected location"
    echo "Try: ls /etc/nginx/sites-available/"
fi
echo ""

# 7. Test file access
echo "7. Test File Access:"
if [ -d "media/certificates/generated" ]; then
    FIRST_FILE=$(ls media/certificates/generated/*.png 2>/dev/null | head -1)
    if [ -n "$FIRST_FILE" ]; then
        echo "Testing access to: $FIRST_FILE"
        if [ -r "$FIRST_FILE" ]; then
            echo "✓ File is readable"
        else
            echo "✗ File is NOT readable (permission issue)"
        fi
    fi
fi
echo ""

# 8. Recommendations
echo "=========================================="
echo "RECOMMENDATIONS:"
echo "=========================================="
echo ""

if [ ! -d "media/certificates/generated" ]; then
    echo "1. Import certificates first:"
    echo "   python import_existing_certificates.py"
    echo ""
fi

echo "2. Configure Nginx to serve media files:"
echo "   sudo nano /etc/nginx/sites-available/apiconference.renessans.edu.uz"
echo ""
echo "   Add this inside server block:"
echo "   location /media/ {"
echo "       alias $(pwd)/media/;"
echo "       expires 30d;"
echo "   }"
echo ""

echo "3. Set correct permissions:"
echo "   sudo chmod -R 755 $(pwd)/media/"
echo "   sudo chown -R www-data:www-data $(pwd)/media/"
echo ""

echo "4. Test and restart Nginx:"
echo "   sudo nginx -t"
echo "   sudo systemctl restart nginx"
echo ""

echo "=========================================="
echo "For detailed fix instructions, see:"
echo "FIX_404_MEDIA_FILES.md"
echo "=========================================="
