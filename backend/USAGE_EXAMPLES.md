# Certificate Bulk Upload - Usage Examples

## Real-World Examples

### Example 1: Conference with 400 Participants

**Scenario:** You have a conference with 400 participants and need to generate certificates for all of them.

**Data Source:** Excel file with participant names

**Steps:**

1. **Prepare Excel file:**
   ```
   | participant_name          | participant_email           | conference_id |
   |---------------------------|----------------------------|---------------|
   | Bekmirzayev Behruz        | behruz@example.com         |               |
   | Ibragimova Naylya         | naylya@example.com         |               |
   | Mamanov Jamshid           | jamshid@example.com        |               |
   ... (397 more rows)
   ```

2. **Save as CSV UTF-8:**
   - File → Save As → CSV UTF-8 (Comma delimited)
   - Name it: `conference_participants.csv`

3. **Run the script:**
   ```bash
   cd conference/backend
   python bulk_add_certificates.py conference_participants.csv
   ```

4. **Expected output:**
   ```
   ============================================================
   🎓 BULK CERTIFICATE GENERATOR
   ============================================================
   ✓ Template found: /path/to/media/certificates/blue.jpg
   
   📄 Reading certificates from: conference_participants.csv
   ============================================================
   ✓ Generated certificate for: Bekmirzayev Behruz (CERT-20251114-0001)
   ✓ Generated certificate for: Ibragimova Naylya (CERT-20251114-0002)
   ✓ Generated certificate for: Mamanov Jamshid (CERT-20251114-0003)
   ... (397 more)
   
   ============================================================
   📊 SUMMARY
   ============================================================
   ✓ Successfully generated: 400 certificates
   ✗ Errors: 0
   📁 Certificates saved to: /path/to/media/certificates/generated
   ============================================================
   ```

5. **Verify:**
   - Django Admin: http://localhost:8000/admin/conferences/certificate/
   - Should see 400 certificates listed
   - Each with unique certificate number

---

### Example 2: Multiple Conferences

**Scenario:** You have participants from 3 different conferences.

**Steps:**

1. **Get Conference IDs:**
   - Conference 1: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`
   - Conference 2: `b2c3d4e5-f6a7-8901-bcde-f12345678901`
   - Conference 3: `c3d4e5f6-a7b8-9012-cdef-123456789012`

2. **Create CSV:**
   ```csv
   participant_name,participant_email,conference_id
   John Doe,john@example.com,a1b2c3d4-e5f6-7890-abcd-ef1234567890
   Jane Smith,jane@example.com,a1b2c3d4-e5f6-7890-abcd-ef1234567890
   Bob Wilson,bob@example.com,b2c3d4e5-f6a7-8901-bcde-f12345678901
   Alice Johnson,alice@example.com,c3d4e5f6-a7b8-9012-cdef-123456789012
   ```

3. **Run:**
   ```bash
   python bulk_add_certificates.py multi_conference.csv
   ```

---

### Example 3: From Text File

**Scenario:** You have names in a Word document or text file.

**Steps:**

1. **Create text file `names.txt`:**
   ```
   Bekmirzayev Behruz
   Ibragimova Naylya
   Mamanov Jamshid
   ... (397 more names)
   ```

2. **Convert to CSV:**
   ```bash
   python create_csv_from_names.py names.txt participants.csv
   ```

3. **Generate certificates:**
   ```bash
   python bulk_add_certificates.py participants.csv
   ```

---

### Example 4: Interactive Mode (Small Batch)

**Scenario:** You need to add 10 certificates quickly.

**Steps:**

1. **Run interactive mode:**
   ```bash
   python bulk_add_certificates.py
   ```

2. **Choose option 2** (Add from example list)

3. **Edit the script** to add your names:
   ```python
   example_participants = [
       "Name 1",
       "Name 2",
       "Name 3",
       "Name 4",
       "Name 5",
       "Name 6",
       "Name 7",
       "Name 8",
       "Name 9",
       "Name 10",
   ]
   ```

4. **Run again** and select option 2

---

### Example 5: Programmatic Usage

**Scenario:** You want to integrate certificate generation into your own script.

**Create custom script:**

```python
import os
import sys

sys.path.append('.')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'conference_backend.settings')
import django
django.setup()

from bulk_add_certificates import bulk_add_from_list
from django.conf import settings

# Your participant data (could come from database, API, etc.)
participants = [
    {"participant_name": "John Doe", "participant_email": "john@example.com"},
    {"participant_name": "Jane Smith", "participant_email": "jane@example.com"},
    # ... 398 more
]

template_path = os.path.join(settings.MEDIA_ROOT, 'certificates', 'blue.jpg')

# Generate certificates
success, errors = bulk_add_from_list(participants, template_path)

print(f"✓ Generated {success} certificates")
print(f"✗ Errors: {errors}")
```

---

### Example 6: Batch Processing Large Files

**Scenario:** You have 2000 participants and want to process in batches.

**Steps:**

1. **Split CSV into batches:**
   ```bash
   # Windows PowerShell
   Get-Content large_file.csv | Select-Object -First 501 | Set-Content batch1.csv
   Get-Content large_file.csv | Select-Object -Skip 501 -First 500 | Set-Content batch2.csv
   Get-Content large_file.csv | Select-Object -Skip 1001 -First 500 | Set-Content batch3.csv
   Get-Content large_file.csv | Select-Object -Skip 1501 | Set-Content batch4.csv
   ```

2. **Process each batch:**
   ```bash
   python bulk_add_certificates.py batch1.csv
   python bulk_add_certificates.py batch2.csv
   python bulk_add_certificates.py batch3.csv
   python bulk_add_certificates.py batch4.csv
   ```

---

### Example 7: Re-generating Certificates

**Scenario:** You need to regenerate certificates with updated template.

**Steps:**

1. **Delete old certificates:**
   - Go to Django Admin
   - Select certificates to regenerate
   - Delete them

2. **Update template:**
   - Replace `media/certificates/blue.jpg` with new template

3. **Re-run script:**
   ```bash
   python bulk_add_certificates.py participants.csv
   ```

---

### Example 8: Testing Before Bulk Upload

**Scenario:** You want to test with a few certificates first.

**Steps:**

1. **Create test CSV:**
   ```csv
   participant_name,participant_email,conference_id
   Test User 1,test1@example.com,
   Test User 2,test2@example.com,
   Test User 3,test3@example.com,
   ```

2. **Run test:**
   ```bash
   python bulk_add_certificates.py test.csv
   ```

3. **Verify in admin:**
   - Check certificates look correct
   - Download and verify image quality
   - Check name positioning

4. **If good, proceed with full upload:**
   ```bash
   python bulk_add_certificates.py full_list.csv
   ```

---

### Example 9: Using Windows Batch File

**Scenario:** You prefer double-clicking a file instead of command line.

**Steps:**

1. **Place CSV in backend folder:**
   - Copy `participants.csv` to `conference/backend/`

2. **Double-click:**
   - `generate_certificates.bat`

3. **When prompted, enter:**
   - `participants.csv`

4. **Wait for completion**

---

### Example 10: Handling Errors

**Scenario:** Some certificates fail to generate.

**Example output:**
```
✓ Generated certificate for: John Doe (CERT-20251114-0001)
✗ Error generating certificate for Jane Smith: Invalid character in name
✓ Generated certificate for: Bob Wilson (CERT-20251114-0002)
⚠️  Certificate already exists for: Alice Johnson

📊 SUMMARY
✓ Successfully generated: 2 certificates
✗ Errors: 1
```

**Steps:**

1. **Review errors** in the output
2. **Fix data issues** in CSV
3. **Re-run script** (will skip already generated certificates)

---

## Common Patterns

### Pattern 1: CSV from Database Export

```sql
-- Export from database
SELECT 
    CONCAT(first_name, ' ', last_name) as participant_name,
    email as participant_email,
    conference_id
FROM registrations
WHERE conference_id = 'your-conference-id'
INTO OUTFILE 'participants.csv'
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\n';
```

Then run:
```bash
python bulk_add_certificates.py participants.csv
```

---

### Pattern 2: From Registration System

```python
# Get registrations from database
from conferences.models import ConferenceRegistration

registrations = ConferenceRegistration.objects.filter(
    conference_id='your-conference-id',
    is_approved=True
)

# Create participant list
participants = [
    {
        "participant_name": f"{reg.first_name} {reg.last_name}",
        "participant_email": reg.email,
        "conference_id": str(reg.conference_id)
    }
    for reg in registrations
]

# Generate certificates
from bulk_add_certificates import bulk_add_from_list
from django.conf import settings
import os

template_path = os.path.join(settings.MEDIA_ROOT, 'certificates', 'blue.jpg')
success, errors = bulk_add_from_list(participants, template_path)
```

---

### Pattern 3: Scheduled Generation

Create a management command for scheduled certificate generation:

```python
# conferences/management/commands/generate_certificates.py
from django.core.management.base import BaseCommand
from conferences.models import ConferenceRegistration
from bulk_add_certificates import add_certificate
import os
from django.conf import settings

class Command(BaseCommand):
    help = 'Generate certificates for approved registrations'

    def handle(self, *args, **options):
        template_path = os.path.join(settings.MEDIA_ROOT, 'certificates', 'blue.jpg')
        
        registrations = ConferenceRegistration.objects.filter(
            is_approved=True
        ).exclude(
            email__in=Certificate.objects.values_list('participant_email', flat=True)
        )
        
        for reg in registrations:
            add_certificate(
                participant_name=f"{reg.first_name} {reg.last_name}",
                participant_email=reg.email,
                conference_id=reg.conference_id,
                template_path=template_path
            )
```

Run with:
```bash
python manage.py generate_certificates
```

---

## Tips & Tricks

### Tip 1: Preview Before Bulk Upload
Generate 1-2 test certificates first to verify template and positioning.

### Tip 2: Use Descriptive Filenames
Name your CSV files descriptively: `conference_2024_international_participants.csv`

### Tip 3: Keep Backups
Save a copy of your CSV file before processing.

### Tip 4: Check Duplicates
The script automatically skips duplicates, so it's safe to run multiple times.

### Tip 5: Monitor Disk Space
400 certificates ≈ 40-80 MB (depending on template size)

---

## Verification Checklist

After bulk upload, verify:

- [ ] All certificates appear in Django admin
- [ ] Certificate numbers are unique and sequential
- [ ] Certificate files exist in `media/certificates/generated/`
- [ ] Names are correctly positioned on certificates
- [ ] Certificates are searchable on frontend
- [ ] Download links work
- [ ] Email addresses are correct (if provided)
- [ ] Conference associations are correct (if provided)

---

## Performance Notes

- **100 certificates:** ~30 seconds
- **400 certificates:** ~2 minutes
- **1000 certificates:** ~5 minutes

*Times may vary based on system performance and template size*
