'use client'

import { useState, useEffect } from 'react'
import { conferenceApi, Conference } from '@/lib/api'
import { Badge } from '@/components/ui/badge'
import { Calendar, MapPin, Users } from 'lucide-react'

interface ConferenceBannerProps {
  conferenceSlug?: string
}

export function ConferenceBanner({ conferenceSlug }: ConferenceBannerProps) {
  const [conference, setConference] = useState<Conference | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchConference = async () => {
      if (!conferenceSlug) {
        setLoading(false)
        return
      }

      try {
        const conferenceData = await conferenceApi.getConference(conferenceSlug)
        setConference(conferenceData)
      } catch (error) {
        console.error('Error fetching conference:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchConference()
  }, [conferenceSlug])

  if (!conferenceSlug) {
    return null
  }

  if (loading) {
    return (
      <section className="bg-primary text-primary-foreground py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse">
              <div className="flex items-center gap-4 mb-6">
                <div className="h-6 bg-primary-foreground/20 rounded w-24"></div>
                <div className="h-6 bg-primary-foreground/20 rounded w-20"></div>
              </div>
              <div className="h-12 bg-primary-foreground/20 rounded w-3/4 mb-6"></div>
              <div className="h-6 bg-primary-foreground/20 rounded w-1/2 mb-8"></div>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="h-16 bg-primary-foreground/20 rounded"></div>
                <div className="h-16 bg-primary-foreground/20 rounded"></div>
                <div className="h-16 bg-primary-foreground/20 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (!conference) {
    return null
  }

  return (
    <section className="bg-primary text-primary-foreground py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Badge
              variant="secondary"
              className="bg-primary-foreground/20 text-primary-foreground"
            >
              {conference.status_uz}
            </Badge>
            <Badge variant="outline" className="border-primary-foreground/30 text-primary-foreground">
              {conference.category.name_uz}
            </Badge>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold mb-6">{conference.title_uz}</h1>
          <p className="text-base text-primary-foreground/90 mb-8">{conference.short_description_uz}</p>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="flex items-center">
              <Calendar className="w-5 h-5 mr-3" />
              <div>
                <p className="text-sm text-primary-foreground/80">Sana</p>
                <p className="font-semibold">{new Date(conference.start_date).toLocaleDateString("uz-UZ")}</p>
              </div>
            </div>
            <div className="flex items-center">
              <MapPin className="w-5 h-5 mr-3" />
              <div>
                <p className="text-sm text-primary-foreground/80">Joylashuv</p>
                <p className="font-semibold">{conference.location_uz}</p>
              </div>
            </div>
            <div className="flex items-center">
              <Users className="w-5 h-5 mr-3" />
              <div>
                <p className="text-sm text-primary-foreground/80">Ishtirokchilar</p>
                <p className="font-semibold">{conference.current_participants}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}