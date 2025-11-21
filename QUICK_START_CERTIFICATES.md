# 🎓 Quick Start: Bulk Certificate Upload

## For 400+ Certificates - 3 Simple Steps

### Step 1: Create CSV File
Create a file named `certificates.csv`:
```csv
participant_name,participant_email,conference_id
John Doe,john@example.com,
Jane Smith,jane@example.com,
Alice Johnson,alice@example.com,
```
*Add all 400+ names to this file*

### Step 2: Run Script
```bash
cd conference/backend
python bulk_add_certificates.py certificates.csv
```

### Step 3: Verify
- Admin: http://localhost:8000/admin/conferences/certificate/
- Frontend: http://localhost:3000/sertifikat

---

## 📁 Files Created

| File | Purpose |
|------|---------|
| `backend/bulk_add_certificates.py` | Main bulk upload script |
| `backend/certificates_template.csv` | CSV template example |
| `backend/create_csv_from_names.py` | Convert text file to CSV |
| `backend/generate_certificates.bat` | Windows batch file |
| `backend/test_bulk_certificates.py` | Test the system |
| `backend/BULK_CERTIFICATES_README.md` | Detailed documentation |
| `CERTIFICATE_BULK_UPLOAD_GUIDE.md` | Complete guide |

---

## 🔧 Common Commands

### Generate from CSV
```bash
python bulk_add_certificates.py your_file.csv
```

### Interactive Mode
```bash
python bulk_add_certificates.py
```

### Test System
```bash
python test_bulk_certificates.py
```

### Convert Text to CSV
```bash
python create_csv_from_names.py names.txt output.csv
```

### Windows Batch
```bash
generate_certificates.bat your_file.csv
```

---

## 📋 CSV Format

**Required:**
- `participant_name` - Full name

**Optional:**
- `participant_email` - Email address
- `conference_id` - Conference UUID (leave empty if not needed)

---

## ✅ What You Get

For each participant:
- ✓ Certificate image with name overlaid
- ✓ Database record with unique certificate number
- ✓ Searchable on frontend
- ✓ Downloadable PDF/image

---

## 🆘 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| Template not found | Check `media/certificates/blue.jpg` exists |
| CSV encoding error | Save as UTF-8 in Excel |
| Already exists | Normal - script skips duplicates |
| Conference not found | Leave conference_id empty or use correct UUID |

---

## 📚 Full Documentation

- **Detailed Guide:** `CERTIFICATE_BULK_UPLOAD_GUIDE.md`
- **Script Docs:** `backend/BULK_CERTIFICATES_README.md`
- **Main README:** `README.md`

---

## 💡 Tips

1. **Test first** with 5-10 certificates
2. **Use UTF-8** encoding for CSV
3. **Backup database** before bulk operations
4. **Check template** exists at `media/certificates/blue.jpg`
5. **Verify results** in Django admin after upload

---

## 🎯 Example Workflow

```bash
# 1. Navigate to backend
cd conference/backend

# 2. Test the system (optional)
python test_bulk_certificates.py

# 3. Prepare your CSV file
# Edit certificates.csv with your 400+ names

# 4. Run bulk upload
python bulk_add_certificates.py certificates.csv

# 5. Check results
# Open http://localhost:8000/admin/conferences/certificate/
```

**Done!** All 400+ certificates are now in the system.
