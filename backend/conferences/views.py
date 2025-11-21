from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.views import View
from rest_framework import viewsets, status, filters
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from django.db.models import Count, Q
from django.http import JsonResponse
from django.core.files.base import ContentFile
from django.conf import settings
import json
import io
import os
from PIL import Image, ImageDraw, ImageFont
from .models import (
    Category, ConferenceType, Conference, ConferenceRegistration, Partner,
    Certificate, Collection, Article, ConferenceVenue, ConferenceMaterial
)
from .serializers import (
    CategorySerializer, ConferenceTypeSerializer, ConferenceListSerializer,
    ConferenceDetailSerializer, ConferenceRegistrationSerializer, PartnerSerializer,
    ConferenceStatsSerializer, CertificateSerializer, CollectionListSerializer,
    CollectionDetailSerializer, ArticleSerializer, ConferenceVenueSerializer,
    ConferenceMaterialSerializer
)


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for conference categories"""
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    lookup_field = 'id'


class ConferenceTypeViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for conference types"""
    queryset = ConferenceType.objects.all()
    serializer_class = ConferenceTypeSerializer
    lookup_field = 'name'


class ConferenceViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for conferences with list and detail views"""
    queryset = Conference.objects.filter(is_published=True).select_related(
        'category', 'conference_type'
    ).prefetch_related('speakers', 'documents')
    
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['conference_type__name', 'category__name', 'status', 'is_featured']
    search_fields = ['title', 'title_uz', 'description', 'description_uz']
    ordering_fields = ['start_date', 'created_at', 'title']
    ordering = ['-start_date']
    lookup_field = 'slug'
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ConferenceDetailSerializer
        return ConferenceListSerializer
    
    @action(detail=False, methods=['get'])
    def featured(self, request):
        """Get featured conferences"""
        featured_conferences = self.get_queryset().filter(is_featured=True)[:6]
        serializer = self.get_serializer(featured_conferences, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def upcoming(self, request):
        """Get upcoming conferences"""
        upcoming_conferences = self.get_queryset().filter(
            start_date__gte=timezone.now(),
            status__in=['upcoming', 'registration_open']
        )[:10]
        serializer = self.get_serializer(upcoming_conferences, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def by_type(self, request):
        """Get conferences grouped by type"""
        conference_type = request.query_params.get('type')
        if not conference_type:
            return Response({'error': 'Type parameter is required'}, status=400)
        
        conferences = self.get_queryset().filter(conference_type__name=conference_type)
        
        # Apply additional filters
        status_filter = request.query_params.get('status')
        if status_filter:
            conferences = conferences.filter(status=status_filter)
        
        # Pagination
        page = self.paginate_queryset(conferences)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = self.get_serializer(conferences, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Get conference statistics"""
        queryset = self.get_queryset()
        
        total_conferences = queryset.count()
        international_conferences = queryset.filter(conference_type__name='international').count()
        republic_conferences = queryset.filter(conference_type__name='republic').count()
        total_participants = sum(conference.current_participants for conference in queryset)
        upcoming_conferences = queryset.filter(
            start_date__gte=timezone.now(),
            status__in=['upcoming', 'registration_open']
        ).count()
        featured_conferences = queryset.filter(is_featured=True).count()
        
        stats_data = {
            'total_conferences': total_conferences,
            'international_conferences': international_conferences,
            'republic_conferences': republic_conferences,
            'total_participants': total_participants,
            'upcoming_conferences': upcoming_conferences,
            'featured_conferences': featured_conferences,
        }
        
        serializer = ConferenceStatsSerializer(stats_data)
        return Response(serializer.data)


class ConferenceRegistrationViewSet(viewsets.ModelViewSet):
    """ViewSet for conference registrations"""
    queryset = ConferenceRegistration.objects.all()
    serializer_class = ConferenceRegistrationSerializer
    http_method_names = ['post', 'get']  # Only allow POST and GET
    
    def get_queryset(self):
        # Only allow users to see their own registrations if authenticated
        # For now, return empty queryset for GET requests
        return ConferenceRegistration.objects.none()
    
    def create(self, request, *args, **kwargs):
        """Create a new conference registration"""
        print(f"Registration request data: {request.data}")  # Debug logging
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            # Check if conference allows registration
            conference_id = serializer.validated_data['conference'].id
            conference = Conference.objects.get(id=conference_id)
            
            if not conference.is_registration_open:
                return Response(
                    {'error': 'Registration is not open for this conference'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Check if user already registered
            email = serializer.validated_data['email']
            if ConferenceRegistration.objects.filter(
                conference=conference, email=email
            ).exists():
                return Response(
                    {'error': 'You have already registered for this conference'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            registration = serializer.save()
            return Response(
                {
                    'message': 'Registration successful',
                    'registration_id': registration.id
                },
                status=status.HTTP_201_CREATED
            )
        
        print(f"Serializer errors: {serializer.errors}")  # Debug logging
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PartnerViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for partners"""
    queryset = Partner.objects.filter(is_active=True).order_by('order')
    serializer_class = PartnerSerializer


class CertificateViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for certificates"""
    queryset = Certificate.objects.filter(is_active=True)
    serializer_class = CertificateSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['conference']
    search_fields = ['participant_name', 'certificate_number']
    
    @action(detail=False, methods=['get'])
    def by_conference(self, request):
        """Get certificates grouped by conference"""
        conference_id = request.query_params.get('conference_id')
        if not conference_id:
            return Response({'error': 'conference_id parameter is required'}, status=400)
        
        certificates = self.get_queryset().filter(conference_id=conference_id)
        
        # Group certificates by participant name for selection
        certificate_data = []
        for cert in certificates:
            certificate_data.append({
                'id': cert.id,
                'label': cert.participant_name,
                'value': cert.id,
                'certificate_file': cert.certificate_file.url if cert.certificate_file else None,
                'certificate_number': cert.certificate_number,
                'issue_date': cert.issue_date
            })
        
        return Response(certificate_data)
    
    @action(detail=False, methods=['get'])
    def search_participant(self, request):
        """Search for participant certificates"""
        participant_name = request.query_params.get('name')
        conference_id = request.query_params.get('conference_id')
        
        if not participant_name:
            return Response({'error': 'name parameter is required'}, status=400)
        
        certificates = self.get_queryset().filter(
            participant_name__icontains=participant_name
        )
        
        if conference_id:
            certificates = certificates.filter(conference_id=conference_id)
        
        serializer = self.get_serializer(certificates, many=True)
        return Response(serializer.data)


class CollectionViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for collections"""
    queryset = Collection.objects.filter(is_published=True).select_related('conference').prefetch_related('articles')
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['conference']
    search_fields = ['name', 'name_uz', 'isbn']
    ordering_fields = ['publication_date', 'volume_number']
    ordering = ['-publication_date']
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return CollectionDetailSerializer
        return CollectionListSerializer
    
    @action(detail=True, methods=['get'])
    def articles(self, request, pk=None):
        """Get articles for a specific collection"""
        collection = self.get_object()
        articles = collection.articles.all().order_by('order', 'created_at')
        serializer = ArticleSerializer(articles, many=True)
        return Response({
            'collection': CollectionDetailSerializer(collection).data,
            'articles': serializer.data
        })


class ArticleViewSet(viewsets.ModelViewSet):
    """ViewSet for articles"""
    queryset = Article.objects.select_related('collection__conference')
    serializer_class = ArticleSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['collection', 'collection__conference']
    search_fields = ['title', 'title_uz', 'authors', 'authors_uz']
    ordering_fields = ['created_at', 'order']
    ordering = ['collection', 'order']
    permission_classes = []  # Allow any permissions for article creation
    authentication_classes = []  # No authentication required
    
    @method_decorator(csrf_exempt)
    def dispatch(self, *args, **kwargs):
        return super().dispatch(*args, **kwargs)


def calculate_text_position(name, base_x=2055, multiplier=50):
    """Calculate X position for centering text based on name length - Conference project exact formula"""
    name_length = len(name) // 2
    return base_x - (multiplier * name_length)


class CertificateGeneratorView(View):
    @csrf_exempt
    def dispatch(self, request, *args, **kwargs):
        return super().dispatch(request, *args, **kwargs)
    
    def post(self, request):
        """Generate certificate with participant name using PIL"""
        try:
            data = json.loads(request.body)
            participant_name = data.get('participantName', '').strip()
            
            if not participant_name:
                return JsonResponse({'error': 'Participant name is required'}, status=400)
            
            # Path to the certificate template
            template_path = os.path.join(settings.MEDIA_ROOT, 'certificates', 'blue.jpg')
            
            if not os.path.exists(template_path):
                return JsonResponse({'error': 'Certificate template not found'}, status=404)
            
            # Open the certificate template
            img = Image.open(template_path)
            draw = ImageDraw.Draw(img)
            
            # Calculate text position (center the text) - Conference project exact coordinates
            x_position = calculate_text_position(participant_name, base_x=2055, multiplier=50)
            y_position = 1330  # Conference project Y position
            
            # Add participant name to certificate - Conference project exact parameters
            draw.text(
                (x_position, y_position),
                participant_name.upper(),
                font_size=80,
                stroke_width=2,
                stroke_fill="#00334d",
                fill="#00334d"
            )
            
            # Save certificate image to memory
            img_io = io.BytesIO()
            img.save(img_io, format='JPEG', quality=95)
            img_io.seek(0)
            
            # Close the original image
            img.close()
            
            # Create certificate file name
            safe_name = "".join(c if c.isalnum() or c in (' ', '-', '_') else '' for c in participant_name)
            certificate_filename = f"certificate_{safe_name.replace(' ', '_')}.jpg"
            
            # Save to media/certificates/generated/
            generated_dir = os.path.join(settings.MEDIA_ROOT, 'certificates', 'generated')
            os.makedirs(generated_dir, exist_ok=True)
            
            certificate_path = os.path.join(generated_dir, certificate_filename)
            
            # Save the generated certificate
            with open(certificate_path, 'wb') as f:
                f.write(img_io.getvalue())
            
            # Create certificate record in database
            certificate = Certificate.objects.create(
                participant_name=participant_name,
                certificate_file=f'certificates/generated/{certificate_filename}',
                certificate_number=f'CERT-{timezone.now().strftime("%Y%m%d")}-{Certificate.objects.count() + 1:04d}',
                issue_date=timezone.now().date()
            )
            
            # Return the certificate URL
            certificate_url = f'/media/certificates/generated/{certificate_filename}'
            
            return JsonResponse({
                'success': True,
                'certificate_url': certificate_url,
                'certificate_id': certificate.id,
                'certificate_number': certificate.certificate_number,
                'message': 'Certificate generated successfully'
            })
            
        except json.JSONDecodeError:
            return JsonResponse({'error': 'Invalid JSON data'}, status=400)
        except Exception as e:
            return JsonResponse({'error': f'Certificate generation failed: {str(e)}'}, status=500)


@api_view(['GET'])
def statistics_view(request):
    """API endpoint for website statistics"""
    try:
        # Calculate statistics from the database
        conferences = Conference.objects.filter(is_published=True)
        
        total_conferences = conferences.count()
        total_participants = sum(conference.current_participants for conference in conferences)
        
        # Count unique countries (assuming we have this data in registrations)
        # For now, we'll use a reasonable estimate
        countries_count = 25  # You can make this dynamic based on registration data
        
        # Calculate satisfaction rate (you can make this dynamic based on feedback)
        satisfaction_rate = 95
        
        # Additional statistics
        international_conferences = conferences.filter(conference_type__name='international').count()
        republic_conferences = conferences.filter(conference_type__name='republic').count()
        upcoming_conferences = conferences.filter(
            start_date__gte=timezone.now(),
            status__in=['upcoming', 'registration_open']
        ).count()
        
        stats = {
            'total_conferences': total_conferences,
            'total_participants': total_participants,
            'countries_count': countries_count,
            'satisfaction_rate': satisfaction_rate,
            'international_conferences': international_conferences,
            'republic_conferences': republic_conferences,
            'upcoming_conferences': upcoming_conferences,
        }
        
        return Response(stats)
        
    except Exception as e:
        return Response(
            {'error': f'Error fetching statistics: {str(e)}'}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


class ConferenceVenueViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for conference venues"""
    queryset = ConferenceVenue.objects.all()
    serializer_class = ConferenceVenueSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['conference__slug']
    search_fields = ['name', 'name_uz', 'address']
    ordering_fields = ['order', 'name']
    ordering = ['order', 'name']
    
    def get_queryset(self):
        queryset = ConferenceVenue.objects.all()
        # Filter by conference slug if provided in URL
        conference_slug = self.kwargs.get('slug')
        if conference_slug:
            queryset = queryset.filter(conference__slug=conference_slug)
        return queryset


class ConferenceMaterialViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for conference materials"""
    queryset = ConferenceMaterial.objects.filter(is_active=True)
    serializer_class = ConferenceMaterialSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['conference__slug', 'material_type', 'is_active']
    search_fields = ['title', 'title_uz', 'description']
    ordering_fields = ['material_type', 'order', 'title']
    ordering = ['material_type', 'order', 'title']
    
    def get_queryset(self):
        queryset = ConferenceMaterial.objects.filter(is_active=True)
        # Filter by conference slug if provided in URL
        conference_slug = self.kwargs.get('slug')
        if conference_slug:
            queryset = queryset.filter(conference__slug=conference_slug)
        return queryset