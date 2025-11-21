# 📋 Certificate Bulk Upload - Checklist

Use this checklist to ensure successful bulk certificate generation.

---

## Pre-Upload Checklist

### ✅ System Requirements

- [ ] Python 3.x installed
- [ ] Django environment set up
- [ ] Backend server can run (`python manage.py runserver`)
- [ ] Pillow (PIL) library installed
- [ ] Database is accessible

### ✅ Files and Templates

- [ ] Certificate template exists at `backend/media/certificates/blue.jpg`
- [ ] Template is correct size and format (JPG)
- [ ] Template looks professional and correct
- [ ] Scripts are in place:
  - [ ] `backend/bulk_add_certificates.py`
  - [ ] `backend/create_csv_from_names.py`
  - [ ] `backend/test_bulk_certificates.py`

### ✅ Data Preparation

- [ ] Participant list is complete (all 400+ names)
- [ ] Names are spelled correctly
- [ ] Names are in proper format (First Last)
- [ ] CSV file is created with correct headers:
  - [ ] `participant_name` (required)
  - [ ] `participant_email` (optional)
  - [ ] `conference_id` (optional)
- [ ] CSV is saved as UTF-8 encoding
- [ ] CSV file is in `backend/` directory

### ✅ Testing

- [ ] Test script runs successfully: `python test_bulk_certificates.py`
- [ ] Test with 3-5 certificates first
- [ ] Verify test certificates in Django admin
- [ ] Check test certificate images look correct
- [ ] Test download from frontend works
- [ ] Names are properly centered on certificates

---

## Upload Checklist

### ✅ Before Running Script

- [ ] Database backup created (optional but recommended)
- [ ] CSV file path is correct
- [ ] Terminal/command prompt is in `backend/` directory
- [ ] Django environment is activated (if using virtual environment)

### ✅ Running the Script

- [ ] Command is correct: `python bulk_add_certificates.py your_file.csv`
- [ ] Script starts without errors
- [ ] Progress is being displayed
- [ ] No critical errors in output
- [ ] Script completes successfully

### ✅ During Execution

- [ ] Monitor console output for errors
- [ ] Note any warnings or skipped certificates
- [ ] Check disk space is sufficient
- [ ] Don't interrupt the process

---

## Post-Upload Checklist

### ✅ Verify Database Records

- [ ] Open Django admin: http://localhost:8000/admin/conferences/certificate/
- [ ] Total count matches expected (e.g., 400 certificates)
- [ ] Certificate numbers are unique
- [ ] Certificate numbers follow format: `CERT-YYYYMMDD-####`
- [ ] Participant names are correct
- [ ] Email addresses are correct (if provided)
- [ ] Conference associations are correct (if provided)
- [ ] All certificates are marked as active (`is_active=True`)
- [ ] Issue dates are correct

### ✅ Verify Certificate Files

- [ ] Navigate to `backend/media/certificates/generated/`
- [ ] File count matches database record count
- [ ] Files are named correctly: `certificate_Name.jpg`
- [ ] Files are not empty (check file sizes)
- [ ] Open 5-10 random certificates
- [ ] Names appear correctly on certificates
- [ ] Names are centered properly
- [ ] Text is readable and clear
- [ ] Image quality is good

### ✅ Test Frontend Access

- [ ] Open frontend: http://localhost:3000/sertifikat
- [ ] Search for a participant by name
- [ ] Certificate appears in search results
- [ ] Certificate details are correct:
  - [ ] Participant name
  - [ ] Certificate number
  - [ ] Issue date
- [ ] Download button works
- [ ] Downloaded certificate opens correctly
- [ ] Downloaded certificate looks professional

### ✅ Spot Check (Random Verification)

Select 10 random certificates and verify:

1. Certificate #1: _______________
   - [ ] Name correct
   - [ ] File exists
   - [ ] Searchable on frontend
   - [ ] Downloadable

2. Certificate #2: _______________
   - [ ] Name correct
   - [ ] File exists
   - [ ] Searchable on frontend
   - [ ] Downloadable

3. Certificate #3: _______________
   - [ ] Name correct
   - [ ] File exists
   - [ ] Searchable on frontend
   - [ ] Downloadable

4. Certificate #4: _______________
   - [ ] Name correct
   - [ ] File exists
   - [ ] Searchable on frontend
   - [ ] Downloadable

5. Certificate #5: _______________
   - [ ] Name correct
   - [ ] File exists
   - [ ] Searchable on frontend
   - [ ] Downloadable

6. Certificate #6: _______________
   - [ ] Name correct
   - [ ] File exists
   - [ ] Searchable on frontend
   - [ ] Downloadable

7. Certificate #7: _______________
   - [ ] Name correct
   - [ ] File exists
   - [ ] Searchable on frontend
   - [ ] Downloadable

8. Certificate #8: _______________
   - [ ] Name correct
   - [ ] File exists
   - [ ] Searchable on frontend
   - [ ] Downloadable

9. Certificate #9: _______________
   - [ ] Name correct
   - [ ] File exists
   - [ ] Searchable on frontend
   - [ ] Downloadable

10. Certificate #10: _______________
    - [ ] Name correct
    - [ ] File exists
    - [ ] Searchable on frontend
    - [ ] Downloadable

---

## Error Resolution Checklist

### ✅ If Errors Occurred

- [ ] Review console output for error messages
- [ ] Note which certificates failed
- [ ] Check error types:
  - [ ] Duplicate names (normal, can skip)
  - [ ] Invalid characters in names
  - [ ] Template not found
  - [ ] Database errors
  - [ ] File system errors
- [ ] Fix data issues in CSV
- [ ] Re-run script (will skip already generated certificates)
- [ ] Verify all certificates generated successfully

### ✅ Common Issues Resolution

**Template not found:**
- [ ] Check `media/certificates/blue.jpg` exists
- [ ] Verify file path is correct
- [ ] Ensure file is readable

**CSV encoding error:**
- [ ] Re-save CSV as UTF-8
- [ ] Check for special characters
- [ ] Verify CSV format is correct

**Duplicate certificates:**
- [ ] Review which names are duplicates
- [ ] Decide if duplicates should be kept or removed
- [ ] Delete old certificates from admin if needed
- [ ] Re-run script

**Names not centered:**
- [ ] Check template dimensions
- [ ] Verify text position settings
- [ ] Test with different name lengths
- [ ] Adjust `calculate_text_position()` if needed

---

## Final Verification Checklist

### ✅ System Health

- [ ] Django admin is accessible
- [ ] Frontend is accessible
- [ ] No error messages in console
- [ ] Database is not corrupted
- [ ] Disk space is sufficient

### ✅ Data Integrity

- [ ] All expected certificates are present
- [ ] No duplicate certificate numbers
- [ ] All files are accessible
- [ ] All database records are valid
- [ ] No orphaned files or records

### ✅ User Experience

- [ ] Search functionality works
- [ ] Download functionality works
- [ ] Certificates look professional
- [ ] Names are readable
- [ ] Certificate numbers are visible
- [ ] Issue dates are correct

### ✅ Documentation

- [ ] Keep copy of original CSV file
- [ ] Document any issues encountered
- [ ] Note any certificates that needed manual intervention
- [ ] Record total count of certificates generated
- [ ] Save summary output from script

---

## Deployment Checklist (If Going to Production)

### ✅ Before Production

- [ ] All certificates verified in development
- [ ] Backup production database
- [ ] Test on staging environment first
- [ ] Verify production template exists
- [ ] Check production disk space
- [ ] Plan for downtime if needed

### ✅ Production Upload

- [ ] Upload CSV to production server
- [ ] Run script on production
- [ ] Monitor execution
- [ ] Verify results
- [ ] Test frontend access
- [ ] Announce to users

### ✅ Post-Production

- [ ] Monitor for user issues
- [ ] Check server logs
- [ ] Verify download counts
- [ ] Collect user feedback
- [ ] Document any issues

---

## Maintenance Checklist

### ✅ Regular Maintenance

- [ ] Monitor disk space usage
- [ ] Check for orphaned files
- [ ] Verify database integrity
- [ ] Review error logs
- [ ] Update documentation if needed

### ✅ Future Uploads

- [ ] Use this checklist again
- [ ] Update CSV template if needed
- [ ] Test with small batch first
- [ ] Keep records of all uploads

---

## Sign-Off

**Upload Date:** _______________

**Total Certificates:** _______________

**Success Count:** _______________

**Error Count:** _______________

**Verified By:** _______________

**Notes:**
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________

**Status:** 
- [ ] ✅ All checks passed - Ready for production
- [ ] ⚠️ Minor issues - Documented and resolved
- [ ] ❌ Major issues - Needs attention

---

## Quick Reference

**Test Command:**
```bash
python test_bulk_certificates.py
```

**Upload Command:**
```bash
python bulk_add_certificates.py your_file.csv
```

**Verify Locations:**
- Admin: http://localhost:8000/admin/conferences/certificate/
- Frontend: http://localhost:3000/sertifikat
- Files: `backend/media/certificates/generated/`

**Documentation:**
- Quick Start: `QUICK_START_CERTIFICATES.md`
- Full Guide: `CERTIFICATE_BULK_UPLOAD_GUIDE.md`
- Examples: `backend/USAGE_EXAMPLES.md`

---

**Print this checklist and check off items as you complete them!**
