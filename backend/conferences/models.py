import uuid
from django.db import models
from django.utils import timezone
from django.core.validators import MinValueValidator, MaxValueValidator


class Category(models.Model):
    """Conference categories like Technology, Education, Medicine, etc."""
    name = models.CharField(max_length=100, unique=True)
    name_uz = models.CharField(max_length=100, help_text="Category name in Uzbek")
    description = models.TextField(blank=True)
    description_uz = models.TextField(blank=True, help_text="Description in Uzbek")
    color = models.CharField(max_length=7, default='#133654', help_text="Color for category badges (hex format)")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Category"
        verbose_name_plural = "Categories"
        ordering = ['name']

    def __str__(self):
        return self.name


class ConferenceType(models.Model):
    """International or Republic conference types"""
    TYPES = [
        ('international', 'International'),
        ('republic', 'Republic'),
    ]
    
    name = models.CharField(max_length=20, choices=TYPES, unique=True)
    display_name = models.CharField(max_length=100)
    display_name_uz = models.CharField(max_length=100, help_text="Display name in Uzbek")
    description = models.TextField()
    description_uz = models.TextField(help_text="Description in Uzbek")
    
    class Meta:
        verbose_name = "Conference Type"
        verbose_name_plural = "Conference Types"
        
    def __str__(self):
        return self.display_name


class Conference(models.Model):
    """Main conference model"""
    STATUS_CHOICES = [
        ('upcoming', 'Upcoming'),
        ('registration_open', 'Registration Open'),
        ('ongoing', 'Ongoing'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]
    
    STATUS_UZ = {
        'upcoming': 'Yaqinda',
        'registration_open': 'Ro\'yxatga olish',
        'ongoing': 'Davom etmoqda',
        'completed': 'Tugallangan',
        'cancelled': 'Bekor qilingan',
    }

    # Basic Information
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    slug = models.SlugField(max_length=200, unique=True, help_text="URL-friendly version of title")
    title = models.CharField(max_length=300)
    title_uz = models.CharField(max_length=300, help_text="Title in Uzbek")
    short_description = models.CharField(max_length=500)
    short_description_uz = models.CharField(max_length=500, help_text="Short description in Uzbek")
    description = models.TextField()
    description_uz = models.TextField(help_text="Full description in Uzbek")
    
    # Conference Details
    conference_type = models.ForeignKey(ConferenceType, on_delete=models.CASCADE, related_name='conferences')
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='conferences')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='upcoming')
    
    # Date and Location
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()
    location = models.CharField(max_length=200)
    location_uz = models.CharField(max_length=200, help_text="Location in Uzbek")
    venue = models.CharField(max_length=300)
    venue_uz = models.CharField(max_length=300, help_text="Venue in Uzbek")
    
    # Capacity and Registration
    max_participants = models.PositiveIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10000)],
        help_text="Maximum number of participants"
    )
    current_participants = models.PositiveIntegerField(default=0)
    registration_deadline = models.DateTimeField(null=True, blank=True)
    registration_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    
    # Media
    featured_image = models.ImageField(upload_to='conferences/images/', null=True, blank=True)
    banner_image = models.ImageField(upload_to='conferences/banners/', null=True, blank=True)
    
    # Organizer Information
    organizer = models.CharField(max_length=300)
    organizer_uz = models.CharField(max_length=300, help_text="Organizer in Uzbek")
    contact_email = models.EmailField()
    contact_phone = models.CharField(max_length=20)
    
    # Additional Information
    languages = models.CharField(max_length=200, default="O'zbek, Ingliz", help_text="Supported languages")
    topics = models.TextField(help_text="Conference topics/agenda (one per line)")
    topics_uz = models.TextField(help_text="Conference topics in Uzbek (one per line)")
    
    # SEO and Meta
    meta_description = models.CharField(max_length=160, blank=True)
    meta_keywords = models.CharField(max_length=200, blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    published_at = models.DateTimeField(null=True, blank=True)
    
    # Flags
    is_featured = models.BooleanField(default=False, help_text="Show on homepage")
    is_published = models.BooleanField(default=True)
    allow_registration = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0, help_text="Display order - lower numbers appear first")

    class Meta:
        verbose_name = "Conference"
        verbose_name_plural = "Conferences"
        ordering = ['order', '-start_date']
        indexes = [
            models.Index(fields=['conference_type', 'status']),
            models.Index(fields=['start_date']),
            models.Index(fields=['is_published', 'is_featured']),
            models.Index(fields=['order']),
        ]

    def __str__(self):
        return self.title

    @property
    def status_uz(self):
        return self.STATUS_UZ.get(self.status, self.status)

    @property
    def is_registration_open(self):
        if not self.allow_registration:
            return False
        if self.registration_deadline and timezone.now() > self.registration_deadline:
            return False
        if self.current_participants >= self.max_participants:
            return False
        return self.status in ['upcoming', 'registration_open']

    @property
    def days_until_conference(self):
        if self.start_date > timezone.now():
            return (self.start_date.date() - timezone.now().date()).days
        return 0

    @property
    def duration_days(self):
        return (self.end_date.date() - self.start_date.date()).days + 1

    def save(self, *args, **kwargs):
        if self.is_published and not self.published_at:
            self.published_at = timezone.now()
        super().save(*args, **kwargs)


class ConferenceVenue(models.Model):
    """Venues/locations for conferences"""
    conference = models.ForeignKey(Conference, on_delete=models.CASCADE, related_name='venues')
    name = models.CharField(max_length=200)
    name_uz = models.CharField(max_length=200, help_text="Venue name in Uzbek")
    address = models.TextField()
    address_uz = models.TextField(help_text="Address in Uzbek")
    description = models.TextField(blank=True)
    description_uz = models.TextField(blank=True, help_text="Description in Uzbek")
    image = models.ImageField(upload_to='venues/', null=True, blank=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    website = models.URLField(blank=True)
    phone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    order = models.PositiveIntegerField(default=0, help_text="Display order")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Conference Venue"
        verbose_name_plural = "Conference Venues"
        ordering = ['order', 'name']

    def __str__(self):
        return f"{self.name} - {self.conference.title}"


class ConferenceMaterial(models.Model):
    """Materials and documents for conferences"""
    MATERIAL_TYPES = [
        ('information_letter', 'Information Letter / Axborot xati'),
        ('program', 'Program / Dastur'),
        ('presentation_template', 'Presentation Template / Taqdimot shabloni'),
        ('proceedings', 'Conference Proceedings / Konferensiya to\'plami'),
        ('certificate_info', 'Certificate Info / Sertifikat olish'),
        ('video', 'Video / Video'),
        ('other', 'Other / Boshqa'),
    ]
    
    conference = models.ForeignKey(Conference, on_delete=models.CASCADE, related_name='materials')
    title = models.CharField(max_length=300)
    title_uz = models.CharField(max_length=300, help_text="Title in Uzbek")
    description = models.TextField(blank=True)
    description_uz = models.TextField(blank=True, help_text="Description in Uzbek")
    material_type = models.CharField(max_length=30, choices=MATERIAL_TYPES, default='other')
    file = models.FileField(upload_to='conference_materials/', null=True, blank=True)
    download_url = models.URLField(blank=True, help_text="External download link if file is not uploaded")
    order = models.PositiveIntegerField(default=0, help_text="Display order")
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Conference Material"
        verbose_name_plural = "Conference Materials"
        ordering = ['material_type', 'order', 'title']

    def __str__(self):
        return f"{self.title} - {self.conference.title}"

    @property
    def download_link(self):
        """Return download URL or file URL"""
        if self.download_url:
            return self.download_url
        elif self.file:
            return self.file.url
        return None


class ConferenceImage(models.Model):
    """Additional images for conferences"""
    IMAGE_TYPES = [
        ('main', 'Main Content'),
        ('gallery', 'Gallery/Sidebar'),
    ]
    
    conference = models.ForeignKey(Conference, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='conference_images/', null=True, blank=True)
    title = models.CharField(max_length=200, blank=True)
    title_uz = models.CharField(max_length=200, blank=True, help_text="Title in Uzbek")
    description = models.TextField(blank=True)
    description_uz = models.TextField(blank=True, help_text="Description in Uzbek")
    image_type = models.CharField(max_length=10, choices=IMAGE_TYPES, default='main', help_text="Where this image should be displayed")
    order = models.PositiveIntegerField(default=0, help_text="Display order")
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Conference Image"
        verbose_name_plural = "Conference Images"
        ordering = ['order', 'uploaded_at']

    def __str__(self):
        return f"{self.title or 'Image'} - {self.conference.title}"


class ConferenceSpeaker(models.Model):
    """Speakers for conferences"""
    conference = models.ForeignKey(Conference, on_delete=models.CASCADE, related_name='speakers')
    name = models.CharField(max_length=200)
    title = models.CharField(max_length=300, help_text="Professional title/position")
    title_uz = models.CharField(max_length=300, help_text="Title in Uzbek")
    organization = models.CharField(max_length=300)
    organization_uz = models.CharField(max_length=300, help_text="Organization in Uzbek")
    bio = models.TextField(blank=True)
    bio_uz = models.TextField(blank=True, help_text="Biography in Uzbek")
    photo = models.ImageField(upload_to='speakers/', null=True, blank=True)
    email = models.EmailField(blank=True)
    linkedin = models.URLField(blank=True)
    is_keynote = models.BooleanField(default=False, help_text="Is this a keynote speaker?")
    order = models.PositiveIntegerField(default=0, help_text="Display order")

    class Meta:
        verbose_name = "Conference Speaker"
        verbose_name_plural = "Conference Speakers"
        ordering = ['order', 'name']

    def __str__(self):
        return f"{self.name} - {self.conference.title}"


class ConferenceDocument(models.Model):
    """Documents related to conferences (proceedings, abstracts, etc.)"""
    DOCUMENT_TYPES = [
        ('proceedings', 'Conference Proceedings'),
        ('abstract', 'Abstract Collection'),
        ('program', 'Conference Program'),
        ('presentation', 'Presentation'),
        ('image', 'Image / Rasm'),
        ('video', 'Video / Video'),
        ('other', 'Other'),
    ]

    conference = models.ForeignKey(Conference, on_delete=models.CASCADE, related_name='documents')
    title = models.CharField(max_length=200)
    title_uz = models.CharField(max_length=200, help_text="Title in Uzbek")
    document_type = models.CharField(max_length=20, choices=DOCUMENT_TYPES)
    file = models.FileField(upload_to='conference_documents/')
    description = models.TextField(blank=True)
    description_uz = models.TextField(blank=True, help_text="Description in Uzbek")
    is_public = models.BooleanField(default=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Conference Document"
        verbose_name_plural = "Conference Documents"
        ordering = ['-uploaded_at']

    def __str__(self):
        return f"{self.title} - {self.conference.title}"


class ConferenceRegistration(models.Model):
    """Conference registrations"""
    PRESENTATION_TYPES = [
        ('oral', 'Oral Presentation'),
        ('poster', 'Poster Presentation'),
        ('workshop', 'Workshop'),
        ('listener', 'Listener Only'),
    ]

    conference = models.ForeignKey(Conference, on_delete=models.CASCADE, related_name='registrations')
    
    # Personal Information
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    
    # Professional Information
    organization = models.CharField(max_length=300)
    position = models.CharField(max_length=200)
    country = models.CharField(max_length=100)
    city = models.CharField(max_length=100)
    
    # Conference Participation
    presentation_type = models.CharField(max_length=20, choices=PRESENTATION_TYPES)
    research_area = models.CharField(max_length=200)
    abstract_title = models.CharField(max_length=300, blank=True)
    abstract_text = models.TextField(blank=True)
    
    # Registration Details
    registered_at = models.DateTimeField(auto_now_add=True)
    is_approved = models.BooleanField(default=False)
    payment_status = models.CharField(max_length=20, default='pending')
    special_requirements = models.TextField(blank=True)
    
    # Communication Preferences
    newsletter_subscription = models.BooleanField(default=False)
    
    class Meta:
        verbose_name = "Conference Registration"
        verbose_name_plural = "Conference Registrations"
        unique_together = ['conference', 'email']
        ordering = ['-registered_at']

    def __str__(self):
        return f"{self.first_name} {self.last_name} - {self.conference.title}"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"


class Partner(models.Model):
    """Conference partners and sponsors"""
    name = models.CharField(max_length=200)
    logo = models.ImageField(upload_to='partners/')
    website = models.URLField(blank=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "Partner"
        verbose_name_plural = "Partners"
        ordering = ['order', 'name']

    def __str__(self):
        return self.name


class Certificate(models.Model):
    """Certificates for conference participants"""
    conference = models.ForeignKey(Conference, on_delete=models.CASCADE, related_name='certificates', null=True, blank=True)
    participant_name = models.CharField(max_length=200, help_text="Full name of the participant")
    participant_email = models.EmailField(blank=True, help_text="Email for verification")
    certificate_file = models.ImageField(upload_to='certificates/', help_text="Certificate image file")
    certificate_number = models.CharField(max_length=100, unique=True, help_text="Unique certificate number")
    issue_date = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    
    class Meta:
        verbose_name = "Certificate"
        verbose_name_plural = "Certificates"
        ordering = ['-issue_date']
    
    def __str__(self):
        if self.conference:
            return f"Certificate for {self.participant_name} - {self.conference.title}"
        return f"Certificate for {self.participant_name}"


class Collection(models.Model):
    """Conference proceedings and collections"""
    conference = models.ForeignKey(Conference, on_delete=models.CASCADE, related_name='collections')
    name = models.CharField(max_length=300, help_text="Collection name in English")
    name_uz = models.CharField(max_length=300, help_text="Collection name in Uzbek")
    description = models.TextField(blank=True)
    description_uz = models.TextField(blank=True, help_text="Description in Uzbek")
    volume_number = models.PositiveIntegerField(default=1, help_text="Volume number")
    isbn = models.CharField(max_length=50, blank=True, help_text="ISBN number")
    file = models.FileField(upload_to='collections/', help_text="Full collection PDF file")
    content_file = models.FileField(upload_to='collection_contents/', blank=True, help_text="Table of contents file")
    cover_image = models.ImageField(upload_to='collection_covers/', blank=True, help_text="Collection cover image")
    publication_date = models.DateField()
    is_published = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Collection"
        verbose_name_plural = "Collections"
        ordering = ['-publication_date']
        unique_together = ['conference', 'volume_number']
    
    def __str__(self):
        return f"{self.name} - Volume {self.volume_number}"


class Article(models.Model):
    """Individual articles within collections"""
    collection = models.ForeignKey(Collection, on_delete=models.CASCADE, related_name='articles', null=True, blank=True)
    title = models.CharField(max_length=400, help_text="Article title")
    title_uz = models.CharField(max_length=400, blank=True, help_text="Article title in Uzbek")
    authors = models.CharField(max_length=500, help_text="Article authors (comma-separated)")
    authors_uz = models.CharField(max_length=500, blank=True, help_text="Authors in Uzbek")
    abstract = models.TextField(blank=True, help_text="Article abstract")
    abstract_uz = models.TextField(blank=True, help_text="Abstract in Uzbek")
    keywords = models.CharField(max_length=300, blank=True, help_text="Keywords (comma-separated)")
    keywords_uz = models.CharField(max_length=300, blank=True, help_text="Keywords in Uzbek")
    doi_link = models.URLField(blank=True, help_text="DOI link")
    pages = models.CharField(max_length=20, help_text="Page numbers (e.g., 15-23)")
    file = models.FileField(upload_to='articles/', blank=True, help_text="Individual article PDF")
    order = models.PositiveIntegerField(default=0, help_text="Order in collection")
    created_at = models.DateTimeField(auto_now_add=True)
    # User information for articles submitted through registration
    user_first_name = models.CharField(max_length=100, blank=True, help_text="First name of the user who submitted the article")
    user_last_name = models.CharField(max_length=100, blank=True, help_text="Last name of the user who submitted the article")
    user_email = models.EmailField(blank=True, help_text="Email of the user who submitted the article")
    user_phone = models.CharField(max_length=20, blank=True, help_text="Phone of the user who submitted the article")
    conference = models.ForeignKey(Conference, on_delete=models.CASCADE, related_name='articles', null=True, blank=True, help_text="Conference associated with this article")
    
    class Meta:
        verbose_name = "Article"
        verbose_name_plural = "Articles"
        ordering = ['collection', 'order', 'created_at']
    
    def __str__(self):
        return f"{self.title} - {self.authors}"