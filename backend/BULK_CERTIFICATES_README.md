# Bulk Certificate Generator

This script allows you to add 400+ certificates at once to the database with automatic image generation.

## Features

- ✅ Bulk import from CSV files
- ✅ Automatic certificate image generation
- ✅ Duplicate detection (skips existing certificates)
- ✅ Progress tracking with detailed output
- ✅ Error handling and reporting
- ✅ Support for conference assignment
- ✅ Email address storage (optional)

## Quick Start

### Method 1: Using CSV File (Recommended for 400+ certificates)

1. **Prepare your CSV file** with participant data:
   ```csv
   participant_name,participant_email,conference_id
   John Doe,john@example.com,
   Jane Smith,jane@example.com,
   Alice Johnson,alice@example.com,
   ```

2. **Run the script**:
   ```bash
   cd backend
   python bulk_add_certificates.py your_certificates.csv
   ```

### Method 2: Using Python List (For smaller batches)

Edit the script and add your participants directly:

```python
participants = [
    "John Doe",
    "Jane Smith",
    {"participant_name": "Alice Johnson", "participant_email": "alice@example.com"},
]
```

Then run:
```bash
python bulk_add_certificates.py
```

## CSV File Format

### Required Column:
- `participant_name` - Full name of the participant (required)

### Optional Columns:
- `participant_email` - Email address for verification
- `conference_id` - UUID of the conference (leave empty if not associated with specific conference)

### Example CSV:
```csv
participant_name,participant_email,conference_id
Bekmirzayev Behruz,behruz@example.com,a1b2c3d4-e5f6-7890-abcd-ef1234567890
Ibragimova Naylya,naylya@example.com,a1b2c3d4-e5f6-7890-abcd-ef1234567890
Mamanov Jamshid,jamshid@example.com,
```

## Getting Conference IDs

To associate certificates with a specific conference:

1. Go to Django Admin: http://localhost:8000/admin/
2. Navigate to **Conferences**
3. Click on the conference you want
4. Copy the UUID from the URL (e.g., `a1b2c3d4-e5f6-7890-abcd-ef1234567890`)
5. Paste it in the `conference_id` column of your CSV

## Usage Examples

### Example 1: Basic CSV Import
```bash
python bulk_add_certificates.py participants.csv
```

### Example 2: Interactive Mode
```bash
python bulk_add_certificates.py
# Then follow the prompts
```

### Example 3: From Excel
1. Create your list in Excel with columns: `participant_name`, `participant_email`, `conference_id`
2. Save as CSV (UTF-8)
3. Run: `python bulk_add_certificates.py your_file.csv`

## Output

The script will:
1. ✓ Generate certificate images with names overlaid on the template
2. ✓ Save images to `media/certificates/generated/`
3. ✓ Create database records for each certificate
4. ✓ Assign unique certificate numbers (format: `CERT-YYYYMMDD-0001`)
5. ✓ Display progress and summary

### Sample Output:
```
============================================================
🎓 BULK CERTIFICATE GENERATOR
============================================================
✓ Template found: /path/to/media/certificates/blue.jpg

📄 Reading certificates from: participants.csv
============================================================
✓ Generated certificate for: John Doe (CERT-20251114-0001)
✓ Generated certificate for: Jane Smith (CERT-20251114-0002)
⚠️  Certificate already exists for: Alice Johnson
✓ Generated certificate for: Bob Wilson (CERT-20251114-0003)

============================================================
📊 SUMMARY
============================================================
✓ Successfully generated: 3 certificates
✗ Errors: 1
📁 Certificates saved to: /path/to/media/certificates/generated
============================================================
```

## Troubleshooting

### Error: "Certificate template not found"
**Solution**: Ensure `media/certificates/blue.jpg` exists. This is the template image used for all certificates.

### Error: "Conference not found"
**Solution**: Check that the conference UUID in your CSV is correct. You can leave this column empty if not needed.

### Error: "Certificate already exists"
**Solution**: The script automatically skips duplicates. This is not an error, just a notification.

### CSV Encoding Issues
**Solution**: Save your CSV as UTF-8 encoding. In Excel: File → Save As → CSV UTF-8 (Comma delimited)

## Advanced Usage

### Programmatic Usage

You can also import and use the functions in your own scripts:

```python
from bulk_add_certificates import bulk_add_from_list, bulk_add_from_csv

# Method 1: From list
participants = ["Name 1", "Name 2", "Name 3"]
success, errors = bulk_add_from_list(participants, template_path, conference_id=None)

# Method 2: From CSV
success, errors = bulk_add_from_csv('file.csv', template_path)
```

### Batch Processing Large Files

For very large files (1000+ certificates), consider splitting into smaller batches:

```bash
# Split CSV into batches of 500
split -l 500 large_file.csv batch_

# Process each batch
python bulk_add_certificates.py batch_aa
python bulk_add_certificates.py batch_ab
python bulk_add_certificates.py batch_ac
```

## Certificate Template

The script uses `media/certificates/blue.jpg` as the template. The participant name is:
- Positioned at coordinates: X=2055 (centered), Y=1330
- Font size: 80
- Color: #00334d (dark blue)
- Style: UPPERCASE with stroke

To customize, edit the `generate_certificate_image()` function in the script.

## Verification

After running the script, verify certificates:

1. **Django Admin**: http://localhost:8000/admin/conferences/certificate/
2. **Frontend**: http://localhost:3000/sertifikat
3. **Files**: Check `media/certificates/generated/` directory

## Notes

- Certificate numbers are auto-generated and unique
- Duplicate names are detected and skipped
- All certificates are set to `is_active=True` by default
- Generated images are saved as high-quality JPEGs (95% quality)
- The script is safe to run multiple times (won't create duplicates)

## Support

For issues or questions:
1. Check the error messages in the console output
2. Verify your CSV format matches the template
3. Ensure the certificate template exists
4. Check Django admin for created certificates
