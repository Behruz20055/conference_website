'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ImageIcon, PlayCircle, Grid, Video } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ConferenceImage, ConferenceMaterial, ConferenceDocument } from '@/lib/api'
import { GalleryModal } from '@/components/ui/gallery-modal'

interface ConferenceMediaSectionProps {
  images?: ConferenceImage[]
  materials?: ConferenceMaterial[]
  documents?: ConferenceDocument[]
}

export function ConferenceMediaSection({ images = [], materials = [], documents = [] }: ConferenceMediaSectionProps) {
  const [isImageGalleryOpen, setIsImageGalleryOpen] = useState(false)
  const [isVideoGalleryOpen, setIsVideoGalleryOpen] = useState(false)

  // Filter gallery/sidebar images only (not main content images)
  const galleryImages = images.filter(image => image.image_type === 'gallery')
  
  // Add image documents to gallery images
  const imageDocuments = documents.filter(doc => doc.document_type === 'image')
  const allGalleryImages = [
    ...galleryImages,
    ...imageDocuments.map(doc => ({
      id: doc.id,
      image: doc.file,
      title: doc.title,
      title_uz: doc.title_uz,
      description: doc.description,
      description_uz: doc.description_uz,
      image_type: 'gallery',
      order: 0,
      uploaded_at: doc.uploaded_at
    }))
  ]

  // Filter videos from materials and documents
  const videoMaterials = materials.filter(material => {
    const isVideoType = material.material_type === 'video' || 
      /\.(mp4|webm|ogg|mov|avi)$/i.test(material.file)
    return isVideoType
  })
  
  const videoDocuments = documents.filter(doc => doc.document_type === 'video')
  const allVideos = [
    ...videoMaterials,
    ...videoDocuments.map(doc => ({
      id: doc.id,
      conference: '',
      title: doc.title,
      title_uz: doc.title_uz,
      material_type: 'video',
      file: doc.file,
      description: doc.description,
      description_uz: doc.description_uz,
      author: '',
      author_uz: '',
      file_size: 0,
      is_public: true,
      order: 0,
      uploaded_at: doc.uploaded_at
    }))
  ]

  const hasImages = allGalleryImages.length > 0
  const hasVideos = allVideos.length > 0

  if (!hasImages && !hasVideos) {
    return null
  }

  return (
    <div className="space-y-4">
      {/* Images Section */}
      {hasImages && (
        <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
          <CardContent className="p-0" onClick={() => setIsImageGalleryOpen(true)}>
            {/* Preview Image */}
            <div className="relative h-32 overflow-hidden">
              <Image
                src={allGalleryImages[0].image}
                alt={allGalleryImages[0].title || 'Conference images'}
                fill
                className="object-cover transition-transform group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />
              
              {/* Overlay Content */}
              <div className="absolute inset-0 flex flex-col justify-end p-3 text-white">
                <div className="flex items-center gap-2 mb-1">
                  <ImageIcon className="h-4 w-4" />
                  <span className="font-medium text-sm">Konferensiya ramlari</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className="bg-white/20 text-white border-white/30 text-xs">
                    {allGalleryImages.length} {allGalleryImages.length === 1 ? 'rasm' : 'rasm'}
                  </Badge>
                  <div className="flex items-center gap-1 text-xs">
                    <Grid className="h-3 w-3" />
                    <span>Ko'rish</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Compact Thumbnails Preview */}
            {allGalleryImages.length > 1 && (
              <div className="p-2 bg-gray-50">
                <div className="grid grid-cols-4 gap-1">
                  {allGalleryImages.slice(1, 5).map((image, index) => (
                    <div key={image.id} className="relative aspect-square rounded overflow-hidden">
                      <Image
                        src={image.image}
                        alt={image.title || 'Preview'}
                        fill
                        className="object-cover"
                        sizes="60px"
                      />
                    </div>
                  ))}
                </div>
                {allGalleryImages.length > 4 && (
                  <p className="text-xs text-gray-500 mt-1 text-center">
                    +{allGalleryImages.length - 4} ko'proq
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Videos Section */}
      {hasVideos && (
        <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
          <CardContent className="p-0" onClick={() => setIsVideoGalleryOpen(true)}>
            {/* Video Preview */}
            <div className="relative h-32 bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center">
              <div className="text-center text-white">
                <PlayCircle className="h-12 w-12 mx-auto mb-2 opacity-90" />
                <div className="flex items-center gap-2 justify-center mb-1">
                  <Video className="h-4 w-4" />
                  <span className="font-medium text-sm">Konferensiya videolari</span>
                </div>
                <Badge variant="secondary" className="bg-white/20 text-white border-white/30 text-xs">
                  {allVideos.length} {allVideos.length === 1 ? 'video' : 'video'}
                </Badge>
              </div>
              
              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button variant="secondary" size="sm" className="bg-white/90 text-gray-900 hover:bg-white text-xs">
                  Videolarni ko'rish
                </Button>
              </div>
            </div>

            {/* Compact Video List Preview */}
            <div className="p-2 bg-gray-50">
              <div className="space-y-1">
                {allVideos.slice(0, 2).map((video, index) => (
                  <div key={video.id} className="flex items-center gap-2 text-xs p-1 bg-white rounded">
                    <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center flex-shrink-0">
                      <PlayCircle className="h-3 w-3 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{video.title}</p>
                    </div>
                  </div>
                ))}
                {allVideos.length > 2 && (
                  <div className="text-center text-xs text-gray-500 pt-1">
                    +{allVideos.length - 2} ko'proq
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Gallery Modals */}
      <GalleryModal
        isOpen={isImageGalleryOpen}
        onClose={() => setIsImageGalleryOpen(false)}
        title="Konferensiya ramlari"
        images={allGalleryImages}
      />

      <GalleryModal
        isOpen={isVideoGalleryOpen}
        onClose={() => setIsVideoGalleryOpen(false)}
        title="Konferensiya videolari"
        videos={allVideos}
      />
    </div>
  )
}