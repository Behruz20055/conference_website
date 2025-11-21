'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { X, ChevronLeft, ChevronRight, Play, Pause, Download } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ConferenceImage, ConferenceMaterial } from '@/lib/api'

interface GalleryModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  images?: ConferenceImage[]
  videos?: ConferenceMaterial[]
}

export function GalleryModal({ isOpen, onClose, title, images = [], videos = [] }: GalleryModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isVideoPlaying, setIsVideoPlaying] = useState(false)
  
  const totalItems = images.length + videos.length
  const currentItem = currentIndex < images.length 
    ? { type: 'image' as const, data: images[currentIndex] }
    : { type: 'video' as const, data: videos[currentIndex - images.length] }

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : totalItems - 1))
    setIsVideoPlaying(false)
  }, [totalItems])

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev < totalItems - 1 ? prev + 1 : 0))
    setIsVideoPlaying(false)
  }, [totalItems])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (!isOpen) return
      
      switch (event.key) {
        case 'ArrowLeft':
          goToPrevious()
          break
        case 'ArrowRight':
          goToNext()
          break
        case 'Escape':
          onClose()
          break
      }
    }

    document.addEventListener('keydown', handleKeyPress)
    return () => document.removeEventListener('keydown', handleKeyPress)
  }, [isOpen, goToPrevious, goToNext, onClose])

  // Reset index when modal opens
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(0)
      setIsVideoPlaying(false)
    }
  }, [isOpen])

  const isVideoFile = (filename: string) => {
    const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov', '.avi']
    return videoExtensions.some(ext => filename.toLowerCase().endsWith(ext))
  }

  const handleDownload = (material: ConferenceMaterial) => {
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
      window.open(fullUrl, '_blank')
    } catch (error) {
      console.error('Download failed:', error)
    }
  }

  if (totalItems === 0) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-xl font-semibold">{title}</DialogTitle>
        </DialogHeader>
        
        <div className="relative flex-1 p-6">
          {/* Navigation buttons */}
          {totalItems > 1 && (
            <>
              <Button
                variant="outline"
                size="icon"
                className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 bg-white/90 hover:bg-white"
                onClick={goToPrevious}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 bg-white/90 hover:bg-white"
                onClick={goToNext}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </>
          )}

          {/* Content display */}
          <div className="w-full h-[500px] flex items-center justify-center bg-gray-50 rounded-lg overflow-hidden">
            {currentItem.type === 'image' ? (
              <div className="relative w-full h-full">
                <Image
                  src={currentItem.data.image}
                  alt={currentItem.data.title || 'Conference image'}
                  fill
                  className="object-contain"
                  priority
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 70vw"
                />
              </div>
            ) : (
              <div className="relative w-full h-full">
                {isVideoFile(currentItem.data.file) ? (
                  <video
                    src={currentItem.data.download_link || currentItem.data.download_url || currentItem.data.file}
                    controls
                    className="w-full h-full object-contain"
                    onPlay={() => setIsVideoPlaying(true)}
                    onPause={() => setIsVideoPlaying(false)}
                  >
                    Your browser does not support the video tag.
                  </video>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-gray-500">
                    <Play className="h-16 w-16 mb-4" />
                    <p className="text-lg font-medium text-center mb-2">{currentItem.data.title}</p>
                    <p className="text-sm text-center mb-4 max-w-md">
                      {currentItem.data.description || 'Click to download video'}
                    </p>
                    <Button 
                      className="gap-2"
                      onClick={() => handleDownload(currentItem.data)}
                    >
                      <Download className="h-4 w-4" />
                      Download Video
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Item info */}
          <div className="mt-4">
            <h3 className="text-lg font-medium">
              {currentItem.type === 'image' 
                ? currentItem.data.title || 'Conference Image'
                : currentItem.data.title
              }
            </h3>
            {currentItem.data.description && (
              <p className="text-gray-600 mt-2">{currentItem.data.description}</p>
            )}
            
            {/* Counter */}
            <div className="flex justify-between items-center mt-4">
              <span className="text-sm text-gray-500">
                {currentIndex + 1} of {totalItems}
              </span>
              {currentItem.type === 'image' && (
                <span className="text-xs text-gray-400">
                  Uploaded: {new Date(currentItem.data.uploaded_at).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>

          {/* Thumbnails */}
          {totalItems > 1 && (
            <div className="mt-4 max-h-24 overflow-y-auto">
              <div className="grid grid-cols-8 gap-2">
                {images.map((image, index) => (
                  <button
                    key={`image-${image.id}`}
                    onClick={() => setCurrentIndex(index)}
                    className={`relative aspect-square rounded border-2 overflow-hidden transition-all hover:border-blue-400 ${
                      currentIndex === index ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200'
                    }`}
                  >
                    <Image
                      src={image.image}
                      alt={image.title || 'Thumbnail'}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </button>
                ))}
                {videos.map((video, index) => (
                  <button
                    key={`video-${video.id}`}
                    onClick={() => setCurrentIndex(images.length + index)}
                    className={`relative aspect-square rounded border-2 flex items-center justify-center bg-gray-100 transition-all hover:border-blue-400 ${
                      currentIndex === images.length + index ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200'
                    }`}
                  >
                    <Play className="h-6 w-6 text-gray-600" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}