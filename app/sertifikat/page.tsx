"use client"

import { useState, useEffect } from "react"
import { ConferenceHeader } from "@/components/conference-header"
import { Footer } from "@/components/footer"
import { certificateApi, conferenceApi, Conference } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Award, Search, Download, User, Calendar, Check } from "lucide-react"
import { Command, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command"
import { cn } from "@/lib/utils"

interface CertificateData {
  id: number
  label: string
  value: number
  certificate_file: string | null
  certificate_number: string
  issue_date: string
}

export default function SertifikatPage() {
  const [certificates, setCertificates] = useState<CertificateData[]>([])
  const [selectedCertificate, setSelectedCertificate] = useState("")
  const [loading, setLoading] = useState(false)
  const [certificateData, setCertificateData] = useState<CertificateData | null>(null)
  const [conferenceSlug, setConferenceSlug] = useState<string | null>(null)
  const [conference, setConference] = useState<Conference | null>(null)
  const [open, setOpen] = useState(false)
  const [searchValue, setSearchValue] = useState("")

  // Load conference from URL parameter
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const slug = params.get("conference")

    if (slug) {
      setConferenceSlug(slug)
      // Fetch conference details
      conferenceApi.getConference(slug).then(conf => {
        setConference(conf)
      }).catch(error => {
        console.error('Error fetching conference:', error)
      })
    }
  }, [])

  const handleCertificateSelect = (certificateId: string) => {
    setSelectedCertificate(certificateId)
    const selected = certificates.find(cert => cert.value.toString() === certificateId)
    setCertificateData(selected || null)
    setOpen(false)
    // Keep the search value to show selected name
    if (selected) {
      setSearchValue(selected.label)
    }
  }

  const handleSearch = async (searchTerm: string) => {
    if (!searchTerm.trim() || searchTerm.length < 2) {
      setCertificates([])
      return
    }

    setLoading(true)
    try {
      // Pass conference ID if filtering by conference
      const conferenceId = conference?.id
      const response = await certificateApi.searchParticipant(searchTerm, conferenceId)

      if (response.length > 0) {
        const searchResults = response.map((cert: any) => ({
          id: cert.id,
          label: cert.participant_name,
          value: cert.id,
          certificate_file: cert.certificate_file,
          certificate_number: cert.certificate_number,
          issue_date: cert.issue_date
        }))
        setCertificates(searchResults)
      } else {
        setCertificates([])
      }
    } catch (error) {
      console.error('Error searching certificates:', error)
      setCertificates([])
    } finally {
      setLoading(false)
    }
  }

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue) {
        handleSearch(searchValue)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [searchValue, conference])

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <ConferenceHeader
        conferenceSlug={conferenceSlug || undefined}
      />

      <div className="py-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-in">
            <Award className="w-16 h-16 mx-auto mb-6 text-primary animate-bounce" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-balance">Sertifikat Olish</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
              {conference
                ? `${conference.title_uz} konferensiyasi ishtirokchilari o'z sertifikatlarini quyidagi forma orqali yuklab olishlari mumkin.`
                : "Konferensiya ishtirokchilari o'z sertifikatlarini quyidagi forma orqali yuklab olishlari mumkin."
              }
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="space-y-8">
              {/* Search existing certificates with autocomplete */}
              <Card className="animate-slide-in-left">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Search className="w-5 h-5 mr-2 text-primary" />
                    Sertifikat Qidirish
                  </CardTitle>
                  <CardDescription>
                    Ismingizni yozishni boshlang va ro'yxatdan tanlang
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="w-full relative">
                    <Label htmlFor="certificate-search" className="mb-2 block">Ishtirokchi ismi</Label>
                    <Command shouldFilter={false} className="rounded-lg border shadow-sm">
                      <CommandInput
                        placeholder="Ismingizni yozishni boshlang..."
                        value={searchValue}
                        onValueChange={(value) => {
                          setSearchValue(value)
                          setOpen(value.length >= 2)
                        }}
                        className="h-12"
                      />
                      {open && (
                        <CommandGroup className="max-h-[300px] overflow-auto border-t">
                          {loading ? (
                            <div className="flex items-center justify-center py-6">
                              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                            </div>
                          ) : certificates.length === 0 ? (
                            <div className="py-6 text-center text-sm text-muted-foreground">
                              {searchValue.length < 2
                                ? "Kamida 2 ta harf kiriting"
                                : "Sertifikat topilmadi"}
                            </div>
                          ) : (
                            certificates.map((cert) => (
                              <CommandItem
                                key={cert.value}
                                value={cert.value.toString()}
                                onSelect={() => handleCertificateSelect(cert.value.toString())}
                                className="cursor-pointer"
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    selectedCertificate === cert.value.toString() ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                <div className="flex flex-col flex-1">
                                  <span className="font-medium">{cert.label}</span>
                                  <span className="text-xs text-muted-foreground">
                                    {cert.certificate_number}
                                  </span>
                                </div>
                              </CommandItem>
                            ))
                          )}
                        </CommandGroup>
                      )}
                    </Command>
                    <p className="text-sm text-muted-foreground mt-2">                                                  
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Certificate Display */}
              {certificateData && (
                <Card className="animate-slide-in-right">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Award className="w-5 h-5 mr-2 text-primary" />
                      Sizning Sertifikatiz
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center">
                          <User className="w-4 h-4 mr-2 text-muted-foreground" />
                          <span className="font-medium">Ishtirokchi:</span>
                          <span className="ml-2">{certificateData.label}</span>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                          <span className="font-medium">Berilgan sana:</span>
                          <span className="ml-2">
                            {new Date(certificateData.issue_date).toLocaleDateString("uz-UZ")}
                          </span>
                        </div>
                      </div>

                      <div className="text-center">
                        <p className="text-sm text-muted-foreground mb-4">
                          Sertifikat raqami: <span className="font-mono">{certificateData.certificate_number}</span>
                        </p>

                        {certificateData.certificate_file && (
                          <a
                            href={certificateData.certificate_file}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block"
                          >
                            <Button className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg">
                              <Download className="w-5 h-5 mr-2" />
                              Sertifikatni Yuklab Olish
                            </Button>
                          </a>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}