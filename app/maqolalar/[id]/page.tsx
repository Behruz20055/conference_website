"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { collectionApi, Collection, Article } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Download, FileText, ExternalLink, Calendar, Hash, User, ArrowLeft } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"

interface CollectionArticlesResponse {
  collection: Collection
  articles: Article[]
}

export default function CollectionDetailPage({ params }: { params: { id: string } }) {
  const [data, setData] = useState<CollectionArticlesResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCollectionArticles = async () => {
      try {
        setLoading(true)
        const response = await collectionApi.getCollectionArticles(params.id)
        setData(response)
      } catch (err) {
        console.error('Error fetching collection articles:', err)
        setError('To\'plam topilmadi')
      } finally {
        setLoading(false)
      }
    }

    fetchCollectionArticles()
  }, [params.id])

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

  if (error || !data) {
    return notFound()
  }

  const { collection, articles } = data

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="py-12">
        <div className="container mx-auto px-4">
          {/* Back Button */}
          <div className="mb-6">
            <Link href="/maqolalar">
              <Button variant="ghost" className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                To'plamlarga qaytish
              </Button>
            </Link>
          </div>

          {/* Collection Header */}
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-start gap-6">
                <div className="flex-1">
                  <CardTitle className="text-3xl mb-3 text-primary">
                    {collection.name_uz || collection.name}
                  </CardTitle>
                  <CardDescription className="text-lg mb-4">
                    {collection.conference}
                  </CardDescription>
                  
                  {/* Collection Meta */}
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
                    <div className="flex items-center">
                      <Hash className="w-4 h-4 mr-1" />
                      <span>Jild {collection.volume_number}</span>
                    </div>
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      <span>{new Date(collection.publication_date).toLocaleDateString("uz-UZ")}</span>
                    </div>
                    <div className="flex items-center">
                      <FileText className="w-4 h-4 mr-1" />
                      <span>{articles.length} maqola</span>
                    </div>
                  </div>

                  {/* ISBN */}
                  {collection.isbn && (
                    <div className="text-sm text-muted-foreground mb-4">
                      <span className="font-medium">ISBN:</span> {collection.isbn}
                    </div>
                  )}

                  {/* Description */}
                  {(collection.description_uz || collection.description) && (
                    <p className="text-muted-foreground mb-6">
                      {collection.description_uz || collection.description}
                    </p>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-3">
                    {collection.file && (
                      <a
                        href={collection.file}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button className="bg-green-600 hover:bg-green-700">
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
                        <Button variant="outline">
                          <FileText className="w-4 h-4 mr-2" />
                          Mundarijani yuklab olish
                        </Button>
                      </a>
                    )}
                  </div>
                </div>

                {/* Cover Image */}
                {collection.cover_image && (
                  <div className="flex-shrink-0 hidden md:block">
                    <Image
                      src={collection.cover_image}
                      alt={collection.name}
                      width={200}
                      height={250}
                      className="rounded-lg object-cover shadow-lg"
                    />
                  </div>
                )}
              </div>
            </CardHeader>
          </Card>

          {/* Articles List */}
          <div>
            <h2 className="text-2xl font-bold mb-6 text-center">To'plam maqolalari</h2>
            
            {articles.length > 0 ? (
              <div className="space-y-4">
                {articles.map((article, index) => (
                  <Card key={article.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          {/* Article Number and Title */}
                          <div className="flex items-start gap-3 mb-3">
                            <Badge variant="outline" className="flex-shrink-0 mt-1">
                              {index + 1}
                            </Badge>
                            <div className="flex-1">
                              <h3 className="text-lg font-semibold text-primary mb-2">
                                {article.title_uz || article.title}
                              </h3>
                              
                              {/* Authors */}
                              <div className="flex items-center text-muted-foreground mb-2">
                                <User className="w-4 h-4 mr-2" />
                                <span className="text-sm">
                                  {article.authors_uz || article.authors}
                                </span>
                              </div>
                              
                              {/* Abstract */}
                              {(article.abstract_uz || article.abstract) && (
                                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                                  {article.abstract_uz || article.abstract}
                                </p>
                              )}
                              
                              {/* Keywords */}
                              {(article.keywords_uz || article.keywords) && (
                                <div className="mb-3">
                                  <span className="text-xs font-medium text-muted-foreground">Kalit so'zlar: </span>
                                  <span className="text-xs text-muted-foreground">
                                    {article.keywords_uz || article.keywords}
                                  </span>
                                </div>
                              )}
                              
                              {/* Article Meta */}
                              <div className="flex flex-wrap gap-4 text-xs text-muted-foreground mb-3">
                                <span>Sahifalar: {article.pages}</span>
                                {article.doi_link && (
                                  <a 
                                    href={article.doi_link} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-primary hover:underline"
                                  >
                                    DOI: {article.doi_link}
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {/* Download Button */}
                        {article.file && (
                          <div className="ml-4 flex-shrink-0">
                            <a
                              href={article.file}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Button size="sm" variant="outline">
                                <Download className="w-4 h-4 mr-2" />
                                PDF
                              </Button>
                            </a>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">Maqolalar topilmadi</h3>
                <p className="text-muted-foreground">
                  Bu to'plamda hozircha maqolalar mavjud emas
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}