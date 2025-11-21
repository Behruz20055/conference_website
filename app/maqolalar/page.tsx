"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { collectionApi, Collection, Article } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Download, Search, FileText, ExternalLink, Calendar, Hash, Upload } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default function MaqolalarPage() {
  const [collections, setCollections] = useState<Collection[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    const fetchCollections = async () => {
      try {
        setLoading(true)
        const response = await collectionApi.getCollections()
        setCollections(response.results || response)
      } catch (error) {
        console.error('Error fetching collections:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCollections()
  }, [])

  const filteredCollections = collections.filter(collection =>
    collection.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    collection.name_uz.toLowerCase().includes(searchTerm.toLowerCase()) ||
    collection.conference.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Yuklanmoqda...</p>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
      <Header />

      <div className="py-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-in">
            <BookOpen className="w-16 h-16 mx-auto mb-6 text-primary animate-bounce" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-balance">Konferensiya To'plamlari</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
              Xalqaro va respublika konferensiyalarining ilmiy maqolalar to'plamlari
            </p>
          </div>

          {/* Search */}
          <div className="max-w-md mx-auto mb-8">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="To'plamlarni qidiring..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Collections Grid */}
          <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {filteredCollections.map((collection, index) => (
              <Card key={collection.id} className="animate-slide-in-left hover:shadow-lg transition-shadow" 
                    style={{ animationDelay: `${index * 0.1}s` }}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2 text-primary">
                        {collection.name_uz || collection.name}
                      </CardTitle>
                      <CardDescription className="text-sm">
                        {collection.conference}
                      </CardDescription>
                    </div>
                    {collection.cover_image && (
                      <div className="ml-4 flex-shrink-0">
                        <Image
                          src={collection.cover_image}
                          alt={collection.name}
                          width={80}
                          height={100}
                          className="rounded-md object-cover shadow-sm"
                        />
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Collection Info */}
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <Hash className="w-4 h-4 mr-1" />
                        <span>Jild {collection.volume_number}</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        <span>{new Date(collection.publication_date).toLocaleDateString("uz-UZ")}</span>
                      </div>
                      {collection.article_count && (
                        <div className="flex items-center">
                          <FileText className="w-4 h-4 mr-1" />
                          <span>{collection.article_count} maqola</span>
                        </div>
                      )}
                    </div>

                    {/* Description */}
                    {(collection.description_uz || collection.description) && (
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {collection.description_uz || collection.description}
                      </p>
                    )}

                    {/* ISBN */}
                    {collection.isbn && (
                      <div className="text-xs text-muted-foreground">
                        <span className="font-medium">ISBN:</span> {collection.isbn}
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2">
                      {collection.file && (
                        <a
                          href={collection.file}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button size="sm" className="bg-green-600 hover:bg-green-700">
                            <Download className="w-4 h-4 mr-2" />
                            To'plamni yuklab olish
                          </Button>
                        </a>
                      )}
                      
                      {collection.content_file && (
                        <a
                          href={collection.content_file}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button size="sm" variant="outline">
                            <FileText className="w-4 h-4 mr-2" />
                            Mundarija
                          </Button>
                        </a>
                      )}
                      
                      <Link href={`/maqolalar/${collection.id}`}>
                        <Button size="sm" variant="outline">
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Maqolalarni ko'rish
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Empty State */}
          {filteredCollections.length === 0 && !loading && (
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">To'plamlar topilmadi</h3>
              <p className="text-muted-foreground">
                {searchTerm ? "Qidiruv bo'yicha natija topilmadi" : "Hozircha to'plamlar mavjud emas"}
              </p>
            </div>
          )}

          {/* Info Section */}
          <div className="mt-16">
            <Card className="max-w-4xl mx-auto">
              <CardHeader>
                <CardTitle>To'plamlar haqida</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6 text-sm text-muted-foreground">
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Nashr haqida</h4>
                    <p>Konferensiya to'plamlari ilmiy tadqiqotlar natijalarini taqdim etuvchi yuqori sifatli nashrlardir.</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Yuklab olish</h4>
                    <p>Barcha to'plamlar bepul yuklab olinadi va ilmiy maqsadlarda foydalanish uchun ochiqdir.</p>
                  </div>
                </div>
                
                {/* Submission Button */}
                <div className="mt-6 pt-6 border-t border-border">
                  <div className="text-center">
                    <p className="text-muted-foreground mb-4">
                      Ilmiy maqolangizni konferensiya to'plamlariga yuborishni istaysizmi?
                    </p>
                    <a href="/maqolalar/yuborish">
                      <Button size="lg">
                        <Upload className="w-4 h-4 mr-2" />
                        Maqola Yuborish
                      </Button>
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}