"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, MapPin, Users } from "lucide-react"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { conferenceApi, Conference } from "@/lib/api"

export default function RespublikaPage() {
  const [conferences, setConferences] = useState<Conference[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchConferences = async () => {
      try {
        setLoading(true)
        const response = await conferenceApi.getConferences({
          conference_type__name: 'republic'
        })
        setConferences(response.results || response)
      } catch (err) {
        console.error('Error fetching conferences:', err)
        setError('Failed to load conferences')
      } finally {
        setLoading(false)
      }
    }

    fetchConferences()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading conferences...</p>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <p className="text-destructive">{error}</p>
            <Button onClick={() => window.location.reload()} className="mt-4">
              Try Again
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    )
  }
  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="bg-primary text-primary-foreground py-16 animate-fade-in">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 animate-fade-in-up">Respublika konferensiyalari</h1>
            <p className="text-xl text-primary-foreground/90 mb-8 animate-fade-in-up animation-delay-200">
              O'zbekiston bo'ylab o'tkaziladigan milliy va respublika miqyosidagi ilmiy konferensiyalar
            </p>
          </div>
        </div>
      </section>

      {/* Conferences List */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {conferences.map((conference, index) => (
              <Card
                key={conference.id}
                className="hover:shadow-lg transition-all duration-300 hover-lift animate-scale-in hover:scale-105"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <Badge
                      variant={
                        conference.status === "completed"
                          ? "secondary"
                          : conference.status === "upcoming"
                            ? "default"
                            : "outline"
                      }
                    >
                      {conference.status_uz}
                    </Badge>
                    <Badge variant="outline">{conference.category.name_uz}</Badge>
                  </div>
                  <CardTitle className="text-xl mb-2">{conference.title_uz}</CardTitle>
                  <CardDescription className="text-base">{conference.short_description_uz}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 mr-2" />
                      {new Date(conference.start_date).toLocaleDateString("uz-UZ")}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <MapPin className="w-4 h-4 mr-2" />
                      {conference.location_uz}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Users className="w-4 h-4 mr-2" />
                      {conference.current_participants} ishtirokchi
                    </div>
                  </div>
                  <Link href={`/respublika/${conference.slug}`}>
                    <Button className="w-full hover:scale-105 transition-transform duration-200">
                      Batafsil ma'lumot
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
