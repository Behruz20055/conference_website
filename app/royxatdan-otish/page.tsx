"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { ConferenceHeader } from "@/components/conference-header"
import { ConferenceBanner } from "@/components/conference-banner"
import { Footer } from "@/components/footer"
import { registrationApi, conferenceApi } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { UserPlus, Mail, Phone, Shield } from "lucide-react"

export default function RoyxatdanOtish() {
  const [conferences, setConferences] = useState<Array<{id: string, title: string, title_uz: string, slug: string}>>([])
  const [loadingConferences, setLoadingConferences] = useState(true)
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    middleName: "",
    email: "",
    phone: "",
    conferenceId: "",
    agreeTerms: false,
  })
  
  // Simple captcha state
  const [captchaQuestion, setCaptchaQuestion] = useState({ num1: 0, num2: 0, answer: 0 })
  const [captchaInput, setCaptchaInput] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Generate captcha on component mount and load conferences
  useEffect(() => {
    generateCaptcha()
    
    const fetchConferences = async () => {
      try {
        // Test API connection first
        console.log('Testing API connection...')
        const testResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api'}/conferences/`)
        console.log('API test response status:', testResponse.status)
        
        if (!testResponse.ok) {
          console.error('API connection failed:', testResponse.statusText)
          alert(`Backend server bilan bog'lanishda xatolik: ${testResponse.status} ${testResponse.statusText}`)
        }
        
        const response = await conferenceApi.getConferences()
        const conferenceList = response.results || response
        setConferences(conferenceList)
        
        // Auto-select first conference if available
        if (conferenceList.length > 0) {
          setFormData(prev => ({ ...prev, conferenceId: conferenceList[0].id }))
        }
      } catch (error) {
        console.error('Error fetching conferences:', error)
        alert('Backend server ishlamayapti. Iltimos backend serverni ishga tushiring.')
      } finally {
        setLoadingConferences(false)
      }
    }
    
    fetchConferences()
  }, [])

  const generateCaptcha = () => {
    const num1 = Math.floor(Math.random() * 10) + 1
    const num2 = Math.floor(Math.random() * 10) + 1
    setCaptchaQuestion({ num1, num2, answer: num1 + num2 })
    setCaptchaInput("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate required fields
    if (!formData.agreeTerms) {
      alert('Iltimos, shartlar va qoidalarga rozilik bildiring')
      return
    }

    if (!formData.conferenceId) {
      alert('Iltimos, konferensiyani tanlang')
      return
    }

    if (parseInt(captchaInput) !== captchaQuestion.answer) {
      alert('Captcha noto\'g\'ri kiritildi. Iltimos, qaytadan urinib ko\'ring.')
      generateCaptcha()
      return
    }

    setIsSubmitting(true)
    
    try {
      // Use first available conference if none selected
      const selectedConferenceId = formData.conferenceId || (conferences.length > 0 ? conferences[0].id : null)
      
      // Skip API call if no conferences available
      if (!selectedConferenceId) {
        alert('Hech qanday konferensiya mavjud emas. Iltimos keyinroq urinib ko\'ring.')
        return
      }
      
      const registrationData = {
        conference: selectedConferenceId,
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        organization: "Not specified",
        position: "Not specified", 
        country: "Uzbekistan",
        city: "Tashkent",
        presentation_type: "listener",
        research_area: "general",
        abstract_title: "",
        abstract_text: "",
        newsletter_subscription: false
      }
      
      console.log('Sending registration data:', registrationData)
      
      // Call the actual registration API
      const response = await registrationApi.submitRegistration(registrationData)
      
      console.log('Registration successful:', response)
      alert("Ro'yxatdan o'tish muvaffaqiyatli yakunlandi! Tez orada siz bilan bog'lanamiz.")
      
      // Reset form on success
      setFormData({
        firstName: "",
        lastName: "",
        middleName: "",
        email: "",
        phone: "",
        conferenceId: conferences.length > 0 ? conferences[0].id : "",
        agreeTerms: false,
      })
      generateCaptcha()
    } catch (error: any) {
      console.error('Registration error:', error)
      console.error('Error details:', {
        message: error.message,
        response: error.response,
        stack: error.stack
      })
      
      let errorMessage = 'Ro\'yxatdan o\'tishda xatolik yuz berdi.'
      
      // Check if it's a network error
      if (error.message && error.message.includes('fetch')) {
        errorMessage = 'Server bilan aloqa o\'rnatilmadi. Backend server ishga tushirilganligini tekshiring.'
      } else if (error?.response?.data) {
        const errorData = error.response.data
        
        // Handle specific error cases
        if (errorData.error) {
          if (errorData.error.includes('already registered')) {
            errorMessage = 'Siz allaqachon ushbu konferensiyaga ro\'yxatdan o\'tgansiz.'
          } else if (errorData.error.includes('not open')) {
            errorMessage = 'Ushbu konferensiya uchun ro\'yxatdan o\'tish ochiq emas yoki konferensiya to\'lgan. Boshqa konferensiyani tanlang.'
          } else {
            errorMessage = errorData.error
          }
        } else if (errorData.email && Array.isArray(errorData.email)) {
          errorMessage = 'Bu email manzil allaqachon ro\'yxatdan o\'tgan.'
        } else if (errorData.non_field_errors) {
          errorMessage = Array.isArray(errorData.non_field_errors) 
            ? errorData.non_field_errors[0] 
            : errorData.non_field_errors
        } else {
          // Get first error message from any field
          const firstError = Object.values(errorData)[0]
          if (Array.isArray(firstError)) {
            errorMessage = firstError[0]
          } else if (typeof firstError === 'string') {
            errorMessage = firstError
          }
        }
      } else if (error?.message) {
        errorMessage = error.message
      }
      
      alert(`Xatolik: ${errorMessage}`)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <ConferenceHeader activeSection="register" />
      <ConferenceBanner 
        conferenceSlug={conferences.length > 0 ? conferences[0].slug : undefined}
      />

      <div className="py-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-in">
            <UserPlus className="w-16 h-16 mx-auto mb-6 text-primary animate-bounce" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-balance">Konferensiyaga Ro'yxatdan O'tish</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
              Xalqaro va respublika miqyosidagi konferensiyalarda qatnashish uchun quyidagi formani to'ldiring
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Personal Information */}
              <Card className="animate-slide-in-left">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <UserPlus className="w-5 h-5 mr-2 text-primary" />
                    Shaxsiy Ma'lumotlar
                  </CardTitle>
                  <CardDescription>Konferensiya va shaxsiy ma'lumotlaringizni kiriting</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Conference Selection */}
                  {loadingConferences ? (
                    <div className="text-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                      <p className="text-sm text-muted-foreground mt-2">Konferensiyalar yuklanmoqda...</p>
                    </div>
                  ) : conferences.length > 0 ? (
                    <div>
                      <Label htmlFor="conference">Konferensiya *</Label>
                      <select
                        id="conference"
                        value={formData.conferenceId}
                        onChange={(e) => handleInputChange("conferenceId", e.target.value)}
                        className="w-full p-3 border border-input rounded-md bg-background text-foreground"
                        required
                      >
                        <option value="">Konferensiyani tanlang</option>
                        {conferences.map((conf) => (
                          <option key={conf.id} value={conf.id}>
                            {conf.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="text-center py-4 text-muted-foreground">
                      <p>Hozircha mavjud konferensiyalar yo'q</p>
                    </div>
                  )}
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="firstName">Ism *</Label>
                      <Input
                        id="firstName"
                        value={formData.firstName}
                        onChange={(e) => handleInputChange("firstName", e.target.value)}
                        placeholder="Ismingizni kiriting"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Familiya *</Label>
                      <Input
                        id="lastName"
                        value={formData.lastName}
                        onChange={(e) => handleInputChange("lastName", e.target.value)}
                        placeholder="Familiyangizni kiriting"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="middleName">Otasining ismi</Label>
                      <Input
                        id="middleName"
                        value={formData.middleName}
                        onChange={(e) => handleInputChange("middleName", e.target.value)}
                        placeholder="Otangizning ismini kiriting"
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email">Email *</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => handleInputChange("email", e.target.value)}
                          placeholder="email@example.com"
                          className="pl-10"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="phone">Telefon *</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="phone"
                          value={formData.phone}
                          onChange={(e) => handleInputChange("phone", e.target.value)}
                          placeholder="+998 90 123 45 67"
                          className="pl-10"
                          required
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Captcha */}
              <Card className="animate-slide-in-left" style={{ animationDelay: "0.1s" }}>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Shield className="w-5 h-5 mr-2 text-primary" />
                    Xavfsizlik Tekshiruvi
                  </CardTitle>
                  <CardDescription>Robot emasligingizni tasdiqlash uchun quyidagi misolni yeching</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="text-2xl font-bold bg-muted p-4 rounded-lg">
                      {captchaQuestion.num1} + {captchaQuestion.num2} = ?
                    </div>
                    <Input
                      type="number"
                      value={captchaInput}
                      onChange={(e) => setCaptchaInput(e.target.value)}
                      placeholder="Javob"
                      className="w-20 text-center text-lg"
                      required
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={generateCaptcha}
                    >
                      Yangilash
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Terms and Submit */}
              <Card className="animate-slide-in-left" style={{ animationDelay: "0.2s" }}>
                <CardContent className="pt-6 space-y-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="agreeTerms"
                      checked={formData.agreeTerms}
                      onCheckedChange={(checked) => handleInputChange("agreeTerms", checked as boolean)}
                    />
                    <Label htmlFor="agreeTerms" className="text-sm">
                      Men{" "}
                      <a href="#" className="text-primary hover:underline">
                        shartlar va qoidalar
                      </a>
                      ga roziman *
                    </Label>
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90 text-lg py-6"
                    disabled={!formData.agreeTerms || isSubmitting || !captchaInput}
                  >
                    {isSubmitting ? "Yuklanmoqda..." : "Ro'yxatdan O'tish"}
                  </Button>
                </CardContent>
              </Card>
            </form>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
