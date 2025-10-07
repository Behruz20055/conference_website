"use client"

import { useState, useEffect } from "react"
import { ConferenceHeader } from "@/components/conference-header"
import { ConferenceBanner } from "@/components/conference-banner"
import { Footer } from "@/components/footer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Phone, Mail, ExternalLink, ArrowLeft } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"

interface Venue {
  id: number
  name: string
  name_uz: string
  address: string
  address_uz: string
  description: string
  description_uz: string
  image?: string
  latitude?: number
  longitude?: number
  website?: string
  phone?: string
  email?: string
  order: number
}

export default function ConferenceVenuesPage({ params }: { params: { slug: string } }) {
  const [venues, setVenues] = useState<Venue[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchVenues = async () => {
      try {
        setLoading(true)
        setError(null)
        console.log(`Fetching venues for conference slug: ${params.slug}`)
        console.log('API Base URL:', process.env.NEXT_PUBLIC_API_BASE_URL)
        
        // Try the general venues endpoint with conference slug filter
        let url = `${process.env.NEXT_PUBLIC_API_BASE_URL}/venues/?conference__slug=${params.slug}`
        console.log('Trying URL:', url)
        let response = await fetch(url)
        
        if (!response.ok) {
          console.log('General venues endpoint failed, trying specific endpoint')
          // Fallback to specific endpoint
          url = `${process.env.NEXT_PUBLIC_API_BASE_URL}/conferences/${params.slug}/venues/`
          console.log('Fallback URL:', url)
          response = await fetch(url)
        }
        
        if (response.ok) {
          const data = await response.json()
          console.log('Venues data received:', data)
          console.log('Venues array:', data.results || data)
          setVenues(data.results || data)
        } else {
          console.error('API response not ok:', response.status, response.statusText)
          const errorText = await response.text()
          console.error('Error response body:', errorText)
          setError(`Failed to load venues: ${response.status} ${response.statusText}`)
        }
      } catch (err) {
        console.error('Error fetching venues:', err)
        setError(`Failed to load venues: ${err instanceof Error ? err.message : 'Unknown error'}`)
      } finally {
        setLoading(false)
      }
    }

    fetchVenues()
  }, [params.slug])

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-muted-foreground">Loading venues...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <p className="text-destructive">{error}</p>
              <Button onClick={() => window.location.reload()} className="mt-4">
                Try Again
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <ConferenceHeader conferenceSlug={params.slug} activeSection="venues" />
      <ConferenceBanner conferenceSlug={params.slug} />
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Tashrif manzillari</h1>
          <p className="text-lg text-muted-foreground">
            Konferensiya o'tkaziladigan joylar va ular haqida ma'lumotlar
          </p>
        </div>

        {/* Venues Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {venues.map((venue) => (
            <Card key={venue.id} className="hover:shadow-lg transition-shadow">
              {venue.image && (
                <div className="h-48 overflow-hidden rounded-t-lg">
                  <Image
                    src={venue.image}
                    alt={venue.name_uz || venue.name}
                    width={400}
                    height={200}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-xl">{venue.name_uz || venue.name}</CardTitle>
                <CardDescription className="flex items-start">
                  <MapPin className="w-4 h-4 mr-2 mt-1 flex-shrink-0" />
                  {venue.address_uz || venue.address}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {(venue.description_uz || venue.description) && (
                  <p className="text-muted-foreground">
                    {venue.description_uz || venue.description}
                  </p>
                )}
                
                <div className="space-y-2">
                  {venue.phone && (
                    <div className="flex items-center text-sm">
                      <Phone className="w-4 h-4 mr-2" />
                      <a href={`tel:${venue.phone}`} className="hover:text-primary transition-colors">
                        {venue.phone}
                      </a>
                    </div>
                  )}
                  
                  {venue.email && (
                    <div className="flex items-center text-sm">
                      <Mail className="w-4 h-4 mr-2" />
                      <a href={`mailto:${venue.email}`} className="hover:text-primary transition-colors">
                        {venue.email}
                      </a>
                    </div>
                  )}
                  
                  {venue.website && (
                    <div className="flex items-center text-sm">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      <a 
                        href={venue.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="hover:text-primary transition-colors"
                      >
                        Veb-sayt
                      </a>
                    </div>
                  )}
                </div>

                {venue.latitude && venue.longitude && (
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => window.open(`https://maps.google.com/?q=${venue.latitude},${venue.longitude}`, '_blank')}
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    Xaritada ko'rish
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {venues.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">Hozircha tashrif manzillari qo'shilmagan</p>
            <Link href={`/xalqaro/${params.slug}`}>
              <Button>
                Konferensiyaga qaytish
              </Button>
            </Link>
          </div>
        )}
      </div>
      <Footer />
    </div>
  )
}