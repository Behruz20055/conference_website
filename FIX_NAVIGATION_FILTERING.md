# 🔧 Fix: Navigation Links Not Filtering by Conference

## Problem

When on the registration page (`royxatdan-otish`), clicking navigation links like:
- "Konferensiya haqida" (About Conference)
- "Tashrif manzillari" (Venues)
- "Konferensiya materiallari" (Materials)

Always redirected to the same conference: **"IJTIMOIY BILIMLAR VA TEXNIK-MUHANDISLIK TURK DUNYOSI"**

Instead of going to the current conference's pages.

---

## Root Cause

The `ConferenceHeader` component had a hardcoded default conference slug:

```typescript
// OLD CODE (WRONG)
const effectiveSlug = conferenceSlug || 'ijtimoiy-bilimlar-va-texnik-muhandislik-turk-dunyosi'
```

This meant:
1. When `conferenceSlug` was not passed → used hardcoded slug
2. Registration page was NOT passing `conferenceSlug` to `ConferenceHeader`
3. All navigation links used the hardcoded conference slug

---

## Solution

### Fix 1: Pass Conference Slug to Header

**File:** `conference/app/royxatdan-otish/page.tsx`

**Changed:**
```typescript
// BEFORE
<ConferenceHeader activeSection="register" />

// AFTER
<ConferenceHeader 
  activeSection="register" 
  conferenceSlug={conference?.slug}  // ← Pass the slug!
/>
```

### Fix 2: Remove Hardcoded Default

**File:** `conference/components/conference-header.tsx`

**Changed:**
```typescript
// BEFORE
const effectiveSlug = conferenceSlug || 'ijtimoiy-bilimlar-va-texnik-muhandislik-turk-dunyosi'

// AFTER
// Removed the hardcoded default, now uses conferenceSlug directly
```

### Fix 3: Update Navigation URLs

**Changed:**
```typescript
// BEFORE
const navigationItems = [
  { id: 'about', label: 'Konferensiya haqida', href: getAboutUrl() },
  { id: 'venues', label: 'Tashrif manzillari', href: `/conference/${effectiveSlug}/venues` },
  // ... used effectiveSlug (which had hardcoded default)
]

// AFTER
const navigationItems = [
  { id: 'about', label: 'Konferensiya haqida', href: getAboutUrl() },
  { id: 'venues', label: 'Tashrif manzillari', href: conferenceSlug ? `/conference/${conferenceSlug}/venues` : '/' },
  // ... uses conferenceSlug directly with fallback to home
]
```

---

## How It Works Now

### Flow:

1. **User visits registration page:**
   ```
   /royxatdan-otish?conference=filologik-tadqiqotlar
   ```

2. **Page extracts conference slug:**
   ```typescript
   const conferenceSlug = params.get("conference") // "filologik-tadqiqotlar"
   ```

3. **Fetches conference data:**
   ```typescript
   const conferenceData = await conferenceApi.getConference(conferenceSlug)
   setConference(conferenceData)
   ```

4. **Passes slug to header:**
   ```typescript
   <ConferenceHeader conferenceSlug={conference?.slug} />
   ```

5. **Header generates correct URLs:**
   ```typescript
   // For "Konferensiya haqida"
   href: `/xalqaro/filologik-tadqiqotlar` or `/respublika/filologik-tadqiqotlar`
   
   // For "Tashrif manzillari"
   href: `/conference/filologik-tadqiqotlar/venues`
   
   // For "Konferensiya materiallari"
   href: `/conference/filologik-tadqiqotlar/materials`
   ```

---

## Testing

### Test Case 1: International Conference

1. Go to: `/royxatdan-otish?conference=filologik-tadqiqotlar`
2. Click "Konferensiya haqida"
3. Should go to: `/xalqaro/filologik-tadqiqotlar` ✅

### Test Case 2: Republic Conference

1. Go to: `/royxatdan-otish?conference=some-republic-conference`
2. Click "Konferensiya haqida"
3. Should go to: `/respublika/some-republic-conference` ✅

### Test Case 3: Venues

1. Go to: `/royxatdan-otish?conference=any-conference`
2. Click "Tashrif manzillari"
3. Should go to: `/conference/any-conference/venues` ✅

### Test Case 4: Materials

1. Go to: `/royxatdan-otish?conference=any-conference`
2. Click "Konferensiya materiallari"
3. Should go to: `/conference/any-conference/materials` ✅

---

## Files Changed

1. **`conference/app/royxatdan-otish/page.tsx`**
   - Added `conferenceSlug` prop to `ConferenceHeader`

2. **`conference/components/conference-header.tsx`**
   - Removed hardcoded default conference slug
   - Updated to use `conferenceSlug` prop directly
   - Added null checks for navigation URLs

---

## Benefits

✅ **Dynamic Navigation:** Links now work for ANY conference  
✅ **No Hardcoded Values:** No more default conference  
✅ **Proper Filtering:** Each conference has its own navigation  
✅ **Better UX:** Users stay within the correct conference context  

---

## Deployment

Upload these 2 files to your server:
1. `conference/app/royxatdan-otish/page.tsx`
2. `conference/components/conference-header.tsx`

Then restart your Next.js application:
```bash
# If using PM2
pm2 restart conference-frontend

# If using systemd
sudo systemctl restart conference-frontend

# Or rebuild
npm run build
```

---

## Summary

**Problem:** Navigation links always went to one hardcoded conference  
**Cause:** Default conference slug hardcoded in header component  
**Fix:** Pass actual conference slug from page to header  
**Result:** Navigation now correctly filters by current conference ✅

---

**Fixed!** All navigation links now properly filter by the current conference.
