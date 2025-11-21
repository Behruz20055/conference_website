# Certificate Bulk Upload System - Flow Diagram

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     INPUT SOURCES                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │   CSV    │  │  Excel   │  │   Text   │  │  Python  │       │
│  │   File   │  │   File   │  │   File   │  │   List   │       │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘       │
│       │             │              │             │              │
│       └─────────────┴──────────────┴─────────────┘              │
│                          │                                       │
└──────────────────────────┼───────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│              BULK_ADD_CERTIFICATES.PY                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  1. Read participant data                                        │
│  2. Validate format                                              │
│  3. Check for duplicates                                         │
│  4. For each participant:                                        │
│     ├─ Generate certificate image                                │
│     ├─ Save to disk                                              │
│     ├─ Create database record                                    │
│     └─ Generate unique certificate number                        │
│  5. Report progress and errors                                   │
│                                                                   │
└──────────────────────────┬───────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                      OUTPUTS                                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌────────────────────┐  ┌────────────────────┐                │
│  │  Database Records  │  │  Certificate Files │                │
│  ├────────────────────┤  ├────────────────────┤                │
│  │ • Name             │  │ • JPG images       │                │
│  │ • Email            │  │ • High quality     │                │
│  │ • Cert Number      │  │ • Name overlaid    │                │
│  │ • Conference       │  │ • Saved to disk    │                │
│  │ • Issue Date       │  │                    │                │
│  └────────┬───────────┘  └────────┬───────────┘                │
│           │                       │                              │
└───────────┼───────────────────────┼──────────────────────────────┘
            │                       │
            ▼                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                    ACCESS POINTS                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────┐  ┌──────────────────┐                    │
│  │  Django Admin    │  │  Frontend        │                    │
│  ├──────────────────┤  ├──────────────────┤                    │
│  │ • View all certs │  │ • Search by name │                    │
│  │ • Edit records   │  │ • Download cert  │                    │
│  │ • Delete certs   │  │ • View details   │                    │
│  │ • Bulk actions   │  │ • User-friendly  │                    │
│  └──────────────────┘  └──────────────────┘                    │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow

```
CSV File                    Script                      Database
────────                    ──────                      ────────

participant_name ──────┐
participant_email ─────┼──> Read & Validate ──────> Certificate Record
conference_id ─────────┘                                  │
                                                          │
                                                          ├─ participant_name
                                                          ├─ participant_email
                                                          ├─ certificate_number
                                                          ├─ certificate_file
                                                          ├─ conference_id
                                                          ├─ issue_date
                                                          └─ is_active


Template Image              Script                      Generated Image
──────────────              ──────                      ───────────────

blue.jpg ──────────────> Add Name Text ──────────> certificate_Name.jpg
                         (Centered)                     │
                         (Uppercase)                    │
                         (Styled)                       └─> Saved to disk
```

---

## Process Flow

```
START
  │
  ▼
┌─────────────────────┐
│ Load CSV File       │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ Validate Headers    │
│ (participant_name)  │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ For Each Row:       │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐      ┌──────────────────┐
│ Check Duplicate?    │─YES─>│ Skip & Continue  │
└──────┬──────────────┘      └──────────────────┘
       │ NO
       ▼
┌─────────────────────┐
│ Load Template       │
│ (blue.jpg)          │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ Calculate Position  │
│ (Center text)       │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ Add Name to Image   │
│ (Uppercase, Styled) │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ Save Image to Disk  │
│ (generated/)        │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ Generate Cert #     │
│ (CERT-DATE-####)    │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ Create DB Record    │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ Log Success         │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ More Rows?          │
└──────┬──────────────┘
       │ YES (loop back)
       │
       │ NO
       ▼
┌─────────────────────┐
│ Print Summary       │
│ (Success/Errors)    │
└──────┬──────────────┘
       │
       ▼
      END
```

---

## Component Interaction

```
┌──────────────────────────────────────────────────────────────┐
│                        USER                                   │
└────────────────────┬─────────────────────────────────────────┘
                     │
                     │ Provides CSV
                     ▼
┌──────────────────────────────────────────────────────────────┐
│                  BULK SCRIPT                                  │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  bulk_add_certificates.py                              │  │
│  │  ├─ bulk_add_from_csv()                                │  │
│  │  ├─ bulk_add_from_list()                               │  │
│  │  ├─ add_certificate()                                  │  │
│  │  ├─ generate_certificate_image()                       │  │
│  │  └─ save_certificate_file()                            │  │
│  └────────────────────────────────────────────────────────┘  │
└────────┬──────────────────────┬──────────────────────────────┘
         │                      │
         │ Uses                 │ Uses
         ▼                      ▼
┌─────────────────┐    ┌─────────────────┐
│  Django Models  │    │  Pillow (PIL)   │
│  ├─ Certificate │    │  ├─ Image       │
│  ├─ Conference  │    │  ├─ ImageDraw   │
│  └─ ...         │    │  └─ ...         │
└────────┬────────┘    └────────┬────────┘
         │                      │
         │ Saves to             │ Generates
         ▼                      ▼
┌─────────────────┐    ┌─────────────────┐
│    Database     │    │   File System   │
│  (SQLite/       │    │  (media/        │
│   PostgreSQL)   │    │   certificates/ │
│                 │    │   generated/)   │
└────────┬────────┘    └────────┬────────┘
         │                      │
         │ Accessed by          │ Served by
         ▼                      ▼
┌──────────────────────────────────────────┐
│           Django Admin                    │
│  • View certificates                      │
│  • Edit records                           │
│  • Bulk actions                           │
└────────┬─────────────────────────────────┘
         │
         │ API
         ▼
┌──────────────────────────────────────────┐
│         Next.js Frontend                  │
│  • Search certificates                    │
│  • Download certificates                  │
│  • View details                           │
└──────────────────────────────────────────┘
```

---

## File Structure

```
conference/
│
├── backend/
│   ├── media/
│   │   └── certificates/
│   │       ├── blue.jpg                    ← Template
│   │       └── generated/                  ← Output
│   │           ├── certificate_Name1.jpg
│   │           ├── certificate_Name2.jpg
│   │           └── ...
│   │
│   ├── conferences/
│   │   ├── models.py                       ← Certificate model
│   │   ├── views.py                        ← API endpoints
│   │   ├── admin.py                        ← Admin interface
│   │   └── serializers.py                  ← API serializers
│   │
│   ├── bulk_add_certificates.py            ← Main script
│   ├── create_csv_from_names.py            ← Helper script
│   ├── test_bulk_certificates.py           ← Test script
│   ├── generate_certificates.bat           ← Windows batch
│   ├── certificates_template.csv           ← CSV template
│   │
│   └── Documentation/
│       ├── BULK_CERTIFICATES_README.md
│       ├── USAGE_EXAMPLES.md
│       └── SYSTEM_FLOW.md                  ← This file
│
├── app/
│   └── sertifikat/
│       └── page.tsx                        ← Frontend page
│
└── Documentation/
    ├── CERTIFICATE_SYSTEM_SUMMARY.md
    ├── CERTIFICATE_BULK_UPLOAD_GUIDE.md
    └── QUICK_START_CERTIFICATES.md
```

---

## Execution Flow Example

### Input: CSV with 3 participants

```csv
participant_name,participant_email,conference_id
John Doe,john@example.com,
Jane Smith,jane@example.com,
Bob Wilson,bob@example.com,
```

### Execution:

```
$ python bulk_add_certificates.py participants.csv

============================================================
🎓 BULK CERTIFICATE GENERATOR
============================================================
✓ Template found: /path/to/media/certificates/blue.jpg

📄 Reading certificates from: participants.csv
============================================================

Processing Row 1:
  ├─ Name: John Doe
  ├─ Check duplicate: No
  ├─ Load template: ✓
  ├─ Calculate position: X=1905, Y=1330
  ├─ Add text: "JOHN DOE"
  ├─ Save image: certificate_John_Doe.jpg
  ├─ Generate number: CERT-20251114-0001
  ├─ Create DB record: ✓
  └─ ✓ Generated certificate for: John Doe (CERT-20251114-0001)

Processing Row 2:
  ├─ Name: Jane Smith
  ├─ Check duplicate: No
  ├─ Load template: ✓
  ├─ Calculate position: X=1905, Y=1330
  ├─ Add text: "JANE SMITH"
  ├─ Save image: certificate_Jane_Smith.jpg
  ├─ Generate number: CERT-20251114-0002
  ├─ Create DB record: ✓
  └─ ✓ Generated certificate for: Jane Smith (CERT-20251114-0002)

Processing Row 3:
  ├─ Name: Bob Wilson
  ├─ Check duplicate: No
  ├─ Load template: ✓
  ├─ Calculate position: X=1905, Y=1330
  ├─ Add text: "BOB WILSON"
  ├─ Save image: certificate_Bob_Wilson.jpg
  ├─ Generate number: CERT-20251114-0003
  ├─ Create DB record: ✓
  └─ ✓ Generated certificate for: Bob Wilson (CERT-20251114-0003)

============================================================
📊 SUMMARY
============================================================
✓ Successfully generated: 3 certificates
✗ Errors: 0
📁 Certificates saved to: /path/to/media/certificates/generated
============================================================
```

### Output:

**Database:**
```
Certificate Table:
┌────┬──────────────┬───────────────────┬──────────────────────┬────────────────────┐
│ ID │ Name         │ Email             │ Certificate Number   │ Certificate File   │
├────┼──────────────┼───────────────────┼──────────────────────┼────────────────────┤
│ 1  │ John Doe     │ john@example.com  │ CERT-20251114-0001   │ certificates/...   │
│ 2  │ Jane Smith   │ jane@example.com  │ CERT-20251114-0002   │ certificates/...   │
│ 3  │ Bob Wilson   │ bob@example.com   │ CERT-20251114-0003   │ certificates/...   │
└────┴──────────────┴───────────────────┴──────────────────────┴────────────────────┘
```

**File System:**
```
media/certificates/generated/
├── certificate_John_Doe.jpg
├── certificate_Jane_Smith.jpg
└── certificate_Bob_Wilson.jpg
```

---

## Error Handling Flow

```
┌─────────────────────┐
│ Process Row         │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ Try to Generate     │
└──────┬──────────────┘
       │
       ├─ Success ──────────> Log Success
       │                      Continue to Next
       │
       └─ Error ───┐
                   │
                   ▼
            ┌──────────────────┐
            │ Error Type?      │
            └──────┬───────────┘
                   │
                   ├─ Duplicate ──────> Skip, Log Warning
                   │
                   ├─ Template Missing ─> Stop, Show Error
                   │
                   ├─ Invalid Name ────> Skip, Log Error
                   │
                   └─ Other ───────────> Skip, Log Error
                                         Continue to Next
```

---

## Integration Points

```
┌──────────────────────────────────────────────────────────────┐
│                    External Systems                           │
└────────────────────┬─────────────────────────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────────────────────────┐
│  Registration System                                          │
│  ├─ ConferenceRegistration model                             │
│  ├─ Approved registrations                                   │
│  └─ Export to CSV ────────────────┐                          │
└───────────────────────────────────┼──────────────────────────┘
                                    │
                                    ▼
┌──────────────────────────────────────────────────────────────┐
│  Bulk Certificate Generator                                   │
│  ├─ Read CSV                                                  │
│  ├─ Generate certificates                                     │
│  └─ Create records ───────────────┐                          │
└───────────────────────────────────┼──────────────────────────┘
                                    │
                                    ▼
┌──────────────────────────────────────────────────────────────┐
│  Certificate System                                           │
│  ├─ Database records                                          │
│  ├─ Certificate files                                         │
│  └─ API endpoints ────────────────┐                          │
└───────────────────────────────────┼──────────────────────────┘
                                    │
                                    ▼
┌──────────────────────────────────────────────────────────────┐
│  Frontend                                                     │
│  ├─ Search interface                                          │
│  ├─ Download functionality                                    │
│  └─ User access                                               │
└──────────────────────────────────────────────────────────────┘
```

---

This flow diagram shows how all components work together to provide a complete bulk certificate generation system.
