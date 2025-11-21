"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ConferenceHeader } from "@/components/conference-header"
import { ConferenceBanner } from "@/components/conference-banner"
import { Footer } from "@/components/footer"
import { registrationApi, conferenceApi, Conference, articleApi, collectionApi } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { UserPlus, Mail, Phone, Shield, Upload, BookOpen, FileText } from "lucide-react"

export default function RoyxatdanOtish() {
  const router = useRouter()
  
  const [conference, setConference] = useState<Conference | null>(null)
  const [loadingConference, setLoadingConference] = useState(true)
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    middleName: "",
    email: "",
    phone: "",
    agreeTerms: false,
  })
  
  // Store user info after registration to use for article submission
  const [registeredUserInfo, setRegisteredUserInfo] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  })
  
  // Registration states
  const [captchaQuestion, setCaptchaQuestion] = useState({ num1: 0, num2: 0, answer: 0 })
  const [captchaInput, setCaptchaInput] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isRegistered, setIsRegistered] = useState(false)
  
  // Article submission states
  const [showArticleForm, setShowArticleForm] = useState(false)
  const [isSubmittingArticle, setIsSubmittingArticle] = useState(false)
  const [articleData, setArticleData] = useState({
    file: null as File | null,
  })
  const [filePreview, setFilePreview] = useState<string | null>(null)

  // Generate captcha on component mount and load conference
  useEffect(() => {
    generateCaptcha()
    
    const fetchConference = async () => {
      try {
        setLoadingConference(true)
        
        // Get conference slug from URL search params
        const params = new URLSearchParams(window.location.search)
        const conferenceSlug = params.get("conference")
        
        if (!conferenceSlug) {
          // If no conference slug is provided, show error
          console.error('No conference slug provided')
          alert('Konferensiya tanlanmagan')
          return
        }
        
        // Fetch the specific conference by slug
        const conferenceData = await conferenceApi.getConference(conferenceSlug)
        setConference(conferenceData)
      } catch (error) {
        console.error('Error fetching conference:', error)
        alert('Konferensiya ma\'lumotlarini olishda xatolik yuz berdi')
      } finally {
        setLoadingConference(false)
      }
    }
    
    fetchConference()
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

    if (!conference) {
      alert('Konferensiya ma\'lumotlari mavjud emas')
      return
    }

    if (parseInt(captchaInput) !== captchaQuestion.answer) {
      alert('Captcha noto\'g\'ri kiritildi. Iltimos, qaytadan urinib ko\'ring.')
      generateCaptcha()
      return
    }

    setIsSubmitting(true)
    
    try {
      const registrationData = {
        conference: conference.id,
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
      alert("Ro'yxatdan o'tish muvaffaqiyatli yakunlandi! Maqolani yuklash uchun quyidagi tugmani bosing.")
      
      // Set registered state to show article submission button
      setIsRegistered(true)
      
      // Store user info for article submission
      setRegisteredUserInfo({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
      })
      
      // Reset form on success
      setFormData({
        firstName: "",
        lastName: "",
        middleName: "",
        email: "",
        phone: "",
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
            // Still show article submission button even if already registered
            setIsRegistered(true)
          } else if (errorData.error.includes('not open') || errorData.error.includes('Registration is not open')) {
            errorMessage = 'Ushbu konferensiya uchun ro\'yxatdan o\'tish ochiq emas yoki konferensiya to\'lgan.'
          } else if (typeof errorData.error === 'string') {
            errorMessage = errorData.error
          } else {
            errorMessage = 'Ro\'yxatdan o\'tishda xatolik yuz berdi.'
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
          } else {
            errorMessage = 'Ro\'yxatdan o\'tishda xatolik yuz berdi.'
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

  const handleArticleInputChange = (field: string, value: File | null) => {
    setArticleData(prev => ({ ...prev, [field]: value }))
    
    // Handle file preview
    if (field === 'file' && value instanceof File) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setFilePreview(reader.result as string)
      }
      reader.readAsDataURL(value)
    } else if (field === 'file' && value === null) {
      setFilePreview(null)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      // Check file type (only PDF allowed)
      if (file.type !== 'application/pdf') {
        alert('Faqat PDF fayllar ruxsat etiladi')
        return
      }
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('Fayl hajmi 10MB dan oshmasligi kerak')
        return
      }
      handleArticleInputChange('file', file)
    }
  }

  const handleShowArticleForm = () => {
    setShowArticleForm(true)
  }

  const handleArticleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate required fields
    if (!articleData.file) {
      alert('Iltimos, faylni yuklang')
      return
    }
    
    setIsSubmittingArticle(true)
    
    try {
      // Prepare form data for submission
      const submitFormData = new FormData()
      
      // Use registered user info instead of current form data
      const fullName = `${registeredUserInfo.firstName} ${registeredUserInfo.lastName}`.trim() || "Ro'yxatdan o'tgan foydalanuvchi"
      submitFormData.append('title', `Maqola - ${fullName}`)
      submitFormData.append('authors', fullName)
      submitFormData.append('abstract', `Maqola ${fullName} tomonidan yuborildi. Konferensiya: ${conference?.title_uz || conference?.title || 'Noma\'lum'}`)
      submitFormData.append('pages', '1')
      
      // Add user information
      if (registeredUserInfo.firstName) submitFormData.append('user_first_name', registeredUserInfo.firstName)
      if (registeredUserInfo.lastName) submitFormData.append('user_last_name', registeredUserInfo.lastName)
      if (registeredUserInfo.email) submitFormData.append('user_email', registeredUserInfo.email)
      if (registeredUserInfo.phone) submitFormData.append('user_phone', registeredUserInfo.phone)
      
      // Add conference information
      if (conference?.id) submitFormData.append('conference', conference.id)
      
      if (articleData.file) submitFormData.append('file', articleData.file)
      
      // Submit the article
      const response = await articleApi.submitArticle(submitFormData)
      
      console.log('Article submission response:', response)
      
      alert("Maqola muvaffaqiyatli yuborildi! Administrator tekshiruvidan so'ng nashr etiladi.")
      
      // Reset form and hide article form
      setArticleData({
        file: null,
      })
      setFilePreview(null)
      setShowArticleForm(false)
    } catch (error: any) {
      console.error('Submission error:', error)
      let errorMessage = "Maqola yuborishda xatolik yuz berdi. Iltimos, keyinroq qayta urinib ko'ring."
      
      // Check if it's a specific error we can handle
      if (error.message && error.message.includes('500')) {
        errorMessage = "Serverda ichki xatolik yuz berdi. Iltimos, keyinroq qayta urinib ko'ring."
      } else if (error.message) {
        errorMessage = error.message
      }
      
      alert(`Xatolik: ${errorMessage}`)
    } finally {
      setIsSubmittingArticle(false)
    }
  }

  // Check for conference slug in useEffect to show error if missing
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const conferenceSlug = params.get("conference")
    
    if (!conferenceSlug) {
      // Handle case where component mounts but no conference slug is present
      console.error('No conference slug provided')
    }
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <ConferenceHeader 
        activeSection="register" 
        conferenceSlug={conference?.slug}
      />
      <ConferenceBanner 
        conferenceSlug={conference?.slug}
      />

      <div className="py-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-in">
            <UserPlus className="w-16 h-16 mx-auto mb-6 text-primary animate-bounce" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-balance">
              {conference ? `${conference.title_uz}` : "Konferensiyaga Ro'yxatdan O'tish"}
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
              {conference 
                ? `${conference.title_uz} konferensiyasida qatnashish uchun quyidagi formani to'ldiring` 
                : "Konferensiyada qatnashish uchun quyidagi formani to'ldiring"}
            </p>
          </div>

          <div className="max-w-2xl mx-auto">
            {/* Show article submission button after successful registration */}
            {isRegistered && !showArticleForm && (
              <Card className="mb-8 animate-fade-in">
                <CardHeader>
                  <CardTitle className="flex items-center text-primary">
                    <BookOpen className="w-5 h-5 mr-2" />
                    Ilmiy Maqola Yuborish
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    Ro'yxatdan o'tishingiz muvaffaqiyatli yakunlandi! Endi ilmiy maqolani yuborishingiz mumkin.
                  </p>
                  <Button 
                    className="w-full" 
                    onClick={handleShowArticleForm}
                  >
                    Maqola Yuborish
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Show simplified article submission form (file upload only) */}
            {showArticleForm && (
              <form onSubmit={handleArticleSubmit} className="space-y-8">
                <Card className="animate-slide-in-left">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <BookOpen className="w-5 h-5 mr-2 text-primary" />
                      Maqola Yuborish
                    </CardTitle>
                    <CardDescription>
                      Faqat PDF faylni yuklang
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Simplified File Upload */}
                    <div>
                      <Label htmlFor="file">PDF fayl *</Label>
                      <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed border-input rounded-md">
                        <div className="space-y-1 text-center">
                          <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
                          <div className="flex text-sm text-muted-foreground">
                            <label
                              htmlFor="file"
                              className="relative cursor-pointer bg-background rounded-md font-medium text-primary hover:text-primary/80"
                            >
                              <span>Fayl tanlash</span>
                              <input
                                id="file"
                                name="file"
                                type="file"
                                className="sr-only"
                                onChange={handleFileChange}
                                accept=".pdf,application/pdf"
                                required
                              />
                            </label>
                            <p className="pl-1">yoki bu yerga tortib qo'ying</p>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            PDF fayl, maksimal 10MB
                          </p>
                        </div>
                      </div>
                      {articleData.file && (
                        <p className="text-sm mt-2 text-muted-foreground">
                          Tanlangan fayl: {articleData.file.name}
                        </p>
                      )}
                      {filePreview && (
                        <div className="mt-4 border border-input rounded-md h-48 flex items-center justify-center bg-muted/50">
                          <div className="text-center">
                            <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-2" />
                            <p className="text-sm text-muted-foreground">PDF fayl tanlandi</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {articleData.file?.name}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Submit Button */}
                <div className="flex justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowArticleForm(false)}
                  >
                    Orqaga
                  </Button>
                  <Button
                    type="submit"
                    className="bg-primary hover:bg-primary/90 text-lg py-6 px-8"
                    disabled={isSubmittingArticle || !articleData.file}
                  >
                    {isSubmittingArticle ? "Yuborilmoqda..." : "Maqolani Yuborish"}
                  </Button>
                </div>
              </form>
            )}

            {/* Show registration form if not registered or not showing article form */}
            {!isRegistered || !showArticleForm ? (
              <>
                {/* Show message if registration is not open */}
                {conference && !conference.is_registration_open && (
                  <Card className="mb-8 animate-fade-in">
                    <CardHeader>
                      <CardTitle className="flex items-center text-destructive">
                        <Shield className="w-5 h-5 mr-2" />
                        Ro'yxatdan O'tish Yopiq
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground">
                        Ushbu konferensiya uchun ro'yxatdan o'tish hozircha yopiq. 
                        Iltimos, keyinroq qayta urinib ko'ring yoki tashkilotchilar bilan bog'laning.
                      </p>
                      <Button 
                        className="mt-4" 
                        onClick={() => router.push(conference.conference_type.name === 'international' 
                          ? `/xalqaro/${conference.slug}` 
                          : `/respublika/${conference.slug}`)}
                      >
                        Konferensiya Sahifasiga Qaytish
                      </Button>
                    </CardContent>
                  </Card>
                )}

                {conference?.is_registration_open && !showArticleForm && (
                  <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Personal Information */}
                    <Card className="animate-slide-in-left">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <UserPlus className="w-5 h-5 mr-2 text-primary" />
                          Shaxsiy Ma'lumotlar
                        </CardTitle>
                        <CardDescription>
                          {conference 
                            ? `${conference.title_uz} konferensiyasi va shaxsiy ma'lumotlaringizni kiriting` 
                            : "Konferensiya va shaxsiy ma'lumotlaringizni kiriting"}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {/* Conference Info Display (no selection needed) */}
                        {loadingConference ? (
                          <div className="text-center py-4">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                            <p className="text-sm text-muted-foreground mt-2">Konferensiya ma'lumotlari yuklanmoqda...</p>
                          </div>
                        ) : conference ? (
                          <div className="bg-muted p-4 rounded-md">
                            <Label>Konferensiya</Label>
                            <p className="font-medium">{conference.title_uz}</p>
                            <input type="hidden" value={conference.id} />
                          </div>
                        ) : (
                          <div className="text-center py-4 text-muted-foreground">
                            <p>Konferensiya ma'lumotlari mavjud emas</p>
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
                          disabled={!formData.agreeTerms || isSubmitting || !captchaInput || !conference}
                        >
                          {isSubmitting ? "Yuklanmoqda..." : "Ro'yxatdan O'tish"}
                        </Button>
                      </CardContent>
                    </Card>
                  </form>
                )}
              </>
            ) : null}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}