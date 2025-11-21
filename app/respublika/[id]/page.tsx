"use client"
"use client"

import { Badge } from "@/components/ui/badge"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Calendar, MapPin, Users, Download, ExternalLink } from "lucide-react"
import Image from "next/image"
import { notFound } from "next/navigation"
import ConferenceHeader from "@/components/conference-header"
import Footer from "@/components/footer"
import { conferenceApi, Conference, Partner, partnerApi, ConferenceImage } from "@/lib/api"
import { ConferenceMediaSection } from "@/components/ui/conference-media-section"
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"

export default function ConferenceDetailPage({ params }: { params: { id: string } }) {
  const [conference, setConference] = useState<Conference | null>(null)
  const [partners, setPartners] = useState<Partner[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeSection, setActiveSection] = useState<string>('about')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalPartners, setTotalPartners] = useState(0)
  const itemsPerPage = 6

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const [conferenceData, partnersData] = await Promise.all([
          conferenceApi.getConference(params.id),
          partnerApi.getPartners()
        ])
        
        console.log('Conference data:', conferenceData)
        console.log('Partners data:', partnersData)
        console.log('Partners array:', Array.isArray(partnersData))
        console.log('Partners length:', partnersData?.length)
        
        setConference(conferenceData)
        // Handle different API response formats
        const partnersArray = Array.isArray(partnersData) 
          ? partnersData 
          : (partnersData?.results || partnersData?.data || [])
        
        console.log('Processed partners array:', partnersArray)
        setPartners(partnersArray)
        setTotalPartners(partnersArray.length)
        setTotalPages(Math.ceil(partnersArray.length / itemsPerPage))
      } catch (err: any) {
        console.error('Error fetching conference:', err)
        console.error('Error details:', err.response?.data || err.message)
        setError('Conference not found')
        setPartners([]) // Ensure partners is always an array
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [params.id])

  const handleSectionClick = (section: string) => {
    setActiveSection(section)
    // Scroll to section logic can be added here
    const element = document.getElementById(section)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <ConferenceHeader 
          activeSection={activeSection} 
          onSectionClick={handleSectionClick} 
          conferenceSlug={conference?.slug} 
        />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading conference details...</p>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  if (error || !conference) {
    return notFound()
  }

  return (
    <div className="min-h-screen bg-background">
      <ConferenceHeader 
        activeSection={activeSection} 
        onSectionClick={handleSectionClick} 
        conferenceSlug={conference?.slug} 
      />

      {/* Hero Section */}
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
            <h1 className="text-4xl md:text-5xl font-bold mb-6">{conference.title_uz}</h1>
            <p className="text-xl text-primary-foreground/90 mb-8">{conference.short_description_uz}</p>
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

      {/* Main Content */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-4 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-3 space-y-8">
                <Card>
                  <CardHeader>
                    <CardTitle>Konferensiya haqida</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <h3 className="text-2xl font-semibold text-primary">{conference.title_uz}</h3>

                      {conference.featured_image && (
                        <div className="w-full">
                          <Image
                            src={conference.featured_image}
                            alt="Konferensiya haqida"
                            width={900}
                            height={600}
                            className="w-full rounded-lg shadow-lg"
                          />
                        </div>
                      )}

                      <div className="prose prose-gray max-w-none">
                        <p className="text-muted-foreground leading-relaxed text-lg">
                          {conference.description_uz || conference.description}
                        </p>
                      </div>

                      {/* Conference Images Gallery - Single Column Layout */}
                      {conference.images && conference.images.filter(img => img.image_type === 'main').length > 0 && (
                        <div className="space-y-6">
                          {conference.images
                            .filter(img => img.image_type === 'main')
                            .sort((a, b) => a.order - b.order)
                            .map((image) => (
                            <div key={image.id} className="w-full">
                              <Image
                                src={image.image}
                                alt={image.title_uz || image.title || "Conference image"}
                                width={900}
                                height={600}
                                className="w-full rounded-lg shadow-lg"
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      {conference.topics_list_uz && conference.topics_list_uz.length > 0 && (
                        <div className="space-y-4">
                          <h4 className="text-xl font-semibold text-primary">Konferensiyaning asosiy yo'nalishlari:</h4>
                          <ul className="space-y-3 text-muted-foreground">
                            {conference.topics_list_uz.map((topic, index) => (
                              <li key={index} className="flex items-start">
                                <span className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></span>
                                {topic}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {conference.speakers && conference.speakers.length > 0 && (
                      <div className="mb-8">
                        <h4 className="text-lg font-semibold text-primary mb-4">Ma'ruzachilar</h4>
                        <div className="grid md:grid-cols-2 gap-4">
                          {conference.speakers.slice(0, 4).map((speaker) => (
                            <div key={speaker.id} className="flex items-center space-x-3 p-4 border rounded-lg">
                              {speaker.photo && (
                                <Image
                                  src={speaker.photo}
                                  alt={speaker.name}
                                  width={60}
                                  height={60}
                                  className="rounded-full"
                                />
                              )}
                              <div>
                                <p className="font-semibold">{speaker.name}</p>
                                <p className="text-sm text-muted-foreground">{speaker.title_uz || speaker.title}</p>
                                <p className="text-xs text-muted-foreground">{speaker.organization_uz || speaker.organization}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Additional Information */}
                    <div className="bg-muted/50 p-6 rounded-lg">
                      <h4 className="font-semibold text-primary mb-3">Konferensiyaning asosiy maqsadi</h4>
                      <div className="text-sm text-muted-foreground space-y-3">
                        <p className="italic">
                          "Pedagogik ta'limning ilmiy-metodik muammolari: innovation yondashuvlar va tadqiqotlar"
                          mavzusidagi respublika ilmiy-nazariy konferensiya professor-o'qituvchilar, doktorantlar, yosh
                          olimlar va talabalar uchun mo'ljallangan ilmiy anjuman hisoblanadi.
                        </p>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <p className="mb-2">• Pedagogik ta'limdagi dolzarb ilmiy-metodik muammolarni aniqlash</p>
                            <p className="mb-2">
                              • Innovation yondashuvlar hamda zamonaviy tadqiqot metodologiyalarini o'rganish
                            </p>
                          </div>
                          <div>
                            <p className="mb-2">
                              • Mazkur konferensiya ilmiy jamoatchilik va oliy ta'lim muassasalari uchun samarali
                            </p>
                            <p className="mb-2">
                              • Yosh olimlar va izlanuvchilar o'rtasida hamkorlik va ilmiy tarmoqlanish
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Conference Proceedings */}
                {conference.documents && conference.documents.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Konferensiya to'plami</CardTitle>
                      <CardDescription>Konferensiya materiallari va ilmiy maqolalar to'plami</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {conference.documents.map((document) => (
                        <div key={document.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div>
                            <h4 className="font-semibold">{document.title_uz || document.title}</h4>
                            <p className="text-sm text-muted-foreground">
                              {document.description_uz || document.description}
                            </p>
                          </div>
                          <a href={document.file} target="_blank" rel="noopener noreferrer">
                            <Button variant="outline" size="sm">
                              <Download className="w-4 h-4 mr-2" />
                              Yuklab olish
                            </Button>
                          </a>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Event Details */}
                <Card>
                  <CardHeader>
                    <CardTitle>Tadbir tafsilotlari</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Tashkilotchi</p>
                      <p className="text-sm">{conference.organizer_uz || conference.organizer}</p>
                    </div>
                    <Separator />
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Joylashuv</p>
                      <p className="text-sm">{conference.venue_uz || conference.venue}</p>
                    </div>
                    <Separator />
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Til</p>
                      <p className="text-sm">{conference.languages}</p>
                    </div>
                    <Separator />
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Ro'yxatga olish</p>
                      <p className="text-sm">
                        {conference.is_registration_open ? "Ochiq" : "Yopiq"}
                      </p>
                    </div>
                    <Separator />
                    {conference.is_registration_open ? (
                      <Button className="w-full" asChild>
                        <a href={`/royxatdan-otish?conference=${conference.slug}`}>
                          Ro'yxatdan o'tish
                        </a>
                      </Button>
                    ) : (
                      <Button className="w-full" disabled>
                        Ro'yxatga olish yopiq
                      </Button>
                    )}
                  </CardContent>
                </Card>

                {/* Conference Media Sections */}
                <ConferenceMediaSection 
                  images={conference.images}
                  materials={conference.materials}
                  documents={conference.documents}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Partners Section */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">Bizning hamkorlar</h2>
            {partners && partners.length > 0 ? (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 items-center">
                  {partners
                    .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                    .map((partner, index) => (
                    <a
                      key={index}
                      href={partner.website || '#'}
                      target={partner.website ? '_blank' : '_self'}
                      rel={partner.website ? 'noopener noreferrer' : undefined}
                      className="flex items-center justify-center p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                    >
                      {partner.logo ? (
                        <Image
                          src={partner.logo}
                          alt={partner.name}
                          width={120}
                          height={60}
                          className="max-w-full h-auto opacity-70 hover:opacity-100 transition-opacity"
                        />
                      ) : (
                        <span className="text-sm font-medium text-center">{partner.name}</span>
                      )}
                    </a>
                  ))}
                </div>
                
                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-8">
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious 
                            href="#"
                            onClick={(e) => {
                              e.preventDefault()
                              if (currentPage > 1) {
                                setCurrentPage(currentPage - 1)
                              }
                            }}
                            className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
                          />
                        </PaginationItem>
                        
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                          <PaginationItem key={page}>
                            <PaginationLink
                              href="#"
                              onClick={(e) => {
                                e.preventDefault()
                                setCurrentPage(page)
                              }}
                              isActive={currentPage === page}
                            >
                              {page}
                            </PaginationLink>
                          </PaginationItem>
                        ))}
                        
                        <PaginationItem>
                          <PaginationNext 
                            href="#"
                            onClick={(e) => {
                              e.preventDefault()
                              if (currentPage < totalPages) {
                                setCurrentPage(currentPage + 1)
                              }
                            }}
                            className={currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center text-muted-foreground">
                <p>Hamkorlar haqida ma'lumot yuklanmoqda...</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
