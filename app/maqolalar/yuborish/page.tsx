"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { collectionApi, Collection, articleApi } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BookOpen, Upload, FileText, User, Hash, Link as LinkIcon } from "lucide-react"

export default function MaqolaYuborishPage() {
  const router = useRouter()
  const [collections, setCollections] = useState<Collection[]>([])
  const [loadingCollections, setLoadingCollections] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [formData, setFormData] = useState({
    collection: "",
    title: "",
    title_uz: "",
    authors: "",
    authors_uz: "",
    abstract: "",
    abstract_uz: "",
    keywords: "",
    keywords_uz: "",
    doi_link: "",
    pages: "",
    file: null as File | null,
  })
  
  const [filePreview, setFilePreview] = useState<string | null>(null)

  useEffect(() => {
    const fetchCollections = async () => {
      try {
        setLoadingCollections(true)
        const response = await collectionApi.getCollections()
        setCollections(response.results || response)
      } catch (error) {
        console.error('Error fetching collections:', error)
        alert('To\'plamlar ro\'yxatini olishda xatolik yuz berdi')
      } finally {
        setLoadingCollections(false)
      }
    }

    fetchCollections()
  }, [])

  const handleInputChange = (field: string, value: string | File | null) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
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
      handleInputChange('file', file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate required fields
    if (!formData.collection || !formData.title || !formData.authors || !formData.abstract || !formData.pages) {
      alert('Barcha majburiy maydonlarni to\'ldiring')
      return
    }
    
    // Validate page format (e.g., "15-23")
    const pageRegex = /^\d+-?\d*$/
    if (!pageRegex.test(formData.pages)) {
      alert('Sahifa raqamlari noto\'g\'ri formatda. Misol: "15-23" yoki "45"')
      return
    }
    
    // Validate DOI link if provided
    if (formData.doi_link && !formData.doi_link.startsWith('http')) {
      alert('DOI havolasi to\'g\'ri formatda bo\'lishi kerak (http:// yoki https:// bilan boshlanishi kerak)')
      return
    }
    
    setIsSubmitting(true)
    
    try {
      // Prepare form data for submission
      const articleData = new FormData()
      articleData.append('collection', formData.collection)
      articleData.append('title', formData.title)
      if (formData.title_uz) articleData.append('title_uz', formData.title_uz)
      articleData.append('authors', formData.authors)
      if (formData.authors_uz) articleData.append('authors_uz', formData.authors_uz)
      articleData.append('abstract', formData.abstract)
      if (formData.abstract_uz) articleData.append('abstract_uz', formData.abstract_uz)
      if (formData.keywords) articleData.append('keywords', formData.keywords)
      if (formData.keywords_uz) articleData.append('keywords_uz', formData.keywords_uz)
      if (formData.doi_link) articleData.append('doi_link', formData.doi_link)
      articleData.append('pages', formData.pages)
      if (formData.file) articleData.append('file', formData.file)
      
      // Submit the article
      const response = await articleApi.submitArticle(articleData)
      
      console.log('Article submission response:', response)
      
      alert("Maqola muvaffaqiyatli yuborildi! Administrator tekshiruvidan so'ng nashr etiladi.")
      
      // Reset form
      setFormData({
        collection: "",
        title: "",
        title_uz: "",
        authors: "",
        authors_uz: "",
        abstract: "",
        abstract_uz: "",
        keywords: "",
        keywords_uz: "",
        doi_link: "",
        pages: "",
        file: null,
      })
      setFilePreview(null)
    } catch (error: any) {
      console.error('Submission error:', error)
      let errorMessage = "Maqola yuborishda xatolik yuz berdi. Iltimos, keyinroq qayta urinib ko'ring."
      
      if (error.message) {
        errorMessage = error.message
      }
      
      alert(`Xatolik: ${errorMessage}`)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <Header />

      <div className="py-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-in">
            <BookOpen className="w-16 h-16 mx-auto mb-6 text-primary animate-bounce" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-balance">Ilmiy Maqola Yuborish</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
              Konferensiya to'plamlariga ilmiy maqola yuborish uchun quyidagi formani to'ldiring
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-8">
              <Card className="animate-slide-in-left">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BookOpen className="w-5 h-5 mr-2 text-primary" />
                    Maqola Ma'lumotlari
                  </CardTitle>
                  <CardDescription>
                    Maqola haqidagi asosiy ma'lumotlarni kiriting
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Collection Selection */}
                  <div>
                    <Label htmlFor="collection">To'plam *</Label>
                    {loadingCollections ? (
                      <div className="text-sm text-muted-foreground py-2">
                        To'plamlar ro'yxati yuklanmoqda...
                      </div>
                    ) : (
                      <Select 
                        value={formData.collection} 
                        onValueChange={(value) => handleInputChange("collection", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="To'plamni tanlang" />
                        </SelectTrigger>
                        <SelectContent>
                          {collections.map((collection) => (
                            <SelectItem key={collection.id} value={collection.id.toString()}>
                              {collection.name_uz || collection.name} (Jild {collection.volume_number})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>

                  {/* Title Fields */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="title">Maqola sarlavhasi (Ingliz tili) *</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => handleInputChange("title", e.target.value)}
                        placeholder="Article title"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="title_uz">Maqola sarlavhasi (O'zbek tili)</Label>
                      <Input
                        id="title_uz"
                        value={formData.title_uz}
                        onChange={(e) => handleInputChange("title_uz", e.target.value)}
                        placeholder="Maqola sarlavhasi"
                      />
                    </div>
                  </div>

                  {/* Authors Fields */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="authors">Muallif(lar) (Ingliz tili) *</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="authors"
                          value={formData.authors}
                          onChange={(e) => handleInputChange("authors", e.target.value)}
                          placeholder="Author names (comma separated)"
                          className="pl-10"
                          required
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Vergul bilan ajrating. Misol: John Doe, Jane Smith
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="authors_uz">Muallif(lar) (O'zbek tili)</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="authors_uz"
                          value={formData.authors_uz}
                          onChange={(e) => handleInputChange("authors_uz", e.target.value)}
                          placeholder="Muallif ismlari"
                          className="pl-10"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Abstract Fields */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="abstract">Annotatsiya (Ingliz tili) *</Label>
                      <Textarea
                        id="abstract"
                        value={formData.abstract}
                        onChange={(e) => handleInputChange("abstract", e.target.value)}
                        placeholder="Abstract"
                        rows={6}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="abstract_uz">Annotatsiya (O'zbek tili)</Label>
                      <Textarea
                        id="abstract_uz"
                        value={formData.abstract_uz}
                        onChange={(e) => handleInputChange("abstract_uz", e.target.value)}
                        placeholder="Annotatsiya"
                        rows={6}
                      />
                    </div>
                  </div>

                  {/* Keywords Fields */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="keywords">Kalit so'zlar (Ingliz tili)</Label>
                      <Input
                        id="keywords"
                        value={formData.keywords}
                        onChange={(e) => handleInputChange("keywords", e.target.value)}
                        placeholder="Keywords (comma separated)"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Vergul bilan ajrating. Misol: machine learning, artificial intelligence
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="keywords_uz">Kalit so'zlar (O'zbek tili)</Label>
                      <Input
                        id="keywords_uz"
                        value={formData.keywords_uz}
                        onChange={(e) => handleInputChange("keywords_uz", e.target.value)}
                        placeholder="Kalit so'zlar"
                      />
                    </div>
                  </div>

                  {/* Pages and DOI */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="pages">Sahifalar *</Label>
                      <div className="relative">
                        <Hash className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="pages"
                          value={formData.pages}
                          onChange={(e) => handleInputChange("pages", e.target.value)}
                          placeholder="15-23"
                          className="pl-10"
                          required
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Misol: "15-23" yoki "45"
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="doi_link">DOI havolasi</Label>
                      <div className="relative">
                        <LinkIcon className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="doi_link"
                          value={formData.doi_link}
                          onChange={(e) => handleInputChange("doi_link", e.target.value)}
                          placeholder="https://doi.org/..."
                          className="pl-10"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* File Upload */}
              <Card className="animate-slide-in-left" style={{ animationDelay: "0.1s" }}>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Upload className="w-5 h-5 mr-2 text-primary" />
                    Maqola Fayli
                  </CardTitle>
                  <CardDescription>
                    Maqola faylini PDF formatda yuklang
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="file">PDF fayl</Label>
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
                              />
                            </label>
                            <p className="pl-1">yoki bu yerga tortib qo'ying</p>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            PDF fayl, maksimal 10MB
                          </p>
                        </div>
                      </div>
                      {formData.file && (
                        <p className="text-sm mt-2 text-muted-foreground">
                          Tanlangan fayl: {formData.file.name}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <Label>Fayl ko'rish</Label>
                      <div className="mt-1 border border-input rounded-md h-48 flex items-center justify-center bg-muted/50">
                        {filePreview ? (
                          <div className="text-center">
                            <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-2" />
                            <p className="text-sm text-muted-foreground">PDF fayl tanlandi</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {formData.file?.name}
                            </p>
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground text-center">
                            Fayl tanlanmagan
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Submit Button */}
              <div className="flex justify-end">
                <Button
                  type="submit"
                  className="bg-primary hover:bg-primary/90 text-lg py-6 px-8"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Yuborilmoqda..." : "Maqolani Yuborish"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}