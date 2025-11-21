"""
Test Name Extraction from Certificate Filenames
"""

import re


def extract_name_from_filename(filename):
    """Extract participant name from certificate filename"""
    # Remove file extension
    name = filename.replace('.png', '').replace('.jpg', '').replace('.jpeg', '')
    
    # Remove 'certificate-' prefix
    if name.startswith('certificate-'):
        name = name[12:]
    
    # Remove duplicate markers like (1), (2), etc.
    name = re.sub(r'\s*\(\d+\)$', '', name)
    
    # Replace hyphens with spaces
    name = name.replace('-', ' ')
    
    # Clean up extra spaces
    name = ' '.join(name.split())
    
    return name


# Test cases
test_files = [
    "certificate-A.-Nazarov.png",
    "certificate-A.A.-Abduvayitov.png",
    "certificate-A.Sh-Shodmonova (1).png",
    "certificate-Abdul-Jalil-Mahama.png",
    "certificate-Abdullayev-Shovqiddin-Ubaydullayevich.png",
    "certificate-Ayupov-Ravshan-Hamdamovich (1).png",
    "certificate-Barakayev-Murod (2).png",
    "certificate-G'.J-Ergashev.png",
    "certificate-А-Мавлянов (1).png",
    "certificate-Абдуллаев-Музаффар-Абдужаббарович.png",
]

print("\n" + "=" * 80)
print("TESTING NAME EXTRACTION")
print("=" * 80)

for filename in test_files:
    extracted_name = extract_name_from_filename(filename)
    print(f"\nFilename: {filename}")
    print(f"Extracted: {extracted_name}")

print("\n" + "=" * 80)
