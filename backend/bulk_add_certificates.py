"""
Bulk Certificate Generator Script
==================================
This script allows you to add multiple certificates at once from a CSV file.

CSV Format:
-----------
participant_name,participant_email,conference_id
John Doe,john@example.com,uuid-here
Jane Smith,jane@example.com,uuid-here

Usage:
------
1. Create a CSV file with participant data (see format above)
2. Run: python bulk_add_certificates.py certificates.csv
3. Or run interactively: python bulk_add_certificates.py

The script will:
- Read participant data from CSV
- Generate certificate images with names overlaid on template
- Create database records for each certificate
- Save generated certificates to media/certificates/generated/
"""

import os
import sys
import csv
import io
from datetime import datetime
from PIL import Image, ImageDraw

# Django setup
sys.path.append('.')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'conference_backend.settings')
import django
django.setup()

from django.conf import settings
from django.utils import timezone
from conferences.models import Certificate, Conference


def calculate_text_position(name, base_x=2055, multiplier=50):
    """Calculate X position for centering text based on name length"""
    name_length = len(name) // 2
    return base_x - (multiplier * name_length)


def generate_certificate_image(participant_name, template_path):
    """
    Generate a certificate image with participant name
    
    Args:
        participant_name: Name to add to certificate
        template_path: Path to certificate template image
        
    Returns:
        BytesIO object containing the generated certificate image
    """
    # Open the certificate template
    img = Image.open(template_path)
    draw = ImageDraw.Draw(img)
    
    # Calculate text position (center the text)
    x_position = calculate_text_position(participant_name, base_x=2055, multiplier=50)
    y_position = 1330
    
    # Add participant name to certificate
    draw.text(
        (x_position, y_position),
        participant_name.upper(),
        font_size=80,
        stroke_width=2,
        stroke_fill="#00334d",
        fill="#00334d"
    )
    
    # Save certificate image to memory
    img_io = io.BytesIO()
    img.save(img_io, format='JPEG', quality=95)
    img_io.seek(0)
    img.close()
    
    return img_io


def save_certificate_file(participant_name, img_io):
    """
    Save certificate image to disk
    
    Args:
        participant_name: Name of participant
        img_io: BytesIO object containing certificate image
        
    Returns:
        Relative path to saved certificate file
    """
    # Create certificate file name
    safe_name = "".join(c if c.isalnum() or c in (' ', '-', '_') else '' for c in participant_name)
    certificate_filename = f"certificate_{safe_name.replace(' ', '_')}.jpg"
    
    # Save to media/certificates/generated/
    generated_dir = os.path.join(settings.MEDIA_ROOT, 'certificates', 'generated')
    os.makedirs(generated_dir, exist_ok=True)
    
    certificate_path = os.path.join(generated_dir, certificate_filename)
    
    # Save the generated certificate
    with open(certificate_path, 'wb') as f:
        f.write(img_io.getvalue())
    
    return f'certificates/generated/{certificate_filename}'


def generate_certificate_number():
    """Generate a unique certificate number"""
    date_str = timezone.now().strftime("%Y%m%d")
    count = Certificate.objects.count() + 1
    return f'CERT-{date_str}-{count:04d}'


def add_certificate(participant_name, participant_email='', conference_id=None, template_path=None):
    """
    Add a single certificate to the database
    
    Args:
        participant_name: Full name of participant
        participant_email: Email address (optional)
        conference_id: UUID of conference (optional)
        template_path: Path to certificate template
        
    Returns:
        Certificate object if successful, None otherwise
    """
    try:
        # Check if certificate already exists
        if Certificate.objects.filter(participant_name=participant_name).exists():
            print(f"⚠️  Certificate already exists for: {participant_name}")
            return None
        
        # Generate certificate image
        img_io = generate_certificate_image(participant_name, template_path)
        
        # Save certificate file
        certificate_file_path = save_certificate_file(participant_name, img_io)
        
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
            participant_email=participant_email,
            conference=conference,
            certificate_file=certificate_file_path,
            certificate_number=generate_certificate_number(),
            is_active=True
        )
        
        print(f"✓ Generated certificate for: {participant_name} ({certificate.certificate_number})")
        return certificate
        
    except Exception as e:
        print(f"✗ Error generating certificate for {participant_name}: {str(e)}")
        return None


def bulk_add_from_csv(csv_file_path, template_path):
    """
    Bulk add certificates from a CSV file
    
    CSV Format:
    participant_name,participant_email,conference_id
    
    Args:
        csv_file_path: Path to CSV file
        template_path: Path to certificate template
        
    Returns:
        Tuple of (success_count, error_count)
    """
    success_count = 0
    error_count = 0
    
    print(f"\n📄 Reading certificates from: {csv_file_path}")
    print("=" * 60)
    
    try:
        with open(csv_file_path, 'r', encoding='utf-8') as csvfile:
            reader = csv.DictReader(csvfile)
            
            # Validate CSV headers
            required_fields = ['participant_name']
            if not all(field in reader.fieldnames for field in required_fields):
                print(f"✗ CSV must contain at least: {', '.join(required_fields)}")
                return 0, 0
            
            for row in reader:
                participant_name = row.get('participant_name', '').strip()
                participant_email = row.get('participant_email', '').strip()
                conference_id = row.get('conference_id', '').strip() or None
                
                if not participant_name:
                    print("⚠️  Skipping row with empty participant name")
                    error_count += 1
                    continue
                
                certificate = add_certificate(
                    participant_name=participant_name,
                    participant_email=participant_email,
                    conference_id=conference_id,
                    template_path=template_path
                )
                
                if certificate:
                    success_count += 1
                else:
                    error_count += 1
    
    except FileNotFoundError:
        print(f"✗ File not found: {csv_file_path}")
        return 0, 0
    except Exception as e:
        print(f"✗ Error reading CSV: {str(e)}")
        return 0, 0
    
    return success_count, error_count


def bulk_add_from_list(participants, template_path, conference_id=None):
    """
    Bulk add certificates from a Python list
    
    Args:
        participants: List of participant names or dicts with keys: participant_name, participant_email, conference_id
        template_path: Path to certificate template
        conference_id: Default conference ID if not specified per participant
        
    Returns:
        Tuple of (success_count, error_count)
    """
    success_count = 0
    error_count = 0
    
    print(f"\n📋 Adding {len(participants)} certificates...")
    print("=" * 60)
    
    for participant in participants:
        # Handle both string names and dict objects
        if isinstance(participant, str):
            participant_name = participant
            participant_email = ''
            conf_id = conference_id
        else:
            participant_name = participant.get('participant_name', participant.get('name', '')).strip()
            participant_email = participant.get('participant_email', participant.get('email', '')).strip()
            conf_id = participant.get('conference_id', conference_id)
        
        if not participant_name:
            print("⚠️  Skipping entry with empty participant name")
            error_count += 1
            continue
        
        certificate = add_certificate(
            participant_name=participant_name,
            participant_email=participant_email,
            conference_id=conf_id,
            template_path=template_path
        )
        
        if certificate:
            success_count += 1
        else:
            error_count += 1
    
    return success_count, error_count


def main():
    """Main function to run the script"""
    print("\n" + "=" * 60)
    print("🎓 BULK CERTIFICATE GENERATOR")
    print("=" * 60)
    
    # Check if template exists
    template_path = os.path.join(settings.MEDIA_ROOT, 'certificates', 'blue.jpg')
    if not os.path.exists(template_path):
        print(f"✗ Certificate template not found at: {template_path}")
        print("Please ensure the template file exists before running this script.")
        return
    
    print(f"✓ Template found: {template_path}")
    
    # Check command line arguments
    if len(sys.argv) > 1:
        csv_file_path = sys.argv[1]
        success, errors = bulk_add_from_csv(csv_file_path, template_path)
    else:
        # Interactive mode
        print("\nNo CSV file provided. Running in interactive mode.")
        print("\nOptions:")
        print("1. Add certificates from CSV file")
        print("2. Add certificates from example list")
        print("3. Exit")
        
        choice = input("\nEnter your choice (1-3): ").strip()
        
        if choice == '1':
            csv_file_path = input("Enter path to CSV file: ").strip()
            success, errors = bulk_add_from_csv(csv_file_path, template_path)
        elif choice == '2':
            # Example: Add certificates from a list
            example_participants = [
                "John Doe",
                "Jane Smith",
                "Alice Johnson",
                {"participant_name": "Bob Wilson", "participant_email": "bob@example.com"},
            ]
            success, errors = bulk_add_from_list(example_participants, template_path)
        else:
            print("Exiting...")
            return
    
    # Print summary
    print("\n" + "=" * 60)
    print("📊 SUMMARY")
    print("=" * 60)
    print(f"✓ Successfully generated: {success} certificates")
    print(f"✗ Errors: {errors}")
    print(f"📁 Certificates saved to: {os.path.join(settings.MEDIA_ROOT, 'certificates', 'generated')}")
    print("=" * 60 + "\n")


if __name__ == '__main__':
    main()
