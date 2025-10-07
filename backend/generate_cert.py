import os, sys
sys.path.append('.')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'conference_backend.settings')
import django
django.setup()

from PIL import Image, ImageDraw
from django.conf import settings
from conferences.models import Certificate

# Get the certificate
cert = Certificate.objects.get(participant_name='Bekmirzayev Behruz')
print(f'Processing certificate for: {cert.participant_name}')

# Conference project exact formula
def calculate_text_position(name, base_x=2055, multiplier=50):
    name_length = len(name) // 2
    return base_x - (multiplier * name_length)

# Path to the certificate template
template_path = os.path.join(settings.MEDIA_ROOT, 'certificates', 'blue.jpg')
print(f'Template path: {template_path}')

if os.path.exists(template_path):
    img = Image.open(template_path)
    draw = ImageDraw.Draw(img)
    
    # Conference project exact coordinates
    x_position = calculate_text_position(cert.participant_name, base_x=2055, multiplier=50)
    y_position = 1330
    
    print(f'Text position: x={x_position}, y={y_position}')
    
    # Add participant name to certificate - Conference project exact parameters
    draw.text(
        (x_position, y_position),
        cert.participant_name.upper(),
        font_size=80,
        stroke_width=2,
        stroke_fill='#00334d',
        fill='#00334d'
    )
    
    # Create certificate file name
    safe_name = ''.join(c if c.isalnum() or c in (' ', '-', '_') else '' for c in cert.participant_name)
    certificate_filename = f'certificate_{safe_name.replace(" ", "_")}.jpg'
    
    # Save to media/certificates/generated/
    generated_dir = os.path.join(settings.MEDIA_ROOT, 'certificates', 'generated')
    os.makedirs(generated_dir, exist_ok=True)
    
    certificate_path = os.path.join(generated_dir, certificate_filename)
    
    # Save the generated certificate
    img.save(certificate_path, format='JPEG', quality=95)
    img.close()
    
    # Update the certificate record with the file path
    cert.certificate_file = f'certificates/generated/{certificate_filename}'
    cert.save()
    
    print(f'Certificate generated and saved to: {certificate_path}')
    print(f'Certificate file updated: {cert.certificate_file}')
else:
    print(f'Template not found at: {template_path}')