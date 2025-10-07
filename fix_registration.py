#!/usr/bin/env python
"""
Fix script to update conference registration settings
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

def fix_conference_registration():
    print("=== Conference Registration Fix Tool ===\n")
    
    # Find the specific conference
    conference_title = "FILOLOGIK TAQDIMOTLAR TARAQQIYOTI VA TA'LIM MUAMMOLARI"
    
    try:
        conference = Conference.objects.get(title=conference_title)
        print(f"Found conference: {conference.title}")
        print(f"Current status: {conference.status} ({conference.get_status_display()})")
        print(f"Current participants: {conference.current_participants}/{conference.max_participants}")
        print(f"is_registration_open: {conference.is_registration_open}")
        
        # Show options
        print("\nFix options:")
        print("1. Change status to 'registration_open' (if conference should accept registrations)")
        print("2. Increase max_participants to allow more registrations")
        print("3. Reset current_participants if count is incorrect")
        print("4. Exit without changes")
        
        choice = input("\nEnter your choice (1-4): ").strip()
        
        if choice == "1":
            conference.status = 'registration_open'
            conference.save()
            print(f"✓ Status updated to 'registration_open'")
            print(f"✓ is_registration_open: {conference.is_registration_open}")
            
        elif choice == "2":
            new_max = input("Enter new max_participants (current: {}): ".format(conference.max_participants)).strip()
            try:
                new_max = int(new_max)
                conference.max_participants = new_max
                conference.save()
                print(f"✓ Max participants updated to {new_max}")
                print(f"✓ is_registration_open: {conference.is_registration_open}")
            except ValueError:
                print("Invalid number entered")
                
        elif choice == "3":
            new_current = input("Enter new current_participants (current: {}): ".format(conference.current_participants)).strip()
            try:
                new_current = int(new_current)
                conference.current_participants = new_current
                conference.save()
                print(f"✓ Current participants updated to {new_current}")
                print(f"✓ is_registration_open: {conference.is_registration_open}")
            except ValueError:
                print("Invalid number entered")
                
        elif choice == "4":
            print("No changes made")
            
        else:
            print("Invalid choice")
            
    except Conference.DoesNotExist:
        print(f"Conference '{conference_title}' not found")
        
        # Show all conferences
        print("\nAvailable conferences:")
        for conf in Conference.objects.all():
            print(f"- {conf.title}")

if __name__ == "__main__":
    fix_conference_registration()