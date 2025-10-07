from django.contrib import admin
from django.utils.html import format_html
from django.utils import timezone
from django.db import models
from django.forms import Textarea
from django.http import HttpResponse
from django.shortcuts import render
from django.urls import path
from django.conf import settings
import os
import io
from PIL import Image, ImageDraw
from .models import (
    Category, ConferenceType, Conference, ConferenceSpeaker, 
    ConferenceDocument, ConferenceRegistration, Partner, ConferenceImage,
    Certificate, Collection, Article, ConferenceVenue, ConferenceMaterial
)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'name_uz', 'color_preview', 'conference_count', 'created_at']
    list_filter = ['created_at']
    search_fields = ['name', 'name_uz', 'description']
    prepopulated_fields = {'name': ('name',)}
    
    def color_preview(self, obj):
        return format_html(
            '<span style="color: {}; font-weight: bold;">●</span> {}',
            obj.color,
            obj.color
        )
    color_preview.short_description = 'Color'
    
    def conference_count(self, obj):
        return obj.conferences.count()
    conference_count.short_description = 'Conferences'


@admin.register(ConferenceType)
class ConferenceTypeAdmin(admin.ModelAdmin):
    list_display = ['display_name', 'display_name_uz', 'name', 'conference_count']
    
    def conference_count(self, obj):
        return obj.conferences.count()
    conference_count.short_description = 'Conferences'


class ConferenceVenueInline(admin.TabularInline):
    model = ConferenceVenue
    extra = 1
    fields = ['name', 'name_uz', 'address', 'address_uz', 'phone', 'email', 'website', 'order']
    
    def get_extra(self, request, obj=None, **kwargs):
        # Show one extra form for editing conferences, none for new ones
        return 1 if obj else 0


class ConferenceMaterialInline(admin.TabularInline):
    model = ConferenceMaterial
    extra = 0
    fields = ['title', 'title_uz', 'material_type', 'file', 'is_active', 'order']
    
    def get_extra(self, request, obj=None, **kwargs):
        # Show one extra form for new conferences, none for existing
        return 1 if obj is None else 0
    
    class Media:
        css = {
            'all': ('admin/css/widgets.css',)
        }


class ConferenceSpeakerInline(admin.TabularInline):
    model = ConferenceSpeaker
    extra = 0
    fields = ['name', 'title', 'organization', 'is_keynote', 'order']


class ConferenceDocumentInline(admin.TabularInline):
    model = ConferenceDocument
    extra = 0
    fields = ['title', 'document_type', 'file', 'is_public']


class ConferenceImageInline(admin.TabularInline):
    model = ConferenceImage
    extra = 1
    fields = ['image', 'title', 'title_uz', 'description', 'image_type', 'order']
    readonly_fields = ['uploaded_at']
    
    def get_extra(self, request, obj=None, **kwargs):
        # Show one extra form for new conferences, none for existing
        return 1 if obj is None else 0
    
    def get_readonly_fields(self, request, obj=None):
        if obj:  # editing an existing object
            return self.readonly_fields + ['uploaded_at']
        return self.readonly_fields


class ConferenceAdmin(admin.ModelAdmin):
    list_display = [
        'order', 'title', 'conference_type', 'category', 'status_display', 
        'start_date', 'participant_info', 'is_featured', 'is_published'
    ]
    list_display_links = ['title']
    list_editable = ['order']
    list_filter = [
        'conference_type', 'category', 'status', 'is_featured', 
        'is_published', 'start_date', 'created_at'
    ]
    search_fields = ['title', 'title_uz', 'description', 'organizer']
    prepopulated_fields = {'slug': ('title',)}
    date_hierarchy = 'start_date'
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('title', 'title_uz', 'slug', 'short_description', 'short_description_uz')
        }),
        ('Conference Details', {
            'fields': ('conference_type', 'category', 'status', 'description', 'description_uz')
        }),
        ('Date & Location', {
            'fields': ('start_date', 'end_date', 'location', 'location_uz', 'venue', 'venue_uz')
        }),
        ('Registration', {
            'fields': ('max_participants', 'current_participants', 'registration_deadline', 
                      'registration_fee', 'allow_registration')
        }),
        ('Media', {
            'fields': ('featured_image', 'banner_image'),
            'classes': ('collapse',)
        }),
        ('Organizer Information', {
            'fields': ('organizer', 'organizer_uz', 'contact_email', 'contact_phone')
        }),

        ('SEO & Meta', {
            'fields': ('meta_description', 'meta_keywords'),
            'classes': ('collapse',)
        }),
        ('Publishing', {
            'fields': ('is_featured', 'is_published', 'published_at', 'order')
        }),
    )
    
    readonly_fields = ['created_at', 'updated_at']
    inlines = [ConferenceVenueInline, ConferenceMaterialInline, ConferenceSpeakerInline, ConferenceDocumentInline, ConferenceImageInline]
    
    actions = ['make_featured', 'remove_featured', 'publish_conferences', 'unpublish_conferences']
    
    formfield_overrides = {
        models.TextField: {'widget': Textarea(attrs={'rows': 4, 'cols': 80})},
    }
    
    def status_display(self, obj):
        colors = {
            'upcoming': '#17a2b8',
            'registration_open': '#28a745',
            'ongoing': '#ffc107',
            'completed': '#6c757d',
            'cancelled': '#dc3545'
        }
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            colors.get(obj.status, '#000'),
            obj.get_status_display()
        )
    status_display.short_description = 'Status'
    
    def participant_info(self, obj):
        if obj.max_participants > 0:
            percentage = round((obj.current_participants / obj.max_participants) * 100, 1)
        else:
            percentage = 0
        
        color = '#28a745'  # green
        if percentage >= 80:
            color = '#ffc107'  # yellow
        if percentage >= 100:
            color = '#dc3545'  # red
            
        html_output = '{}/{} <span style="color: {};">({} %)</span>'.format(
            obj.current_participants,
            obj.max_participants,
            color,
            percentage
        )
        
        from django.utils.safestring import mark_safe
        return mark_safe(html_output)
    participant_info.short_description = 'Participants'
    
    def make_featured(self, request, queryset):
        queryset.update(is_featured=True)
        self.message_user(request, "{} conferences marked as featured.".format(queryset.count()))
    make_featured.short_description = "Mark selected conferences as featured"
    
    def remove_featured(self, request, queryset):
        queryset.update(is_featured=False)
        self.message_user(request, "{} conferences removed from featured.".format(queryset.count()))
    remove_featured.short_description = "Remove selected conferences from featured"
    
    def publish_conferences(self, request, queryset):
        count = 0
        for conference in queryset:
            if not conference.is_published:
                conference.is_published = True
                if not conference.published_at:
                    conference.published_at = timezone.now()
                conference.save()
                count += 1
        self.message_user(request, "{} conferences published.".format(count))
    publish_conferences.short_description = "Publish selected conferences"
    
    def unpublish_conferences(self, request, queryset):
        queryset.update(is_published=False)
        self.message_user(request, "{} conferences unpublished.".format(queryset.count()))
    unpublish_conferences.short_description = "Unpublish selected conferences"


@admin.register(ConferenceSpeaker)
class ConferenceSpeakerAdmin(admin.ModelAdmin):
    list_display = ['name', 'conference', 'title', 'organization', 'is_keynote', 'order']
    list_filter = ['is_keynote', 'conference__conference_type']
    search_fields = ['name', 'title', 'organization', 'conference__title']
    list_editable = ['order']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('conference', 'name', 'photo')
        }),
        ('Professional Details', {
            'fields': ('title', 'title_uz', 'organization', 'organization_uz')
        }),
        ('Biography', {
            'fields': ('bio', 'bio_uz')
        }),
        ('Contact & Social', {
            'fields': ('email', 'linkedin')
        }),
        ('Display Settings', {
            'fields': ('is_keynote', 'order')
        }),
    )


@admin.register(ConferenceDocument)
class ConferenceDocumentAdmin(admin.ModelAdmin):
    list_display = ['title', 'conference', 'document_type', 'is_public', 'uploaded_at']
    list_filter = ['document_type', 'is_public', 'uploaded_at', 'conference__conference_type']
    search_fields = ['title', 'title_uz', 'conference__title']


@admin.register(ConferenceRegistration)
class ConferenceRegistrationAdmin(admin.ModelAdmin):
    list_display = [
        'full_name', 'email', 'conference', 'presentation_type', 
        'is_approved', 'payment_status', 'registered_at'
    ]
    list_filter = [
        'presentation_type', 'is_approved', 'payment_status', 
        'conference__conference_type', 'registered_at', 'country'
    ]
    search_fields = [
        'first_name', 'last_name', 'email', 'organization', 
        'conference__title', 'abstract_title'
    ]
    readonly_fields = ['registered_at']
    
    fieldsets = (
        ('Personal Information', {
            'fields': ('first_name', 'last_name', 'email', 'phone')
        }),
        ('Professional Information', {
            'fields': ('organization', 'position', 'country', 'city')
        }),
        ('Conference Participation', {
            'fields': ('conference', 'presentation_type', 'research_area')
        }),
        ('Abstract Information', {
            'fields': ('abstract_title', 'abstract_text'),
            'classes': ('collapse',)
        }),
        ('Registration Status', {
            'fields': ('is_approved', 'payment_status', 'registered_at')
        }),
        ('Additional Information', {
            'fields': ('special_requirements', 'newsletter_subscription'),
            'classes': ('collapse',)
        }),
    )
    
    actions = ['approve_registrations', 'mark_payment_completed']
    
    def approve_registrations(self, request, queryset):
        queryset.update(is_approved=True)
        self.message_user(request, "{} registrations approved.".format(queryset.count()))
    approve_registrations.short_description = "Approve selected registrations"
    
    def mark_payment_completed(self, request, queryset):
        queryset.update(payment_status='completed')
        self.message_user(request, "{} payments marked as completed.".format(queryset.count()))
    mark_payment_completed.short_description = "Mark payment as completed"


@admin.register(Partner)
class PartnerAdmin(admin.ModelAdmin):
    list_display = ['name', 'website', 'is_active', 'order']
    list_filter = ['is_active']
    search_fields = ['name', 'description']
    list_editable = ['order', 'is_active']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'logo', 'website')
        }),
        ('Description', {
            'fields': ('description',)
        }),
        ('Display Settings', {
            'fields': ('is_active', 'order')
        }),
    )


@admin.register(ConferenceImage)
class ConferenceImageAdmin(admin.ModelAdmin):
    list_display = ['title', 'conference', 'image_type', 'image_preview', 'order', 'uploaded_at']
    list_filter = ['conference', 'image_type', 'uploaded_at']
    search_fields = ['title', 'title_uz', 'conference__title']
    list_editable = ['order']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('conference', 'image', 'image_type', 'order')
        }),
        ('Content', {
            'fields': ('title', 'title_uz', 'description', 'description_uz')
        }),
        ('Metadata', {
            'fields': ('uploaded_at',),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['uploaded_at']
    
    def image_preview(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;" />',
                obj.image.url
            )
        return "No image"
    image_preview.short_description = 'Preview'


@admin.register(Certificate)
class CertificateAdmin(admin.ModelAdmin):
    list_display = ['participant_name', 'conference', 'certificate_number', 'participant_email', 'is_active', 'issue_date']
    list_filter = ['conference', 'is_active', 'issue_date']
    search_fields = ['participant_name', 'participant_email', 'certificate_number']
    list_editable = ['is_active']
    readonly_fields = ['issue_date']
    
    fieldsets = (
        ('Participant Information', {
            'fields': ('participant_name', 'participant_email')
        }),
        ('Certificate Details', {
            'fields': ('conference', 'certificate_number', 'certificate_file')
        }),
        ('Status', {
            'fields': ('is_active', 'issue_date')
        }),
    )
    
    actions = ['generate_certificates']
    
    def get_readonly_fields(self, request, obj=None):
        if obj:  # editing an existing object
            return self.readonly_fields + ['certificate_number']
        return self.readonly_fields
    
    def calculate_text_position(self, name, base_x=2055, multiplier=50):
        """Calculate X position for centering text based on name length - Conference project exact formula"""
        name_length = len(name) // 2
        return base_x - (multiplier * name_length)
    
    def generate_certificates(self, request, queryset):
        """Admin action to generate certificate files for selected certificates"""
        success_count = 0
        error_count = 0
        
        # Path to the certificate template
        template_path = os.path.join(settings.MEDIA_ROOT, 'certificates', 'blue.jpg')
        
        if not os.path.exists(template_path):
            self.message_user(request, "Certificate template not found at: {}".format(template_path), level='error')
            return
        
        for certificate in queryset:
            try:
                # Open the certificate template
                img = Image.open(template_path)
                draw = ImageDraw.Draw(img)
                
                # Calculate text position (center the text) - Conference project exact coordinates
                x_position = self.calculate_text_position(certificate.participant_name, base_x=2055, multiplier=50)
                y_position = 1330  # Conference project Y position
                
                # Add participant name to certificate - Conference project exact parameters
                draw.text(
                    (x_position, y_position),
                    certificate.participant_name.upper(),
                    font_size=80,
                    stroke_width=2,
                    stroke_fill="#00334d",
                    fill="#00334d"
                )
                
                # Create certificate file name
                safe_name = "".join(c if c.isalnum() or c in (' ', '-', '_') else '' for c in certificate.participant_name)
                certificate_filename = f"certificate_{safe_name.replace(' ', '_')}.jpg"
                
                # Save to media/certificates/generated/
                generated_dir = os.path.join(settings.MEDIA_ROOT, 'certificates', 'generated')
                os.makedirs(generated_dir, exist_ok=True)
                
                certificate_path = os.path.join(generated_dir, certificate_filename)
                
                # Save the generated certificate
                img.save(certificate_path, format='JPEG', quality=95)
                img.close()
                
                # Update the certificate record with the file path
                certificate.certificate_file = f'certificates/generated/{certificate_filename}'
                certificate.save()
                
                success_count += 1
                
            except Exception as e:
                error_count += 1
                print(f"Error generating certificate for {certificate.participant_name}: {str(e)}")
        
        if success_count > 0:
            if request:
                self.message_user(request, f"Successfully generated {success_count} certificates.")
        if error_count > 0:
            if request:
                self.message_user(request, f"Failed to generate {error_count} certificates.", level='error')
    
    generate_certificates.short_description = "Generate certificate files for selected certificates"


class ArticleInline(admin.TabularInline):
    model = Article
    extra = 0
    fields = ['title', 'authors', 'pages', 'doi_link', 'order']
    readonly_fields = ['created_at']


@admin.register(Collection)
class CollectionAdmin(admin.ModelAdmin):
    list_display = ['name', 'conference', 'volume_number', 'publication_date', 'is_published', 'article_count']
    list_filter = ['conference', 'is_published', 'publication_date']
    search_fields = ['name', 'name_uz', 'isbn']
    list_editable = ['is_published']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('conference', 'name', 'name_uz', 'volume_number')
        }),
        ('Content', {
            'fields': ('description', 'description_uz', 'isbn')
        }),
        ('Files', {
            'fields': ('file', 'content_file', 'cover_image')
        }),
        ('Publishing', {
            'fields': ('publication_date', 'is_published')
        }),
        ('Metadata', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['created_at', 'updated_at']
    inlines = [ArticleInline]
    
    def article_count(self, obj):
        return obj.articles.count()
    article_count.short_description = 'Articles'


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ['title', 'authors', 'collection', 'pages', 'order', 'created_at']
    list_filter = ['collection__conference', 'collection', 'created_at']
    search_fields = ['title', 'title_uz', 'authors', 'authors_uz']
    list_editable = ['order']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('collection', 'title', 'title_uz')
        }),
        ('Authors', {
            'fields': ('authors', 'authors_uz')
        }),
        ('Content', {
            'fields': ('abstract', 'abstract_uz', 'keywords', 'keywords_uz')
        }),
        ('Publication Details', {
            'fields': ('pages', 'doi_link', 'file', 'order')
        }),
        ('Metadata', {
            'fields': ('created_at',),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['created_at']


@admin.register(ConferenceVenue)
class ConferenceVenueAdmin(admin.ModelAdmin):
    list_display = ['name', 'conference', 'address', 'phone', 'order']
    list_filter = ['conference__conference_type', 'conference']
    search_fields = ['name', 'name_uz', 'address', 'conference__title']
    list_editable = ['order']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('conference', 'name', 'name_uz')
        }),
        ('Location Details', {
            'fields': ('address', 'address_uz', 'latitude', 'longitude')
        }),
        ('Contact Information', {
            'fields': ('phone', 'email', 'website')
        }),
        ('Additional Details', {
            'fields': ('description', 'description_uz', 'image')
        }),
        ('Display Settings', {
            'fields': ('order',)
        }),
    )
    
    readonly_fields = ['created_at', 'updated_at']


@admin.register(ConferenceMaterial)
class ConferenceMaterialAdmin(admin.ModelAdmin):
    list_display = ['title', 'conference', 'material_type', 'file_status', 'is_active', 'order']
    list_filter = ['material_type', 'is_active', 'conference__conference_type', 'conference']
    search_fields = ['title', 'title_uz', 'description', 'conference__title']
    list_editable = ['order', 'is_active']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('conference', 'title', 'title_uz', 'material_type')
        }),
        ('Content', {
            'fields': ('description', 'description_uz')
        }),
        ('File/Link', {
            'fields': ('file', 'download_url')
        }),
        ('Display Settings', {
            'fields': ('is_active', 'order')
        }),
        ('Metadata', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ['created_at', 'updated_at']
    
    def file_status(self, obj):
        if obj.file:
            return format_html('<span style="color: green;">✓ File</span>')
        elif obj.download_url:
            return format_html('<span style="color: blue;">🔗 URL</span>')
        else:
            return format_html('<span style="color: red;">✗ No file</span>')
    file_status.short_description = 'File Status'


# Customize admin site
admin.site.site_header = "Renessans Ta'lim Universiteti - Conference Management"
admin.site.site_title = "Conference Admin"
admin.site.index_title = "Welcome to Conference Management System"

# Register models in the desired order for admin sidebar
# Conference should appear first
admin.site.register(Conference, ConferenceAdmin)