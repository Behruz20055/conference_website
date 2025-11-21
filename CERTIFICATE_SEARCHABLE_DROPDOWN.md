# 🔍 Certificate Searchable Dropdown

## Improvement

Replaced the old search method (text input + search button + separate dropdown) with a modern **searchable dropdown (combobox)** for finding certificates.

---

## New Features

### ✅ Autocomplete Search
- Type participant name
- Results appear automatically as you type
- No need to click search button

### ✅ Real-time Filtering
- Searches as you type (with 300ms debounce)
- Shows loading indicator while searching
- Filters certificates by conference (if applicable)

### ✅ Better UX
- Single input field (no separate search + dropdown)
- Shows certificate number below each name
- Visual checkmark for selected certificate
- Scrollable results list (max 300px height)

### ✅ Smart Validation
- Requires minimum 2 characters to search
- Shows helpful messages:
  - "Kamida 2 ta harf kiriting" (Enter at least 2 letters)
  - "Sertifikat topilmadi" (Certificate not found)
  - Loading spinner while searching

---

## How It Works

### User Flow:

1. **Click the dropdown button**
   ```
   "Ismingizni yozishni boshlang..."
   ```

2. **Start typing name**
   ```
   User types: "Jo"
   → Waits 300ms
   → Searches automatically
   → Shows results
   ```

3. **See results with certificate numbers**
   ```
   ✓ John Doe
     CERT-20251114-0001
     
   ○ John Smith  
     CERT-20251114-0045
   ```

4. **Click to select**
   ```
   → Certificate details appear below
   → Download button enabled
   ```

### Technical Flow:

```typescript
// User types in search
setSearchValue("John")
  ↓
// Debounced search (300ms delay)
useEffect(() => {
  setTimeout(() => {
    handleSearch("John")
  }, 300)
}, [searchValue])
  ↓
// API call with conference filter
certificateApi.searchParticipant("John", conferenceId)
  ↓
// Results displayed in dropdown
certificates.map(cert => (
  <CommandItem>
    {cert.label}
    {cert.certificate_number}
  </CommandItem>
))
```

---

## Components Used

### Shadcn/UI Components:

1. **Command** - Searchable command menu
   - `CommandInput` - Search input
   - `CommandEmpty` - Empty state
   - `CommandGroup` - Results container
   - `CommandItem` - Individual result

2. **Popover** - Dropdown container
   - `PopoverTrigger` - Button to open
   - `PopoverContent` - Dropdown content

3. **Button** - Trigger button with chevron icon

---

## Code Changes

### Before (Old Method):

```typescript
// Separate input and search button
<Input
  value={participantName}
  onChange={(e) => setParticipantName(e.target.value)}
  placeholder="To'liq ismingizni kiriting"
/>
<Button onClick={handleSearch}>
  <Search />
</Button>

// Separate dropdown after search
{certificates.length > 0 && (
  <Select onValueChange={handleCertificateSelect}>
    <SelectTrigger>
      <SelectValue placeholder="Sertifikatni tanlang" />
    </SelectTrigger>
    <SelectContent>
      {certificates.map((cert) => (
        <SelectItem value={cert.value}>
          {cert.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
)}
```

### After (New Method):

```typescript
// Single searchable dropdown
<Popover open={open} onOpenChange={setOpen}>
  <PopoverTrigger asChild>
    <Button variant="outline" role="combobox">
      {selectedCertificate
        ? certificates.find(cert => cert.value === selectedCertificate)?.label
        : "Ismingizni yozishni boshlang..."}
      <ChevronsUpDown />
    </Button>
  </PopoverTrigger>
  <PopoverContent>
    <Command shouldFilter={false}>
      <CommandInput 
        placeholder="Ism bo'yicha qidirish..." 
        value={searchValue}
        onValueChange={setSearchValue}
      />
      <CommandEmpty>
        {loading ? <Spinner /> : "Sertifikat topilmadi"}
      </CommandEmpty>
      <CommandGroup>
        {certificates.map((cert) => (
          <CommandItem onSelect={() => handleCertificateSelect(cert.value)}>
            <Check className={selectedCertificate === cert.value ? "opacity-100" : "opacity-0"} />
            <div>
              <span>{cert.label}</span>
              <span className="text-xs">{cert.certificate_number}</span>
            </div>
          </CommandItem>
        ))}
      </CommandGroup>
    </Command>
  </PopoverContent>
</Popover>
```

---

## Features Comparison

| Feature | Old Method | New Method |
|---------|-----------|------------|
| **Search Type** | Manual (click button) | Automatic (as you type) |
| **Steps** | 3 steps (type → search → select) | 2 steps (type → select) |
| **Feedback** | Alert on no results | Inline message |
| **Loading** | Button disabled | Spinner in dropdown |
| **Certificate Number** | Not shown | Shown below name |
| **UX** | Separate components | Single unified component |
| **Mobile Friendly** | Good | Better (single tap) |

---

## Benefits

### ✅ Faster Search
- No need to click search button
- Results appear as you type
- Debounced to avoid excessive API calls

### ✅ Better Visibility
- Certificate numbers visible in dropdown
- Easy to distinguish between similar names
- Visual checkmark shows selection

### ✅ Cleaner UI
- Single component instead of multiple
- Less screen space
- More modern appearance

### ✅ Better Feedback
- Loading indicator while searching
- Clear empty states
- Helpful validation messages

---

## Technical Details

### Debouncing:
```typescript
// Waits 300ms after user stops typing before searching
useEffect(() => {
  const timer = setTimeout(() => {
    if (searchValue) {
      handleSearch(searchValue)
    }
  }, 300)
  return () => clearTimeout(timer)
}, [searchValue])
```

### Conference Filtering:
```typescript
// Automatically includes conference filter if present
const conferenceId = conference?.id
const response = await certificateApi.searchParticipant(searchTerm, conferenceId)
```

### Minimum Characters:
```typescript
// Only searches if 2+ characters entered
if (!searchTerm.trim() || searchTerm.length < 2) {
  setCertificates([])
  return
}
```

---

## File Changed

**`conference/app/sertifikat/page.tsx`**
- Added Command and Popover imports
- Added searchable dropdown state
- Implemented debounced search
- Replaced old search UI with new combobox

---

## Deployment

Upload this file to your server:
```
conference/app/sertifikat/page.tsx
```

Then rebuild:
```bash
npm run build
pm2 restart conference-frontend
```

---

## Summary

**Old:** Type name → Click search → Select from dropdown  
**New:** Type name → Results appear → Click to select  

**Result:** Faster, cleaner, more modern certificate search! ✅
