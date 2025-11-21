'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ConferenceHeader } from '@/components/conference-header'
import { ConferenceBanner } from '@/components/conference-banner'
import { CompactGallery } from '@/components/ui/compact-gallery'
import { Footer } from '@/components/footer'
import { getConferenceMaterials, conferenceApi } from '@/lib/api'
import { ConferenceMaterial, ConferenceImage } from '@/lib/api'
import { formatDate } from '@/lib/date-utils'
import { FileText, Download, Calendar, Tag, Award } from 'lucide-react'

export default function MaterialsPage() {
  const params = useParams()
  const router = useRouter()
  const conferenceSlug = params.slug as string
  const [materials, setMaterials] = useState<ConferenceMaterial[]>([])
  const [conferenceImages, setConferenceImages] = useState<ConferenceImage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedType, setSelectedType] = useState<string>('all')

  console.log('MaterialsPage - Conference slug:', conferenceSlug, 'Type:', typeof conferenceSlug)

  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        setLoading(true)
        
        // Add validation for conference slug
        if (!conferenceSlug || conferenceSlug === 'undefined') {
          setError('Conference not found')
          return
        }
        
        console.log('Fetching materials for conference:', conferenceSlug)
        const [materialsData, conferenceData] = await Promise.all([
          getConferenceMaterials(conferenceSlug),
          conferenceApi.getConference(conferenceSlug)
        ])
        setMaterials(materialsData)
        
        // Extract gallery images from conference data
        if (conferenceData?.images) {
          const galleryImages = conferenceData.images.filter(
            (img: ConferenceImage) => img.image_type === 'gallery'
          )
          setConferenceImages(galleryImages)
        }
      } catch (err) {
        setError('Failed to load conference materials')
        console.error('Error fetching materials:', err)
      } finally {
        setLoading(false)
      }
    }

    if (conferenceSlug && conferenceSlug !== 'undefined') {
      fetchMaterials()
    } else {
      setLoading(false)
      setError('Invalid conference identifier')
    }
  }, [conferenceSlug])

  const materialTypes = [
    { value: 'all', label: 'Barcha materiallar' },
    { value: 'information_letter', label: 'Axborot xati' },
    { value: 'program', label: 'Dastur' },
    { value: 'presentation_template', label: 'Taqdimot shabloni' },
    { value: 'proceedings', label: 'Konferensiya to\'plami' }
  ]

  const filteredMaterials = selectedType === 'all' 
    ? materials 
    : materials.filter(material => material.material_type === selectedType)

  const handleCertificateClick = () => {
    router.push(`/sertifikat?conference=${conferenceSlug}`)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleDownload = async (material: ConferenceMaterial) => {
    // Special handling for certificate type - redirect to certificate page with conference filter
    if (material.material_type === 'certificate_info') {
      window.location.href = `/sertifikat?conference=${conferenceSlug}`
      return
    }

    try {
      // Use the download_link property which properly handles file URLs
      let downloadUrl = material.download_link || material.download_url || material.file
      
      if (!downloadUrl) {
        console.error('No download URL available for material:', material)
        return
      }
      
      // Fix URL if it incorrectly includes /api/ prefix
      if (downloadUrl.startsWith('/api/media/')) {
        downloadUrl = downloadUrl.replace('/api/media/', '/media/')
      }
      
      // For absolute URLs, open in new tab
      if (downloadUrl.startsWith('http')) {
        window.open(downloadUrl, '_blank')
        return
      }
      
      // For relative URLs, construct the full URL without the /api prefix
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'
      // Remove /api from the end if present
      const cleanBaseUrl = baseUrl.replace(/\/api$/, '')
      const fullUrl = `${cleanBaseUrl}${downloadUrl}`
      
      // Create a direct link to the file instead of fetching it
      // This approach works better in production environments
      const link = document.createElement('a')
      link.href = fullUrl
      link.target = '_blank'
      link.download = material.title || 'download'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error('Download failed:', error)
      // Fallback: try to open in new tab using the download_link
      let downloadUrl = material.download_link || material.download_url || material.file
      if (downloadUrl) {
        // Fix URL if it incorrectly includes /api/ prefix
        if (downloadUrl.startsWith('/api/media/')) {
          downloadUrl = downloadUrl.replace('/api/media/', '/media/')
        }
        
        // For absolute URLs, open directly
        if (downloadUrl.startsWith('http')) {
          window.open(downloadUrl, '_blank')
        } else {
          // For relative URLs, construct the full URL without the /api prefix
          const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'
          // Remove /api from the end if present
          const cleanBaseUrl = baseUrl.replace(/\/api$/, '')
          const fullUrl = `${cleanBaseUrl}${downloadUrl}`
          window.open(fullUrl, '_blank')
        }
      }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <ConferenceHeader conferenceSlug={conferenceSlug} />
        <main className="flex-1 bg-gray-50">
          <div className="container mx-auto px-4 py-12">
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col">
        <ConferenceHeader conferenceSlug={conferenceSlug} />
        <main className="flex-1 bg-gray-50">
          <div className="container mx-auto px-4 py-12">
            <div className="text-center">
              <div className="text-red-500 text-xl mb-4">Xatolik yuz berdi</div>
              <p className="text-gray-600">{error}</p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <ConferenceHeader conferenceSlug={conferenceSlug} />
      <ConferenceBanner conferenceSlug={conferenceSlug} />
      <main className="flex-1 bg-gray-50">
        <div className="container mx-auto px-4 py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
              Konferensiya materiallari
            </h1>
            <p className="text-base text-gray-600 max-w-3xl mx-auto">
              Konferensiya bilan bog'liq barcha materiallar, taqdimotlar va hujjatlar
            </p>
          </div>

          {/* Gallery Section */}
          <div className="mb-12">
            <CompactGallery 
              images={conferenceImages} 
              title="Konferensiya gallereyasi" 
            />
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {materialTypes.map((type) => (
              <button
                key={type.value}
                onClick={() => setSelectedType(type.value)}
                className={`px-6 py-3 rounded-full transition-all duration-200 ${
                  selectedType === type.value
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {type.label}
              </button>
            ))}
            
            {/* Certificate Navigation Button */}
            <button
              onClick={handleCertificateClick}
              className="px-6 py-3 rounded-full transition-all duration-200 bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-blue-300 flex items-center gap-2"
            >
              <Award className="h-4 w-4" />
              Sertifikat
            </button>
          </div>

          {/* Materials Grid */}
          {filteredMaterials.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                Materiallar topilmadi
              </h3>
              <p className="text-gray-500">
                {selectedType === 'all' 
                  ? 'Hozircha konferensiya materiallari yuklanmagan.' 
                  : 'Tanlangan kategoriyada materiallar mavjud emas.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMaterials.map((material) => (
                <div
                  key={material.id}
                  className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 p-6"
                >
                  {/* Material Type Badge */}
                  <div className="flex items-center justify-between mb-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      material.material_type === 'proceedings' ? 'bg-blue-100 text-blue-800' :
                      material.material_type === 'information_letter' ? 'bg-green-100 text-green-800' :
                      material.material_type === 'program' ? 'bg-purple-100 text-purple-800' :
                      material.material_type === 'presentation_template' ? 'bg-yellow-100 text-yellow-800' :
                      material.material_type === 'certificate_info' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      <Tag className="h-3 w-3 mr-1" />
                      {materialTypes.find(t => t.value === material.material_type)?.label || 
                       (material.material_type === 'certificate_info' ? 'Sertifikat' : 'Boshqa')}
                    </span>
                    {material.file_size && (
                      <span className="text-sm text-gray-500">
                        {formatFileSize(material.file_size)}
                      </span>
                    )}
                  </div>

                  {/* Title and Description */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {material.title}
                  </h3>
                  
                  {material.description && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {material.description}
                    </p>
                  )}

                  {/* Author */}
                  {material.author && (
                    <p className="text-sm text-gray-500 mb-4">
                      <span className="font-medium">Muallif:</span> {material.author}
                    </p>
                  )}

                  {/* Upload Date */}
                  <div className="flex items-center text-sm text-gray-500 mb-4">
                    <Calendar className="h-4 w-4 mr-1" />
                    Yuklangan: {formatDate(material.uploaded_at)}
                  </div>

                  {/* Download Button */}
                  <button
                    onClick={() => handleDownload(material)}
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    {material.material_type === 'certificate_info' ? 'Sertifikat olish' : 'Yuklab olish'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}