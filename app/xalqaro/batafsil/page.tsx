"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Globe, Users, Calendar, Award, BookOpen, MapPin, Star } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import { ConferenceHeader } from "@/components/conference-header"
import { Footer } from "@/components/footer"

interface Conference {
  id: string
  slug: string
  title: string
  title_uz: string
  short_description: string
  short_description_uz: string
  conference_type: {
    name: string
    display_name: string
    display_name_uz: string
  }
  status: string
  start_date: string
  end_date: string
  location: string
  location_uz: string
  current_participants: number
  max_participants: number
}

export default function XalqaroBatafsil() {
  const [upcomingConferences, setUpcomingConferences] = useState<Conference[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUpcomingConferences = async () => {
      try {
        setLoading(true)
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/conferences/?conference_type__name=international&status=upcoming&limit=5`)
        if (response.ok) {
          const data = await response.json()
          setUpcomingConferences(data.results || [])
        } else {
          console.error('Failed to fetch upcoming conferences')
          setUpcomingConferences([])
        }
      } catch (error) {
        console.error('Error fetching upcoming conferences:', error)
        setUpcomingConferences([])
      } finally {
        setLoading(false)
      }
    }

    fetchUpcomingConferences()
  }, [])
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <ConferenceHeader />
      
      {/* Hero Section */}
      <section className="relative py-20 bg-primary text-primary-foreground overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-primary/70"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center animate-fade-in">
            <Globe className="w-16 h-16 mx-auto mb-6 animate-bounce" />
            <h1 className="text-4xl md:text-6xl font-bold mb-6 text-balance">Xalqaro Konferensiyalar</h1>
            <p className="text-xl md:text-2xl mb-8 text-primary-foreground/90 text-balance">
              Dunyo miqyosidagi tadqiqotchilar va mutaxassislar bilan aloqa o'rnating, ilmiy yutuqlaringizni global
              darajada taqdim eting
            </p>
          </div>
        </div>
      </section>
      
      {/* Main Content */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto space-y-8">
            {/* About Section */}
            <Card className="animate-slide-in-left">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center">
                  <Globe className="w-6 h-6 mr-3 text-primary" />
                  Xalqaro Konferensiyalar Haqida
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  Renessans Ta'lim Universiteti tomonidan tashkil etiladigan xalqaro konferensiyalar dunyo bo'ylab
                  ilmiy hamjamiyatni birlashtiradi. Bu tadbirlar orqali siz o'z tadqiqotlaringizni global auditoriyaga
                  taqdim etish, xalqaro hamkorlik aloqalarini o'rnatish va eng so'nggi ilmiy yutuqlar bilan tanishish
                  imkoniyatiga ega bo'lasiz.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Har bir konferensiya yuqori sifatli ilmiy dastur, nufuzli ma'ruzachilar va interaktiv muhokamalar
                  bilan boyitilgan. Ishtirokchilar o'z sohasidagi eng yetakchi mutaxassislar bilan bevosita muloqot
                  qilish imkoniyatiga ega bo'ladilar.
                </p>
              </CardContent>
            </Card>

            {/* Key Features */}
            <Card className="animate-slide-in-left" style={{ animationDelay: "0.2s" }}>
              <CardHeader>
                <CardTitle className="text-2xl">Asosiy Xususiyatlar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="flex items-start space-x-3">
                    <Star className="w-5 h-5 text-primary mt-1" />
                    <div>
                      <h4 className="font-semibold mb-1">Yuqori Sifat</h4>
                      <p className="text-sm text-muted-foreground">
                        Barcha maqolalar xalqaro standartlar asosida ko'rib chiqiladi
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <BookOpen className="w-5 h-5 text-primary mt-1" />
                    <div>
                      <h4 className="font-semibold mb-1">Nashr Imkoniyati</h4>
                      <p className="text-sm text-muted-foreground">
                        Scopus va Web of Science indekslariga kiritilgan jurnallarda nashr
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Users className="w-5 h-5 text-primary mt-1" />
                    <div>
                      <h4 className="font-semibold mb-1">Networking</h4>
                      <p className="text-sm text-muted-foreground">
                        Dunyo bo'ylab mutaxassislar bilan aloqa o'rnatish
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Award className="w-5 h-5 text-primary mt-1" />
                    <div>
                      <h4 className="font-semibold mb-1">Sertifikat</h4>
                      <p className="text-sm text-muted-foreground">Xalqaro tan olingan ishtirok sertifikati</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Conferences */}
            <Card className="animate-slide-in-left" style={{ animationDelay: "0.4s" }}>
              <CardHeader>
                <CardTitle className="text-2xl">Yaqinlashayotgan Konferensiyalar</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="p-4 border rounded-lg animate-pulse">
                        <div className="h-4 bg-gray-200 rounded mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : upcomingConferences.length > 0 ? (
                  <div className="space-y-4">
                    {upcomingConferences.map((conference) => (
                      <Link key={conference.id} href={`/xalqaro/${conference.slug}`} className="block">
                        <div className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-semibold text-primary">
                              {conference.title_uz || conference.title}
                            </h4>
                            <Badge className={conference.status === 'registration_open' ? '' : 'variant-outline'}>
                              {conference.status === 'registration_open' ? 'Faol' : 'Ro\'yxatga olish'}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {conference.short_description_uz || conference.short_description}
                          </p>
                          <div className="flex items-center text-xs text-muted-foreground space-x-4">
                            <span className="flex items-center">
                              <Calendar className="w-3 h-3 mr-1" />
                              {new Date(conference.start_date).toLocaleDateString('uz-UZ')} - {new Date(conference.end_date).toLocaleDateString('uz-UZ')}
                            </span>
                            <span className="flex items-center">
                              <MapPin className="w-3 h-3 mr-1" />
                              {conference.location_uz || conference.location}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">Hozircha yaqinlashayotgan xalqaro konferensiyalar yo'q</p>
                    <Button variant="outline">
                      <Link href="/xalqaro">
                        Barcha konferensiyalarni ko'rish
                      </Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  )
}
