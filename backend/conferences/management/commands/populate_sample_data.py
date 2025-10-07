from django.core.management.base import BaseCommand
from django.utils import timezone
from conferences.models import Category, ConferenceType, Conference, Partner
import uuid


class Command(BaseCommand):
    help = 'Populate database with sample conference data'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Creating sample data...'))

        # Create Categories
        categories_data = [
            {'name': 'Technology', 'name_uz': 'Texnologiya', 'color': '#007bff'},
            {'name': 'Education', 'name_uz': 'Ta\'lim', 'color': '#28a745'},
            {'name': 'Medicine', 'name_uz': 'Tibbiyot', 'color': '#dc3545'},
            {'name': 'Economics', 'name_uz': 'Iqtisodiyot', 'color': '#ffc107'},
            {'name': 'Ecology', 'name_uz': 'Ekologiya', 'color': '#17a2b8'},
            {'name': 'Philology', 'name_uz': 'Filologiya', 'color': '#6f42c1'},
            {'name': 'Culture', 'name_uz': 'Madaniyat', 'color': '#fd7e14'},
            {'name': 'Agriculture', 'name_uz': 'Qishloq xo\'jaligi', 'color': '#20c997'},
        ]

        for cat_data in categories_data:
            category, created = Category.objects.get_or_create(
                name=cat_data['name'],
                defaults=cat_data
            )
            if created:
                self.stdout.write(f'Created category: {category.name}')

        # Create Conference Types
        types_data = [
            {
                'name': 'international',
                'display_name': 'International Conferences',
                'display_name_uz': 'Xalqaro konferensiyalar',
                'description': 'Global conferences with international participants',
                'description_uz': 'Xalqaro ishtirokchilar bilan global konferensiyalar'
            },
            {
                'name': 'republic',
                'display_name': 'Republic Conferences',
                'display_name_uz': 'Respublika konferensiyalari',
                'description': 'National conferences within Uzbekistan',
                'description_uz': 'O\'zbekiston bo\'ylab milliy konferensiyalar'
            }
        ]

        for type_data in types_data:
            conf_type, created = ConferenceType.objects.get_or_create(
                name=type_data['name'],
                defaults=type_data
            )
            if created:
                self.stdout.write(f'Created conference type: {conf_type.display_name}')

        # Create Sample Conferences
        tech_category = Category.objects.get(name='Technology')
        education_category = Category.objects.get(name='Education')
        medicine_category = Category.objects.get(name='Medicine')
        economics_category = Category.objects.get(name='Economics')
        ecology_category = Category.objects.get(name='Ecology')
        philology_category = Category.objects.get(name='Philology')

        international_type = ConferenceType.objects.get(name='international')
        republic_type = ConferenceType.objects.get(name='republic')

        conferences_data = [
            {
                'slug': 'ai-education-2024',
                'title': 'Artificial Intelligence in Education: Future Prospects',
                'title_uz': 'Sun\'iy intellekt va ta\'lim: kelajak istiqbollari',
                'short_description': 'Application of AI technologies in education and development trends',
                'short_description_uz': 'Ta\'limda sun\'iy intellekt texnologiyalarining qo\'llanilishi va rivojlanish yo\'nalishlari',
                'description': '''This international conference is dedicated to discussing the application, capabilities and future prospects of artificial intelligence technologies in education. The conference will present the introduction of AI technologies in educational systems around the world, creating new opportunities for students and teachers, as well as the latest research results in this field.

The following topics will be discussed during the conference:
• Adaptive learning systems and personalized teaching
• AI-assisted assessment and monitoring systems
• Virtual and augmented reality technologies
• Chatbots and virtual assistants
• Data analysis and forecasting in education

The conference will be attended by 250 scientists, researchers and education specialists from 15 countries.''',
                'description_uz': '''Ushbu xalqaro konferensiya ta\'lim sohasida sun\'iy intellekt texnologiyalarining qo\'llanilishi, imkoniyatlari va kelajakdagi istiqbollarini muhokama qilishga bag\'ishlangan. Konferensiyada dunyo bo\'ylab ta\'lim tizimlarida AI texnologiyalarining joriy etilishi, o\'quvchilar va o\'qituvchilar uchun yangi imkoniyatlar yaratilishi, shuningdek, ushbu sohadagi eng so\'nggi tadqiqotlar natijalari taqdim etiladi.

Konferensiya davomida quyidagi mavzular muhokama qilinadi:
• Adaptiv ta\'lim tizimlari va shaxsiylashtirilgan o\'qitish
• AI yordamida baholash va monitoring tizimlari
• Virtual va qo\'shimcha reallik texnologiyalari
• Chatbot va virtual yordamchilar
• Ta\'limda ma\'lumotlar tahlili va prognozlash

Konferensiyada 15 mamlakatdan 250 nafar olim, tadqiqotchi va ta\'lim sohasidagi mutaxassislar ishtirok etadi.''',
                'conference_type': international_type,
                'category': tech_category,
                'status': 'registration_open',
                'start_date': timezone.now() + timezone.timedelta(days=60),
                'end_date': timezone.now() + timezone.timedelta(days=62),
                'location': 'Tashkent, Uzbekistan',
                'location_uz': 'Toshkent, O\'zbekiston',
                'venue': 'Renessans Ta\'lim Universiteti, Main Building',
                'venue_uz': 'Renessans Ta\'lim Universiteti, Asosiy korpus',
                'max_participants': 250,
                'current_participants': 87,
                'registration_deadline': timezone.now() + timezone.timedelta(days=45),
                'organizer': 'Renessans Ta\'lim Universiteti IT Faculty',
                'organizer_uz': 'Renessans Ta\'lim Universiteti IT fakulteti',
                'contact_email': 'ai-conference@renessans.uz',
                'contact_phone': '+998 71 123 45 67',
                'topics': '''Adaptive learning systems and personalized teaching
AI-assisted assessment and monitoring systems
Virtual and augmented reality technologies
Chatbots and virtual assistants
Data analysis and forecasting in education''',
                'topics_uz': '''Adaptiv ta\'lim tizimlari va shaxsiylashtirilgan o\'qitish
AI yordamida baholash va monitoring tizimlari
Virtual va qo\'shimcha reallik texnologiyalari
Chatbot va virtual yordamchilar
Ta\'limda ma\'lumotlar tahlili va prognozlash''',
                'is_featured': True,
            },
            {
                'slug': 'sustainable-development-2024',
                'title': 'Sustainable Development and Environmental Innovations',
                'title_uz': 'Barqaror rivojlanish va ekologik innovatsiyalar',
                'short_description': 'Environmental protection and sustainable development issues',
                'short_description_uz': 'Atrof-muhitni muhofaza qilish va barqaror rivojlanish masalalari',
                'description': '''International conference on sustainable development goals and environmental innovations. The conference will discuss environmental protection, combating climate change and sustainable economic development.''',
                'description_uz': '''Barqaror rivojlanish maqsadlari va ekologik innovatsiyalar bo\'yicha xalqaro konferensiya. Konferensiyada atrof-muhitni muhofaza qilish, iqlim o\'zgarishi bilan kurashish va barqaror iqtisodiy rivojlanish masalalari muhokama qilinadi.''',
                'conference_type': international_type,
                'category': ecology_category,
                'status': 'upcoming',
                'start_date': timezone.now() + timezone.timedelta(days=90),
                'end_date': timezone.now() + timezone.timedelta(days=92),
                'location': 'Samarkand, Uzbekistan',
                'location_uz': 'Samarqand, O\'zbekiston',
                'venue': 'Samarkand State University',
                'venue_uz': 'Samarqand Davlat Universiteti',
                'max_participants': 180,
                'current_participants': 45,
                'organizer': 'Renessans Ta\'lim Universiteti Ecology Center',
                'organizer_uz': 'Renessans Ta\'lim Universiteti Ekologiya markazi',
                'contact_email': 'ecology@renessans.uz',
                'contact_phone': '+998 71 123 45 68',
                'is_featured': True,
            },
            {
                'slug': 'uzbek-language-2024',
                'title': 'Uzbek Language and Literature: Modern Directions',
                'title_uz': 'O\'zbek tili va adabiyoti: zamonaviy yo\'nalishlar',
                'short_description': 'Development of Uzbek language and literature, modern research methods',
                'short_description_uz': 'O\'zbek tili va adabiyotining rivojlanishi, zamonaviy tadqiqot usullari',
                'description': '''Republic-level conference dedicated to analyzing the current state of Uzbek language and literature, determining development directions and discussing future prospects.''',
                'description_uz': '''O\'zbek tili va adabiyotining zamonaviy holatini tahlil qilish, rivojlanish yo\'nalishlarini belgilash va kelajakdagi istiqbollarni muhokama qilishga bag\'ishlangan respublika miqyosidagi konferensiya.''',
                'conference_type': republic_type,
                'category': philology_category,
                'status': 'registration_open',
                'start_date': timezone.now() + timezone.timedelta(days=30),
                'end_date': timezone.now() + timezone.timedelta(days=32),
                'location': 'Tashkent, Uzbekistan',
                'location_uz': 'Toshkent, O\'zbekiston',
                'venue': 'Renessans Ta\'lim Universiteti, Philology Faculty',
                'venue_uz': 'Renessans Ta\'lim Universiteti, Filologiya fakulteti',
                'max_participants': 150,
                'current_participants': 78,
                'organizer': 'Renessans Ta\'lim Universiteti Philology Faculty',
                'organizer_uz': 'Renessans Ta\'lim Universiteti Filologiya fakulteti',
                'contact_email': 'philology@renessans.uz',
                'contact_phone': '+998 71 123 45 69',
                'is_featured': True,
            },
        ]

        for conf_data in conferences_data:
            conference, created = Conference.objects.get_or_create(
                slug=conf_data['slug'],
                defaults=conf_data
            )
            if created:
                self.stdout.write(f'Created conference: {conference.title}')

        # Create sample partners
        partners_data = [
            {'name': 'UNESCO', 'description': 'United Nations Educational, Scientific and Cultural Organization'},
            {'name': 'O\'zbekiston Fanlar Akademiyasi', 'description': 'Academy of Sciences of Uzbekistan'},
            {'name': 'Cambridge University', 'description': 'University of Cambridge'},
            {'name': 'MIT', 'description': 'Massachusetts Institute of Technology'},
        ]

        for partner_data in partners_data:
            partner, created = Partner.objects.get_or_create(
                name=partner_data['name'],
                defaults=partner_data
            )
            if created:
                self.stdout.write(f'Created partner: {partner.name}')

        self.stdout.write(self.style.SUCCESS('Sample data created successfully!'))