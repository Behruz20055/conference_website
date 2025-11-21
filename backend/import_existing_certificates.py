"""
Import Existing Certificate Files Script
=========================================
This script imports certificate files that already exist in a folder.
It extracts participant names from filenames and creates database records.

Filename Pattern:
-----------------
certificate-Name-Here.png → Name Here
certificate-Name-Here (1).png → Name Here (duplicate)

Usage:
------
python import_existing_certificates.py

The script will:
- Scan the certificate folder for PNG files
- Extract participant names from filenames
- Copy files to media/certificates/generated/
- Create database records for each certificate
"""

import os
import sys
import shutil
import re
from datetime import datetime

# Django setup
sys.path.append('.')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'conference_backend.settings')
import django
django.setup()

from django.conf import settings
from django.utils import timezone
from conferences.models import Certificate, Conference


def extract_name_from_filename(filename):
    """
    Extract participant name from certificate filename
    
    Examples:
        certificate-John-Doe.png → John Doe
        certificate-Jane-Smith (1).png → Jane Smith
        certificate-A.B-Name.png → A.B Name
        
    Args:
        filename: Certificate filename
        
    Returns:
        Cleaned participant name
    """
    # Remove file extension
    name = filename.replace('.png', '').replace('.jpg', '').replace('.jpeg', '')
    
    # Remove 'certificate-' prefix
    if name.startswith('certificate-'):
        name = name[12:]  # len('certificate-') = 12
    
    # Remove duplicate markers like (1), (2), etc.
    name = re.sub(r'\s*\(\d+\)$', '', name)
    
    # Replace hyphens with spaces
    name = name.replace('-', ' ')
    
    # Clean up extra spaces
    name = ' '.join(name.split())
    
    return name


def generate_certificate_number():
    """Generate a unique certificate number"""
    date_str = timezone.now().strftime("%Y%m%d")
    count = Certificate.objects.count() + 1
    return f'CERT-{date_str}-{count:04d}'


def copy_certificate_file(source_path, participant_name):
    """
    Copy certificate file to media/certificates/generated/
    
    Args:
        source_path: Path to source certificate file
        participant_name: Name of participant
        
    Returns:
        Relative path to copied certificate file
    """
    # Create safe filename
    safe_name = "".join(c if c.isalnum() or c in (' ', '-', '_', '.') else '' for c in participant_name)
    
    # Get file extension
    _, ext = os.path.splitext(source_path)
    certificate_filename = f"certificate_{safe_name.replace(' ', '_')}{ext}"
    
    # Destination directory
    generated_dir = os.path.join(settings.MEDIA_ROOT, 'certificates', 'generated')
    os.makedirs(generated_dir, exist_ok=True)
    
    # Destination path
    dest_path = os.path.join(generated_dir, certificate_filename)
    
    # Copy file
    shutil.copy2(source_path, dest_path)
    
    return f'certificates/generated/{certificate_filename}'


def import_certificate(file_path, participant_name, conference_id=None):
    """
    Import a single certificate file
    
    Args:
        file_path: Path to certificate file
        participant_name: Name of participant
        conference_id: UUID of conference (optional)
        
    Returns:
        Certificate object if successful, None otherwise
    """
    try:
        # Check if certificate already exists
        if Certificate.objects.filter(participant_name=participant_name).exists():
            print(f"⚠️  Certificate already exists for: {participant_name}")
            return None
        
        # Copy certificate file
        certificate_file_path = copy_certificate_file(file_path, participant_name)
        
        # Get conference if ID provided
        conference = None
        if conference_id:
            try:
                conference = Conference.objects.get(id=conference_id)
            except Conference.DoesNotExist:
                print(f"⚠️  Conference not found: {conference_id}")
        
        # Create certificate record
        certificate = Certificate.objects.create(
            participant_name=participant_name,
            participant_email='',  # No email from filename
            conference=conference,
            certificate_file=certificate_file_path,
            certificate_number=generate_certificate_number(),
            is_active=True
        )
        
        print(f"✓ Imported certificate for: {participant_name} ({certificate.certificate_number})")
        return certificate
        
    except Exception as e:
        print(f"✗ Error importing certificate for {participant_name}: {str(e)}")
        return None


def scan_and_import_certificates(source_folder, conference_id=None):
    """
    Scan folder and import all certificate files
    
    Args:
        source_folder: Path to folder containing certificate files
        conference_id: UUID of conference (optional)
        
    Returns:
        Tuple of (success_count, error_count, skipped_count)
    """
    success_count = 0
    error_count = 0
    skipped_count = 0
    
    print(f"\n📁 Scanning folder: {source_folder}")
    print("=" * 60)
    
    if not os.path.exists(source_folder):
        print(f"✗ Folder not found: {source_folder}")
        return 0, 0, 0
    
    # Get all PNG files
    certificate_files = [f for f in os.listdir(source_folder) 
                        if f.lower().endswith(('.png', '.jpg', '.jpeg'))]
    
    if not certificate_files:
        print("✗ No certificate files found in folder")
        return 0, 0, 0
    
    print(f"📋 Found {len(certificate_files)} certificate files")
    print("=" * 60)
    
    # Process each file
    for filename in sorted(certificate_files):
        file_path = os.path.join(source_folder, filename)
        
        # Extract participant name
        participant_name = extract_name_from_filename(filename)
        
        if not participant_name:
            print(f"⚠️  Skipping file with empty name: {filename}")
            skipped_count += 1
            continue
        
        # Import certificate
        certificate = import_certificate(file_path, participant_name, conference_id)
        
        if certificate:
            success_count += 1
        elif Certificate.objects.filter(participant_name=participant_name).exists():
            skipped_count += 1
        else:
            error_count += 1
    
    return success_count, error_count, skipped_count


def main():
    """Main function to run the script"""
    print("\n" + "=" * 60)
    print("📥 IMPORT EXISTING CERTIFICATES")
    print("=" * 60)
    
    # Default source folder (relative to project root)
    default_source = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'certficate')
    
    # Check if default folder exists
    if os.path.exists(default_source):
        print(f"✓ Found certificate folder: {default_source}")
        source_folder = default_source
    else:
        # Ask user for folder path
        print("\nCertificate folder not found at default location.")
        source_folder = input("Enter path to certificate folder: ").strip()
        
        if not source_folder:
            print("✗ No folder path provided. Exiting...")
            return
    
    # Ask if user wants to associate with a conference
    print("\nDo you want to associate these certificates with a specific conference?")
    associate = input("Enter 'y' for yes, or press Enter to skip: ").strip().lower()
    
    conference_id = None
    if associate == 'y':
        conference_id = input("Enter conference UUID: ").strip()
        if not conference_id:
            print("⚠️  No conference ID provided. Certificates will not be associated with a conference.")
            conference_id = None
    
    # Scan and import certificates
    success, errors, skipped = scan_and_import_certificates(source_folder, conference_id)
    
    # Print summary
    print("\n" + "=" * 60)
    print("📊 IMPORT SUMMARY")
    print("=" * 60)
    print(f"✓ Successfully imported: {success} certificates")
    print(f"⚠️  Skipped (already exist): {skipped} certificates")
    print(f"✗ Errors: {errors}")
    print(f"📁 Certificates copied to: {os.path.join(settings.MEDIA_ROOT, 'certificates', 'generated')}")
    print("=" * 60)
    
    # Show verification steps
    if success > 0:
        print("\n✅ Import completed successfully!")
        print("\nNext steps:")
        print("1. Verify in Django Admin: http://localhost:8000/admin/conferences/certificate/")
        print("2. Check files in: media/certificates/generated/")
        print("3. Test on frontend: http://localhost:3000/sertifikat")
    
    print("\n")


if __name__ == '__main__':
    main()
