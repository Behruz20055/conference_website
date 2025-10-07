'use client'

import { useState, useEffect } from 'react'
import { ConferenceImage } from '@/lib/api'
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'

interface CompactGalleryProps {
  images: ConferenceImage[]
  title?: string
}

export function CompactGallery({ images, title = "Konferensiya gallereyasi" }: CompactGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  if (!images || images.length === 0) {
    return null
  }

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length)
  }

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  const goToImage = (index: number) => {
    setCurrentIndex(index)
  }

  return (
    <div className="mb-8">
      <h3 className="text-xl font-bold text-gray-900 mb-4">{title}</h3>
      
      {/* Horizontal Scrollable Gallery */}
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
        {images.map((image, index) => (
          <Dialog key={image.id}>
            <DialogTrigger asChild>
              <div 
                className="group relative flex-shrink-0 cursor-pointer rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-all duration-300"
                style={{ width: '200px', height: '80px' }}
              >
                <img
                  src={image.image}
                  alt={image.title || `Gallery image ${index + 1}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                
                {/* Overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                  <ZoomIn className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                
                {/* Image title */}
                {image.title && (
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                    <p className="text-white text-xs font-medium truncate">
                      {image.title}
                    </p>
                  </div>
                )}
              </div>
            </DialogTrigger>
            
            <DialogContent className="max-w-4xl">
              <div className="relative">
                <img
                  src={image.image}
                  alt={image.title || `Gallery image ${index + 1}`}
                  className="w-full h-auto max-h-[80vh] object-contain"
                />
                
                {image.title && (
                  <div className="mt-4 text-center">
                    <h4 className="text-lg font-semibold">{image.title}</h4>
                    {image.description && (
                      <p className="text-gray-600 mt-2">{image.description}</p>
                    )}
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        ))}
      </div>
      
      {/* Navigation dots */}
      {images.length > 5 && (
        <div className="flex justify-center mt-4 gap-2">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => goToImage(index)}
              className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                index === currentIndex ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
