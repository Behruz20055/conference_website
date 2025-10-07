"use client"

import { useState, useEffect } from "react"
import { ConferenceHeader } from "@/components/conference-header"
import { Footer } from "@/components/footer"
import { certificateApi } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Award, Search, Download, User, Calendar } from "lucide-react"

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
  const [participantName, setParticipantName] = useState("")
  const [loading, setLoading] = useState(false)
  const [certificateData, setCertificateData] = useState<CertificateData | null>(null)

  const handleCertificateSelect = (certificateId: string) => {
    setSelectedCertificate(certificateId)
    const selected = certificates.find(cert => cert.value.toString() === certificateId)
    setCertificateData(selected || null)
  }

  const handleSearch = async () => {
    if (!participantName.trim()) {
      alert("Iltimos, ishtirokchi ismini kiriting")
      return
    }

    setLoading(true)
    try {
      const response = await certificateApi.searchParticipant(participantName)
      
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
        alert("Sizning ismingizga sertifikat topilmadi")
        setCertificates([])
      }
    } catch (error) {
      console.error('Error searching certificates:', error)
      alert("Qidirishda xatolik yuz berdi")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <ConferenceHeader />

      <div className="py-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-in">
            <Award className="w-16 h-16 mx-auto mb-6 text-primary animate-bounce" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-balance">Sertifikat Olish</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
              Konferensiya ishtirokchilari o'z sertifikatlarini quyidagi forma orqali yuklab olishlari mumkin.
              Sertifikatlar admin tomonidan yaratiladi.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="space-y-8">
              {/* Search existing certificates */}
              <Card className="animate-slide-in-left">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Search className="w-5 h-5 mr-2 text-primary" />
                    Sertifikat Qidirish
                  </CardTitle>
                  <CardDescription>
                    Oldindan yaratilgan sertifikatni topish uchun ismingiz bo'yicha qidiring
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="participantName">Ishtirokchi ismi</Label>
                    <div className="flex space-x-2">
                      <Input
                        id="participantName"
                        value={participantName}
                        onChange={(e) => setParticipantName(e.target.value)}
                        placeholder="To'liq ismingizni kiriting"
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      />
                      <Button 
                        onClick={handleSearch} 
                        disabled={loading}
                        className="flex-shrink-0"
                      >
                        <Search className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {certificates.length > 0 && (
                    <div>
                      <Label htmlFor="certificate">Sertifikat tanlang</Label>
                      <Select onValueChange={handleCertificateSelect} value={selectedCertificate || undefined}>
                        <SelectTrigger>
                          <SelectValue placeholder="Sertifikatni tanlang" />
                        </SelectTrigger>
                        <SelectContent>
                          {certificates.map((cert) => (
                            <SelectItem key={cert.id} value={cert.value.toString()}>
                              {cert.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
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