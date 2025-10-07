#!/usr/bin/env python
"""
Debug script to check conference venues in the database
"""

import os
import sys
import django

# Add the backend directory to Python path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

# Configure Django settings
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'conference_backend.settings')
django.setup()

from conferences.models import Conference, ConferenceVenue

def debug_venues():
    print("=== Conference Venues Debug Tool ===\n")
    
    # Get all conferences
    conferences = Conference.objects.all()
    print(f"Found {conferences.count()} conferences:\n")
    
    for conf in conferences:
        print(f"Conference: {conf.title}")
        print(f"  Slug: {conf.slug}")
        print(f"  ID: {conf.id}")
        
        # Get venues for this conference
        venues = ConferenceVenue.objects.filter(conference=conf)
        print(f"  Venues count: {venues.count()}")
        
        if venues.exists():
            print("  Venues:")
            for venue in venues:
                print(f"    - {venue.name} ({venue.name_uz})")
                print(f"      Address: {venue.address}")
                print(f"      Order: {venue.order}")
                print(f"      ID: {venue.id}")
        else:
            print("  No venues found")
            
        print("-" * 60)
    
    # Check total venues in database
    total_venues = ConferenceVenue.objects.all()
    print(f"\nTotal venues in database: {total_venues.count()}")
    
    if total_venues.exists():
        print("\nAll venues:")
        for venue in total_venues:
            print(f"- {venue.name} (Conference: {venue.conference.title})")

if __name__ == "__main__":
    debug_venues()