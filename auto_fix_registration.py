#!/usr/bin/env python
"""
Automated fix script for conference registration
"""

import os
import sys
import django

# Add the backend directory to Python path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

# Configure Django settings
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'conference_backend.settings')
django.setup()

from conferences.models import Conference

def auto_fix_conference():
    print("=== Auto-fixing Conference Registration ===\n")
    
    # Find the specific conference
    conference_title = "FILOLOGIK TAQDIMOTLAR TARAQQIYOTI VA TA'LIM MUAMMOLARI"
    
    try:
        conference = Conference.objects.get(title=conference_title)
        print(f"Found conference: {conference.title}")
        print(f"Before fix:")
        print(f"  Status: {conference.status} ({conference.get_status_display()})")
        print(f"  Participants: {conference.current_participants}/{conference.max_participants}")
        print(f"  is_registration_open: {conference.is_registration_open}")
        
        # Fix 1: Change status to registration_open
        conference.status = 'registration_open'
        
        # Fix 2: Increase max_participants to allow more registrations
        conference.max_participants = 300  # Increase from 250 to 300
        
        conference.save()
        
        print(f"\nAfter fix:")
        print(f"  Status: {conference.status} ({conference.get_status_display()})")
        print(f"  Participants: {conference.current_participants}/{conference.max_participants}")
        print(f"  is_registration_open: {conference.is_registration_open}")
        
        if conference.is_registration_open:
            print("✅ SUCCESS: Registration is now open!")
        else:
            print("❌ FAILED: Registration is still closed")
            
    except Conference.DoesNotExist:
        print(f"Conference '{conference_title}' not found")

if __name__ == "__main__":
    auto_fix_conference()