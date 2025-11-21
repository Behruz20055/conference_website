"""
Test script for bulk certificate generation
This creates a few test certificates to verify the system works
"""

import os
import sys

sys.path.append('.')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'conference_backend.settings')
import django
django.setup()

from bulk_add_certificates import bulk_add_from_list
from django.conf import settings

# Test participants
test_participants = [
    {"participant_name": "Test User One", "participant_email": "test1@example.com"},
    {"participant_name": "Test User Two", "participant_email": "test2@example.com"},
    {"participant_name": "Test User Three", "participant_email": "test3@example.com"},
]

print("\n" + "=" * 60)
print("🧪 TESTING BULK CERTIFICATE GENERATOR")
print("=" * 60)

template_path = os.path.join(settings.MEDIA_ROOT, 'certificates', 'blue.jpg')

if not os.path.exists(template_path):
    print(f"✗ Template not found: {template_path}")
    sys.exit(1)

print(f"✓ Template found: {template_path}")
print(f"\n📋 Creating {len(test_participants)} test certificates...")

success, errors = bulk_add_from_list(test_participants, template_path)

print("\n" + "=" * 60)
print("📊 TEST RESULTS")
print("=" * 60)
print(f"✓ Success: {success}")
print(f"✗ Errors: {errors}")

if success > 0:
    print("\n✅ Test passed! The bulk certificate system is working.")
    print("\nYou can now:")
    print("1. Check Django admin: http://localhost:8000/admin/conferences/certificate/")
    print("2. View certificates at: media/certificates/generated/")
    print("3. Test on frontend: http://localhost:3000/sertifikat")
else:
    print("\n❌ Test failed. Please check the errors above.")

print("=" * 60 + "\n")
