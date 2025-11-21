from django.core.management.base import BaseCommand
from conferences.models import Conference, Collection
from django.utils import timezone


class Command(BaseCommand):
    help = 'Create default collections for all conferences'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Creating default collections...'))

        # Get all conferences
        conferences = Conference.objects.all()
        
        if not conferences.exists():
            self.stdout.write(self.style.WARNING('No conferences found in database'))
            return

        for conference in conferences:
            # Check if collection already exists for this conference
            existing_collection = Collection.objects.filter(conference=conference).first()
            
            if existing_collection:
                self.stdout.write(f'Collection already exists for conference: {conference.title}')
                continue
            
            # Create default collection
            collection = Collection.objects.create(
                conference=conference,
                name=f"{conference.title} Proceedings",
                name_uz=f"{conference.title_uz} To'plami",
                description=f"Proceedings of the {conference.title}",
                description_uz=f"{conference.title_uz} konferensiyasi to'plami",
                volume_number=1,
                publication_date=timezone.now().date(),
                is_published=True
            )
            
            self.stdout.write(f'Created collection for conference: {conference.title}')

        self.stdout.write(self.style.SUCCESS('Default collections created successfully!'))