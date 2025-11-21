# 📥 Import Existing Certificates Guide

This guide explains how to import certificate files that already exist in a folder.

---

## 🎯 Overview

You have a folder named `certficate` with 400+ certificate PNG files. The script will:
1. ✅ Scan the folder for certificate files
2. ✅ Extract participant names from filenames
3. ✅ Copy files to `media/certificates/generated/`
4. ✅ Create database records for each certificate
5. ✅ Generate unique certificate numbers

---

## 📋 Filename Pattern

The script automatically extracts names from filenames:

| Filename | Extracted Name |
|----------|----------------|
| `certificate-John-Doe.png` | John Doe |
| `certificate-Jane-Smith (1).png` | Jane Smith |
| `certificate-A.B-Name.png` | A.B Name |
| `certificate-Abdul-Jalil-Mahama.png` | Abdul Jalil Mahama |

**Pattern:**
- Removes `certificate-` prefix
- Removes `.png` extension
- Removes duplicate markers `(1)`, `(2)`, etc.
- Replaces hyphens with spaces
- Cleans up extra spaces

---

## 🚀 Quick Start (3 Steps)

### Step 1: Ensure Certificate Folder Exists

Your certificates should be in: `conference/certficate/`

Check that the folder contains PNG files:
```bash
# Should show certificate files
ls conference/certficate/
```

### Step 2: Run Import Script

```bash
cd conference/backend
python import_existing_certificates.py
```

### Step 3: Verify

- **Django Admin:** http://localhost:8000/admin/conferences/certificate/
- **Files:** `backend/media/certificates/generated/`
- **Frontend:** http://localhost:3000/sertifikat

---

## 📖 Detailed Instructions

### Method 1: Automatic Import (Recommended)

The script automatically detects the `certficate` folder:

```bash
cd conference/backend
python import_existing_certificates.py
```

**Output:**
```
============================================================
📥 IMPORT EXISTING CERTIFICATES
============================================================
✓ Found certificate folder: /path/to/conference/certficate

Do you want to associate these certificates with a specific conference?
Enter 'y' for yes, or press Enter to skip: [press Enter]

📁 Scanning folder: /path/to/conference/certficate
============================================================
📋 Found 400 certificate files
============================================================
✓ Imported certificate for: A. Nazarov (CERT-20251114-0001)
✓ Imported certificate for: A.A. Abduvayitov (CERT-20251114-0002)
✓ Imported certificate for: Abdul Jalil Mahama (CERT-20251114-0003)
... (397 more)

============================================================
📊 IMPORT SUMMARY
============================================================
✓ Successfully imported: 400 certificates
⚠️  Skipped (already exist): 0 certificates
✗ Errors: 0
📁 Certificates copied to: /path/to/media/certificates/generated
============================================================

✅ Import completed successfully!

Next steps:
1. Verify in Django Admin: http://localhost:8000/admin/conferences/certificate/
2. Check files in: media/certificates/generated/
3. Test on frontend: http://localhost:3000/sertifikat
```

---

### Method 2: With Conference Association

If you want to associate all certificates with a specific conference:

**Step 1:** Get Conference UUID
- Go to Django Admin: http://localhost:8000/admin/conferences/conference/
- Click on the conference
- Copy UUID from URL: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`

**Step 2:** Run script and provide UUID
```bash
python import_existing_certificates.py
```

When prompted:
```
Do you want to associate these certificates with a specific conference?
Enter 'y' for yes, or press Enter to skip: y
Enter conference UUID: a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

---

### Method 3: Custom Folder Path

If your certificates are in a different location:

```bash
python import_existing_certificates.py
```

When prompted:
```
Certificate folder not found at default location.
Enter path to certificate folder: /path/to/your/certificates
```

---

## ✅ What Gets Created

For each certificate file, the script creates:

### 1. Database Record
- **Participant Name:** Extracted from filename
- **Certificate Number:** Auto-generated (e.g., `CERT-20251114-0001`)
- **Certificate File:** Path to copied file
- **Conference:** Optional association
- **Issue Date:** Current date
- **Active Status:** True

### 2. File Copy
- **Source:** `conference/certficate/certificate-Name.png`
- **Destination:** `backend/media/certificates/generated/certificate_Name.png`
- **Format:** Same as original (PNG/JPG)

### 3. Frontend Access
- Searchable by participant name
- Downloadable certificate
- Certificate number display

---

## 🔍 Verification Steps

### 1. Check Database Records

**Django Admin:**
```
http://localhost:8000/admin/conferences/certificate/
```

Verify:
- [ ] Total count matches expected (e.g., 400 certificates)
- [ ] Certificate numbers are unique
- [ ] Participant names are correct
- [ ] All certificates are active

### 2. Check Files

**File Location:**
```
backend/media/certificates/generated/
```

Verify:
- [ ] File count matches database count
- [ ] Files are not empty
- [ ] Files open correctly

### 3. Test Frontend

**Frontend URL:**
```
http://localhost:3000/sertifikat
```

Test:
- [ ] Search for a participant name
- [ ] Certificate appears in results
- [ ] Download button works
- [ ] Downloaded file is correct

---

## 🔧 Troubleshooting

### Issue: "Folder not found"

**Solution:**
```bash
# Check if folder exists
ls conference/certficate/

# If not, check the folder name (might be misspelled)
ls conference/

# Provide correct path when prompted
```

---

### Issue: "No certificate files found"

**Solution:**
```bash
# Check file extensions
ls conference/certficate/*.png

# Script supports: .png, .jpg, .jpeg
# Ensure files have correct extensions
```

---

### Issue: "Certificate already exists"

**Solution:**
This is normal if you run the script multiple times. The script automatically skips duplicates.

To re-import:
1. Delete old certificates from Django admin
2. Run script again

---

### Issue: "Permission denied"

**Solution:**
```bash
# Ensure you have write permissions
chmod -R 755 backend/media/certificates/

# Or run with appropriate permissions
```

---

### Issue: Names not extracted correctly

**Solution:**
The script expects filenames in format: `certificate-Name-Here.png`

If your files have a different format, you can:
1. Rename files to match the pattern
2. Or modify the `extract_name_from_filename()` function in the script

---

## 📊 Performance

- **100 certificates:** ~10 seconds
- **400 certificates:** ~40 seconds
- **1000 certificates:** ~2 minutes

*Times include file copying and database operations*

---

## 🎓 Examples

### Example 1: Basic Import

```bash
cd conference/backend
python import_existing_certificates.py
```

Press Enter when asked about conference association.

---

### Example 2: Import with Conference

```bash
cd conference/backend
python import_existing_certificates.py
```

When prompted:
```
Do you want to associate these certificates with a specific conference?
Enter 'y' for yes, or press Enter to skip: y
Enter conference UUID: a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

---

### Example 3: Re-import After Deletion

If you need to re-import:

1. **Delete old certificates:**
   - Go to Django Admin
   - Select all certificates
   - Delete

2. **Run import again:**
   ```bash
   python import_existing_certificates.py
   ```

---

## 📝 Notes

### Duplicate Files

If you have duplicate filenames like:
- `certificate-Name (1).png`
- `certificate-Name (2).png`

The script will:
- Extract the same name from both
- Import only the first one
- Skip subsequent duplicates

**Recommendation:** Review duplicate files manually and decide which to keep.

---

### File Naming Best Practices

For best results, ensure filenames:
- Start with `certificate-`
- Use hyphens to separate name parts
- End with `.png` or `.jpg`
- Don't contain special characters (except hyphens and dots)

**Good:**
- `certificate-John-Doe.png`
- `certificate-A.B-Smith.png`

**Avoid:**
- `cert-John-Doe.png` (wrong prefix)
- `certificate_John_Doe.png` (underscores instead of hyphens)
- `John-Doe.png` (missing prefix)

---

### Conference Association

You can associate certificates with a conference:
- **During import:** Provide conference UUID when prompted
- **After import:** Edit certificates in Django admin

---

## 🎯 Summary

**To import your 400+ existing certificates:**

1. ✅ Ensure files are in `conference/certficate/`
2. ✅ Run: `python import_existing_certificates.py`
3. ✅ Verify in Django admin and frontend
4. ✅ Done!

**Files Created:**
- `backend/import_existing_certificates.py` - Import script
- `backend/test_name_extraction.py` - Test name extraction
- `IMPORT_EXISTING_CERTIFICATES_GUIDE.md` - This guide

---

## 🆘 Need Help?

**Test name extraction:**
```bash
python test_name_extraction.py
```

**Check Django admin:**
```
http://localhost:8000/admin/conferences/certificate/
```

**Check frontend:**
```
http://localhost:3000/sertifikat
```

---

**Ready to import!** Run the script and your certificates will be in the system within minutes.
