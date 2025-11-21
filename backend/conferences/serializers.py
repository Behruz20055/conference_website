from rest_framework import serializers
from .models import (
    Category, ConferenceType, Conference, ConferenceSpeaker,
    ConferenceDocument, ConferenceRegistration, Partner, ConferenceImage,
    Certificate, Collection, Article, ConferenceVenue, ConferenceMaterial
)


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'name_uz', 'description', 'description_uz', 'color']


class ConferenceTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConferenceType
        fields = ['name', 'display_name', 'display_name_uz', 'description', 'description_uz']


class ConferenceSpeakerSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConferenceSpeaker
        fields = [
            'id', 'name', 'title', 'title_uz', 'organization', 'organization_uz',
            'bio', 'bio_uz', 'photo', 'email', 'linkedin', 'is_keynote', 'order'
        ]


class ConferenceDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConferenceDocument
        fields = [
            'id', 'title', 'title_uz', 'document_type', 'file', 
            'description', 'description_uz', 'uploaded_at'
        ]


class ConferenceImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConferenceImage
        fields = [
            'id', 'image', 'title', 'title_uz', 'description', 'description_uz',
            'image_type', 'order', 'uploaded_at'
        ]


class ConferenceVenueSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConferenceVenue
        fields = [
            'id', 'name', 'name_uz', 'address', 'address_uz', 'description', 'description_uz',
            'image', 'latitude', 'longitude', 'website', 'phone', 'email', 'order'
        ]


class ConferenceMaterialSerializer(serializers.ModelSerializer):
    download_link = serializers.ReadOnlyField()
    
    class Meta:
        model = ConferenceMaterial
        fields = [
            'id', 'title', 'title_uz', 'description', 'description_uz', 'material_type',
            'file', 'download_url', 'download_link', 'order', 'is_active'
        ]


class ConferenceListSerializer(serializers.ModelSerializer):
    """Simplified serializer for conference lists"""
    category = CategorySerializer(read_only=True)
    conference_type = ConferenceTypeSerializer(read_only=True)
    status_uz = serializers.ReadOnlyField()
    is_registration_open = serializers.ReadOnlyField()
    days_until_conference = serializers.ReadOnlyField()
    
    class Meta:
        model = Conference
        fields = [
            'id', 'slug', 'title', 'title_uz', 'short_description', 'short_description_uz',
            'conference_type', 'category', 'status', 'status_uz', 'start_date', 'end_date',
            'location', 'location_uz', 'venue', 'venue_uz', 'max_participants', 
            'current_participants', 'featured_image', 'is_featured', 'is_registration_open',
            'days_until_conference', 'registration_fee', 'order'
        ]


class ConferenceDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for individual conference pages"""
    category = CategorySerializer(read_only=True)
    conference_type = ConferenceTypeSerializer(read_only=True)
    speakers = ConferenceSpeakerSerializer(many=True, read_only=True)
    documents = ConferenceDocumentSerializer(many=True, read_only=True)
    images = ConferenceImageSerializer(many=True, read_only=True)
    venues = ConferenceVenueSerializer(many=True, read_only=True)
    materials = ConferenceMaterialSerializer(many=True, read_only=True)
    status_uz = serializers.ReadOnlyField()
    is_registration_open = serializers.ReadOnlyField()
    days_until_conference = serializers.ReadOnlyField()
    duration_days = serializers.ReadOnlyField()
    
    # Parse topics as list
    topics_list = serializers.SerializerMethodField()
    topics_list_uz = serializers.SerializerMethodField()
    
    class Meta:
        model = Conference
        fields = [
            'id', 'slug', 'title', 'title_uz', 'short_description', 'short_description_uz',
            'description', 'description_uz', 'conference_type', 'category', 'status', 'status_uz',
            'start_date', 'end_date', 'location', 'location_uz', 'venue', 'venue_uz',
            'max_participants', 'current_participants', 'registration_deadline', 'registration_fee',
            'featured_image', 'banner_image', 'organizer', 'organizer_uz', 'contact_email',
            'contact_phone', 'languages', 'topics', 'topics_uz', 'topics_list', 'topics_list_uz',
            'meta_description', 'meta_keywords', 'is_featured', 'is_registration_open',
            'days_until_conference', 'duration_days', 'order', 'speakers', 'documents', 'images', 
            'venues', 'materials', 'created_at', 'updated_at'
        ]
    
    def get_topics_list(self, obj):
        if obj.topics:
            return [topic.strip() for topic in obj.topics.split('\n') if topic.strip()]
        return []
    
    def get_topics_list_uz(self, obj):
        if obj.topics_uz:
            return [topic.strip() for topic in obj.topics_uz.split('\n') if topic.strip()]
        return []


class ConferenceRegistrationSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConferenceRegistration
        fields = [
            'id', 'conference', 'first_name', 'last_name', 'email', 'phone',
            'organization', 'position', 'country', 'city', 'presentation_type',
            'research_area', 'abstract_title', 'abstract_text', 'special_requirements',
            'newsletter_subscription'
        ]
        extra_kwargs = {
            'conference': {'write_only': True}
        }
    
    def create(self, validated_data):
        # Update participant count when registration is created
        registration = super().create(validated_data)
        conference = registration.conference
        conference.current_participants += 1
        conference.save()
        return registration


class PartnerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Partner
        fields = ['id', 'name', 'logo', 'website', 'description', 'order']


class ConferenceStatsSerializer(serializers.Serializer):
    """Serializer for conference statistics"""
    total_conferences = serializers.IntegerField()
    international_conferences = serializers.IntegerField()
    republic_conferences = serializers.IntegerField()
    total_participants = serializers.IntegerField()
    upcoming_conferences = serializers.IntegerField()
    featured_conferences = serializers.IntegerField()


class CertificateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Certificate
        fields = [
            'id', 'conference', 'participant_name', 'certificate_file',
            'certificate_number', 'issue_date'
        ]
        read_only_fields = ['issue_date']


class ArticleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Article
        fields = [
            'id', 'title', 'title_uz', 'authors', 'authors_uz',
            'abstract', 'abstract_uz', 'keywords', 'keywords_uz',
            'doi_link', 'pages', 'file', 'order', 'created_at',
            'user_first_name', 'user_last_name', 'user_email', 'user_phone', 'conference'
        ]


class CollectionDetailSerializer(serializers.ModelSerializer):
    articles = ArticleSerializer(many=True, read_only=True)
    conference = serializers.StringRelatedField()
    
    class Meta:
        model = Collection
        fields = [
            'id', 'conference', 'name', 'name_uz', 'description', 'description_uz',
            'volume_number', 'isbn', 'file', 'content_file', 'cover_image',
            'publication_date', 'is_published', 'created_at', 'updated_at', 'articles'
        ]


class CollectionListSerializer(serializers.ModelSerializer):
    conference = serializers.StringRelatedField()
    article_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Collection
        fields = [
            'id', 'conference', 'name', 'name_uz', 'volume_number',
            'cover_image', 'publication_date', 'is_published', 'article_count'
        ]
    
    def get_article_count(self, obj):
        return obj.articles.count()