# 🎓 Certificate Bulk Upload Guide

Complete guide for adding 400+ certificates to your conference system.

## 📋 Table of Contents

1. [Quick Start](#quick-start)
2. [Preparation](#preparation)
3. [Methods](#methods)
4. [Step-by-Step Instructions](#step-by-step-instructions)
5. [Troubleshooting](#troubleshooting)
6. [Examples](#examples)

---

## 🚀 Quick Start

**For 400+ certificates, follow these 3 simple steps:**

### Step 1: Prepare Your Data
Create a CSV file with your participant names:
```csv
participant_name,participant_email,conference_id
John Doe,john@example.com,
Jane Smith,jane@example.com,
```

### Step 2: Run the Script
```bash
cd conference/backend
python bulk_add_certificates.py your_file.csv
```

### Step 3: Verify
- Check Django Admin: http://localhost:8000/admin/conferences/certificate/
- View on frontend: http://localhost:3000/sertifikat

---

## 📝 Preparation

### What You Need

1. **List of participant names** (in any format: Excel, Word, text file, etc.)
2. **Certificate template** (already exists at `backend/media/certificates/blue.jpg`)
3. **Python environment** (already set up with Django)

### Data Format Options

You can provide participant data in several formats:

#### Option A: Excel/CSV File ✅ (Recommended for 400+)
- Create an Excel file with columns: `participant_name`, `participant_email`, `conference_id`
- Save as CSV (UTF-8)

#### Option B: Text File
- One name per line
- Use the helper script to convert to CSV

#### Option C: Python List
- Edit the script directly with a Python list

---

## 🛠️ Methods

### Method 1: From CSV File (Best for 400+ certificates)

**Step 1:** Create your CSV file
```csv
participant_name,participant_email,conference_id
Bekmirzayev Behruz,behruz@example.com,
Ibragimova Naylya,naylya@example.com,
Mamanov Jamshid,jamshid@example.com,
```

**Step 2:** Run the script
```bash
cd conference/backend
python bulk_add_certificates.py participants.csv
```

**Step 3:** Check the output
```
✓ Generated certificate for: Bekmirzayev Behruz (CERT-20251114-0001)
✓ Generated certificate for: Ibragimova Naylya (CERT-20251114-0002)
✓ Generated certificate for: Mamanov Jamshid (CERT-20251114-0003)

📊 SUMMARY
✓ Successfully generated: 3 certificates
✗ Errors: 0
```

---

### Method 2: From Text File

If you have names in a text file (one per line):

**Step 1:** Create text file `names.txt`
```
John Doe
Jane Smith
Alice Johnson
```

**Step 2:** Convert to CSV
```bash
python create_csv_from_names.py names.txt output.csv
```

**Step 3:** Generate certificates
```bash
python bulk_add_certificates.py output.csv
```

---

### Method 3: From Excel

**Step 1:** Create Excel file with columns:
- Column A: `participant_name`
- Column B: `participant_email` (optional)
- Column C: `conference_id` (optional)

**Step 2:** Save as CSV
- File → Save As → CSV UTF-8 (Comma delimited)

**Step 3:** Run the script
```bash
python bulk_add_certificates.py your_excel_file.csv
```

---

### Method 4: Interactive Mode

For smaller batches or testing:

```bash
python bulk_add_certificates.py
```

Then follow the prompts to:
1. Choose CSV file
2. Or use example list
3. Or exit

---

## 📖 Step-by-Step Instructions

### Complete Workflow for 400+ Certificates

#### Step 1: Organize Your Data

**If you have an Excel file:**
1. Open your Excel file
2. Ensure first row has headers: `participant_name`, `participant_email`, `conference_id`
3. Fill in participant names (required)
4. Fill in emails (optional)
5. Leave conference_id empty (or add if you want to associate with a specific conference)
6. Save As → CSV UTF-8

**If you have a Word document or text:**
1. Copy all names
2. Paste into a text file (one name per line)
3. Save as `names.txt`
4. Run: `python create_csv_from_names.py names.txt certificates.csv`

#### Step 2: Verify Template Exists

Check that the certificate template exists:
```bash
# Should exist: conference/backend/media/certificates/blue.jpg
```

If missing, add your certificate template image to this location.

#### Step 3: Run the Bulk Generator

**Windows:**
```bash
cd conference\backend
python bulk_add_certificates.py certificates.csv
```

**Or use the batch file:**
```bash
cd conference\backend
generate_certificates.bat certificates.csv
```

#### Step 4: Monitor Progress

The script will show real-time progress:
```
📄 Reading certificates from: certificates.csv
============================================================
✓ Generated certificate for: Name 1 (CERT-20251114-0001)
✓ Generated certificate for: Name 2 (CERT-20251114-0002)
✓ Generated certificate for: Name 3 (CERT-20251114-0003)
...
```

#### Step 5: Review Results

Check the summary:
```
📊 SUMMARY
============================================================
✓ Successfully generated: 400 certificates
✗ Errors: 0
📁 Certificates saved to: /path/to/media/certificates/generated
```

#### Step 6: Verify in Django Admin

1. Open: http://localhost:8000/admin/
2. Navigate to: Conferences → Certificates
3. You should see all 400+ certificates listed
4. Each has a unique certificate number
5. Each has a generated certificate file

#### Step 7: Test on Frontend

1. Open: http://localhost:3000/sertifikat
2. Search for a participant name
3. Download the certificate
4. Verify the name appears correctly on the certificate

---

## 🔧 Troubleshooting

### Issue: "Certificate template not found"

**Solution:**
```bash
# Check if template exists
ls conference/backend/media/certificates/blue.jpg

# If missing, add your template image to this location
```

### Issue: "CSV encoding error"

**Solution:**
- Save your CSV as UTF-8 encoding
- In Excel: File → Save As → CSV UTF-8 (Comma delimited)
- In Notepad: Save As → Encoding: UTF-8

### Issue: "Certificate already exists"

**Solution:**
- This is normal - the script skips duplicates
- If you need to regenerate, delete the old certificate from Django admin first

### Issue: "Conference not found"

**Solution:**
- Check the conference UUID is correct
- Or leave the `conference_id` column empty

### Issue: Names not centered correctly

**Solution:**
- The script uses automatic centering based on name length
- If needed, adjust the `calculate_text_position()` function in `bulk_add_certificates.py`

---

## 📚 Examples

### Example 1: Basic 400 Certificates

**CSV file (participants.csv):**
```csv
participant_name,participant_email,conference_id
Name 1,email1@example.com,
Name 2,email2@example.com,
Name 3,email3@example.com,
... (400 more rows)
```

**Command:**
```bash
python bulk_add_certificates.py participants.csv
```

---

### Example 2: With Conference Association

**Get Conference ID:**
1. Go to Django Admin
2. Open the conference
3. Copy UUID from URL: `http://localhost:8000/admin/conferences/conference/a1b2c3d4-e5f6-7890-abcd-ef1234567890/change/`
4. The UUID is: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`

**CSV file:**
```csv
participant_name,participant_email,conference_id
Name 1,email1@example.com,a1b2c3d4-e5f6-7890-abcd-ef1234567890
Name 2,email2@example.com,a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

---

### Example 3: From Python Script

Create a custom script:

```python
from bulk_add_certificates import bulk_add_from_list
from django.conf import settings
import os

# Your 400+ names
participants = [
    "Name 1",
    "Name 2",
    "Name 3",
    # ... 400 more
]

template_path = os.path.join(settings.MEDIA_ROOT, 'certificates', 'blue.jpg')
success, errors = bulk_add_from_list(participants, template_path)

print(f"Generated {success} certificates")
```

---

### Example 4: Batch Processing

For very large files (1000+), split into batches:

```bash
# Split CSV into batches of 500
split -l 500 large_file.csv batch_

# Process each batch
python bulk_add_certificates.py batch_aa
python bulk_add_certificates.py batch_ab
python bulk_add_certificates.py batch_ac
```

---

## 📊 What Gets Created

For each participant, the script creates:

1. **Database Record:**
   - Participant name
   - Email (if provided)
   - Conference association (if provided)
   - Unique certificate number (e.g., `CERT-20251114-0001`)
   - Issue date (current date)
   - Active status (true)

2. **Certificate Image:**
   - Location: `media/certificates/generated/certificate_Name.jpg`
   - Format: JPEG (95% quality)
   - Size: Same as template
   - Name overlaid in uppercase at center position

3. **Accessible via:**
   - Django Admin: http://localhost:8000/admin/conferences/certificate/
   - Frontend: http://localhost:3000/sertifikat
   - Direct file: http://localhost:8000/media/certificates/generated/certificate_Name.jpg

---

## ✅ Best Practices

1. **Backup First:** Backup your database before bulk operations
2. **Test Small:** Test with 5-10 certificates first
3. **Check Template:** Verify template exists and looks correct
4. **UTF-8 Encoding:** Always use UTF-8 for CSV files
5. **Unique Names:** Ensure participant names are unique (or script will skip duplicates)
6. **Verify After:** Check a few certificates in admin and frontend after bulk upload

---

## 🎯 Summary

**To add 400+ certificates:**

1. ✅ Prepare CSV with participant names
2. ✅ Run: `python bulk_add_certificates.py your_file.csv`
3. ✅ Verify in Django admin and frontend
4. ✅ Done!

**Files Created:**
- `backend/bulk_add_certificates.py` - Main script
- `backend/BULK_CERTIFICATES_README.md` - Detailed documentation
- `backend/certificates_template.csv` - CSV template
- `backend/create_csv_from_names.py` - Helper to create CSV
- `backend/generate_certificates.bat` - Windows batch file
- `backend/test_bulk_certificates.py` - Test script

**Need Help?**
- Check `BULK_CERTIFICATES_README.md` for detailed docs
- Run test: `python test_bulk_certificates.py`
- Check Django admin for created certificates
