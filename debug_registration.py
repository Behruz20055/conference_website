#!/usr/bin/env python
"""
Debug script to check why registration is failing for a specific conference
that shows "Registration Open" in admin but fails the API check.
"""

import os
import sys
import django
from datetime import datetime

# Add the backend directory to Python path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

# Configure Django settings
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'conference_backend.settings')
django.setup()

from conferences.models import Conference
from django.utils import timezone

def debug_conference_registration():
    print("=== Conference Registration Debug Tool ===\n")
    
    # Get all conferences and show their registration status
    conferences = Conference.objects.all().order_by('-created_at')
    
    print(f"Found {conferences.count()} conferences:\n")
    
    for conf in conferences:
        print(f"Conference: {conf.title}")
        print(f"  ID: {conf.id}")
        print(f"  Slug: {conf.slug}")
        print(f"  Status: {conf.status} ({conf.get_status_display()})")
        print(f"  Allow Registration: {conf.allow_registration}")
        print(f"  Registration Deadline: {conf.registration_deadline}")
        print(f"  Current Time: {timezone.now()}")
        
        if conf.registration_deadline:
            deadline_passed = timezone.now() > conf.registration_deadline
            print(f"  Deadline Passed: {deadline_passed}")
        else:
            print(f"  Deadline Passed: False (no deadline set)")
        
        print(f"  Current Participants: {conf.current_participants}")
        print(f"  Max Participants: {conf.max_participants}")
        print(f"  Capacity Full: {conf.current_participants >= conf.max_participants}")
        print(f"  Status Valid: {conf.status in ['upcoming', 'registration_open']}")
        print(f"  is_registration_open Property: {conf.is_registration_open}")
        
        # Check each condition
        print(f"\n  Detailed Checks:")
        print(f"    ✓ allow_registration: {conf.allow_registration}")
        
        if conf.registration_deadline:
            deadline_ok = timezone.now() <= conf.registration_deadline
            print(f"    {'✓' if deadline_ok else '✗'} deadline check: {deadline_ok} (deadline: {conf.registration_deadline})")
        else:
            print(f"    ✓ deadline check: True (no deadline)")
        
        capacity_ok = conf.current_participants < conf.max_participants
        print(f"    {'✓' if capacity_ok else '✗'} capacity check: {capacity_ok} ({conf.current_participants}/{conf.max_participants})")
        
        status_ok = conf.status in ['upcoming', 'registration_open']
        print(f"    {'✓' if status_ok else '✗'} status check: {status_ok} (status: {conf.status})")
        
        print(f"    FINAL RESULT: {'✓ OPEN' if conf.is_registration_open else '✗ CLOSED'}")
        print("-" * 80)

if __name__ == "__main__":
    debug_conference_registration()