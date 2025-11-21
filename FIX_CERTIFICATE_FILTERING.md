# 🔧 Fix: Certificate Page Filtering by Conference

## Problem

The certificate page (`/sertifikat`) was showing ALL certificates from ALL conferences without filtering. When users navigated from a specific conference's materials page to certificates, they should only see certificates for that conference.

---

## Solution

### Changes Made

#### 1. Updated Certificate Page (`app/sertifikat/page.tsx`)

**Added:**
- Conference slug parameter from URL
- Conference data fetching
- Conference filter display
- Filtered search by conference

**Key Changes:**
```typescript
// Get conference from URL parameter
const params = new URLSearchParams(window.location.search)
const slug = params.get("conference")

// Pass conference ID to search
const response = await certificateApi.searchParticipant(participantName, conferenceId)

// Show conference filter badge
{conference && (
  <div className="inline-flex items-center px-4 py-2 bg-primary/10 rounded-full">
    <Filter className="w-4 h-4 mr-2 text-primary" />
    <span className="text-sm font-medium text-primary">
      {conference.title_uz}
    </span>
  </div>
)}
```

#### 2. Updated Materials Page (`app/conference/[slug]/materials/page.tsx`)

**Changed certificate navigation to include conference parameter:**

```typescript
// BEFORE
const handleCertificateClick = () => {
  router.push('/sertifikat')
}

// AFTER
const handleCertificateClick = () => {
  router.push(`/sertifikat?conference=${conferenceSlug}`)
}
```

**Also updated certificate material download:**
```typescript
// BEFORE
if (material.material_type === 'certificate_info') {
  window.location.href = '/sertifikat'
  return
}

// AFTER
if (material.material_type === 'certificate_info') {
  window.location.href = `/sertifikat?conference=${conferenceSlug}`
  return
}
```

---

## How It Works Now

### User Flow:

1. **User visits conference page:**
   ```
   /xalqaro/filologik-tadqiqotlar
   ```

2. **Clicks "Konferensiya materiallari":**
   ```
   /conference/filologik-tadqiqotlar/materials
   ```

3. **Clicks "Sertifikat" button:**
   ```
   /sertifikat?conference=filologik-tadqiqotlar
   ```

4. **Certificate page loads with filter:**
   - Shows conference name badge
   - Only searches certificates for that conference
   - User searches their name
   - Only certificates from that conference are returned

### API Flow:

```typescript
// Certificate search with conference filter
certificateApi.searchParticipant(
  participantName: "John Doe",
  conferenceId: "uuid-of-conference"  // ← Filters by conference
)

// Backend filters certificates:
// SELECT * FROM certificates 
// WHERE participant_name LIKE '%John Doe%' 
// AND conference_id = 'uuid-of-conference'
```

---

## Features

### ✅ Conference-Specific Filtering
- Certificates are filtered by conference when accessed from conference materials
- Shows which conference is being filtered

### ✅ Global Search (Optional)
- If no conference parameter, shows all certificates
- Useful for admin or general certificate search

### ✅ Visual Feedback
- Conference name badge shows active filter
- Search results message includes conference name

### ✅ Proper Navigation
- All certificate links from materials page include conference parameter
- Header navigation maintains conference context

---

## Testing

### Test Case 1: From Conference Materials

1. Go to: `/xalqaro/filologik-tadqiqotlar`
2. Click "Konferensiya materiallari"
3. Click "Sertifikat" button
4. Should see: `/sertifikat?conference=filologik-tadqiqotlar`
5. Should show conference name badge
6. Search should only return certificates from that conference ✅

### Test Case 2: Direct Access (No Filter)

1. Go to: `/sertifikat` (no parameter)
2. Should show all certificates
3. No conference badge shown
4. Search returns certificates from all conferences ✅

### Test Case 3: Different Conferences

1. Go to conference A materials → certificates
2. Search "John Doe" → finds certificate from conference A
3. Go to conference B materials → certificates
4. Search "John Doe" → finds certificate from conference B (different one)
5. Each conference shows only its own certificates ✅

---

## Admin Integration

### In Django Admin:

When creating/editing certificates, admin can:
1. Select which conference the certificate belongs to
2. Leave conference empty for general certificates
3. Certificates with conference assigned will only show when filtering by that conference

### Certificate Model:
```python
class Certificate(models.Model):
    conference = models.ForeignKey(
        Conference, 
        on_delete=models.CASCADE, 
        related_name='certificates',
        null=True,  # ← Can be null for general certificates
        blank=True
    )
    participant_name = models.CharField(max_length=200)
    certificate_file = models.ImageField(upload_to='certificates/')
    # ...
```

---

## URL Structure

### Certificate Page URLs:

```
# All certificates (no filter)
/sertifikat

# Filtered by conference
/sertifikat?conference=filologik-tadqiqotlar
/sertifikat?conference=ijtimoiy-bilimlar
/sertifikat?conference=any-conference-slug
```

### Navigation Flow:

```
Conference Page
    ↓
Materials Page
    ↓
Certificate Page (with conference filter)
```

---

## Files Changed

1. **`conference/app/sertifikat/page.tsx`**
   - Added conference parameter handling
   - Added conference filter display
   - Updated search to filter by conference
   - Added conference slug to header

2. **`conference/app/conference/[slug]/materials/page.tsx`**
   - Updated certificate button to include conference parameter
   - Updated certificate material download to include conference parameter

---

## Benefits

✅ **Better UX:** Users only see relevant certificates  
✅ **Conference Context:** Maintains conference context throughout navigation  
✅ **Flexible:** Still allows global search when needed  
✅ **Clear Feedback:** Visual indicator shows active filter  
✅ **Admin Control:** Admin can assign certificates to specific conferences  

---

## Deployment

Upload these 2 files to your server:
1. `conference/app/sertifikat/page.tsx`
2. `conference/app/conference/[slug]/materials/page.tsx`

Then rebuild your Next.js application:
```bash
npm run build
pm2 restart conference-frontend
```

---

## Summary

**Problem:** Certificate page showed all certificates without filtering  
**Cause:** No conference parameter passed to certificate page  
**Fix:** Added conference parameter to URL and filtered search  
**Result:** Certificates now properly filtered by conference ✅

---

**Fixed!** Certificate page now correctly filters by conference when accessed from conference materials.
